"""Plans: module gating, employee seats, platform plan changes, upgrade requests."""

import pytest

from apps.audit.models import AuditLog
from apps.employees.models import Employee
from apps.institutions.models import InstitutionModule
from apps.institutions.plans import PLAN_DEFINITIONS
from common.exceptions import CodedValidationError

pytestmark = pytest.mark.django_db

MODULES = "/api/v1/institutions/modules/"


@pytest.fixture
def starter(api_client, institution_factory, user_factory, membership_factory):
    institution = institution_factory(plan="STARTER")
    admin = user_factory(email="plan.admin@example.com")
    membership_factory(user=admin, institution=institution, role_code="INSTITUTION_ADMIN")
    api_client.force_authenticate(admin)
    return api_client, institution


def module(institution, code):
    return InstitutionModule.objects.get(institution=institution, module_code=code)


def make_employee(institution, number, **extra):
    return Employee.objects.create(
        institution=institution, employee_number=f"E{number:04d}", first_name="A", last_name=str(number),
        hire_date="2026-01-01", **extra,
    )


def test_new_institutions_default_to_starter(institution_factory):
    from apps.institutions.models import Institution

    assert Institution.objects.create(name="Fresh", code="FRESH").plan == "STARTER"


def test_module_outside_plan_cannot_be_enabled(starter):
    client, institution = starter
    response = client.patch(f"{MODULES}{module(institution, 'PAYROLL').id}/", {"is_enabled": True}, format="json")
    assert response.status_code == 400 and response.data["code"] == "plan_upgrade_required"
    assert not module(institution, "PAYROLL").is_enabled


def test_module_inside_plan_can_be_enabled(starter):
    client, institution = starter
    response = client.patch(f"{MODULES}{module(institution, 'LEAVE').id}/", {"is_enabled": True}, format="json")
    assert response.status_code == 200 and response.data["in_plan"] is True


def test_module_list_marks_locked_modules(starter):
    client, _ = starter
    rows = {row["module_code"]: row for row in client.get(MODULES).data["results"]}
    assert rows["PAYROLL"]["in_plan"] is False and rows["PAYROLL"]["upgrade_plan"] == "GROWTH"
    assert rows["ACCOUNTING"]["upgrade_plan"] == "ENTERPRISE"
    assert rows["LEAVE"]["upgrade_plan"] is None


def test_api_of_module_outside_plan_is_refused_even_if_enabled(starter):
    client, institution = starter
    InstitutionModule.objects.filter(institution=institution, module_code="PAYROLL").update(is_enabled=True)
    response = client.get("/api/v1/payroll-runs/")
    assert response.status_code == 403 and response.data["code"] == "plan_upgrade_required"


def test_employee_seats_are_capped(starter):
    _, institution = starter
    limit = PLAN_DEFINITIONS["STARTER"]["max_employees"]
    for number in range(limit):
        make_employee(institution, number)
    with pytest.raises(CodedValidationError):
        make_employee(institution, limit)
    # Terminated employees do not take a seat.
    Employee.objects.filter(institution=institution, employee_number="E0000").update(status="TERMINATED")
    make_employee(institution, limit + 1)


def test_bootstrap_carries_plan(starter):
    client, institution = starter
    plan = client.get("/api/v1/auth/bootstrap/").data["plan"]
    assert plan["code"] == "STARTER" and plan["max_employees"] == 50 and "PAYROLL" not in plan["modules"]


def test_upgrade_request_is_recorded_and_shown(starter, mailoutbox, user_factory):
    client, institution = starter
    user_factory(email="root@example.com", is_platform_admin=True)
    assert client.post("/api/v1/institutions/plan/", {"plan": "STARTER"}, format="json").status_code == 400
    response = client.post("/api/v1/institutions/plan/", {"plan": "GROWTH", "note": "Need payroll"}, format="json")
    assert response.status_code == 201 and response.data["pending_request"]["plan"] == "GROWTH"
    assert AuditLog.objects.filter(institution=institution, action="platform.institution.plan_upgrade_requested").exists()
    assert mailoutbox and "Growth" in mailoutbox[0].subject
    assert client.get("/api/v1/institutions/plan/").data["pending_request"]["plan"] == "GROWTH"


def test_platform_downgrade_switches_off_modules(api_client, institution_factory, user_factory):
    institution = institution_factory(plan="ENTERPRISE")
    InstitutionModule.objects.filter(institution=institution, module_code__in=("ACCOUNTING", "PAYROLL", "LEAVE")).update(is_enabled=True)
    root = user_factory(email="root2@example.com", is_platform_admin=True)
    api_client.force_authenticate(root)
    url = f"/api/v1/platform/institutions/{institution.id}/plan/"
    response = api_client.post(url, {"plan": "STARTER"}, format="json")
    assert response.status_code == 200 and response.data["plan"] == "STARTER"
    assert not module(institution, "ACCOUNTING").is_enabled and not module(institution, "PAYROLL").is_enabled
    assert module(institution, "LEAVE").is_enabled
    event = AuditLog.objects.get(institution=institution, action="platform.institution.plan_changed")
    assert set(event.metadata["modules_disabled"]) == {"ACCOUNTING", "PAYROLL"}
    assert api_client.post(url, {"plan": "STARTER"}, format="json").status_code == 409


def test_institution_admin_cannot_change_plan(starter):
    client, institution = starter
    assert client.post(f"/api/v1/platform/institutions/{institution.id}/plan/", {"plan": "ENTERPRISE"}, format="json").status_code == 403
