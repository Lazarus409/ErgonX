import pytest
from django.core import mail
from django.core.cache import cache
from django.urls import reverse

from apps.accounts.models import DemoRequest, InstitutionAccessRequest, InstitutionAdminInvitation

pytestmark = pytest.mark.django_db

LIST_URL = reverse("v1:demo-request")


def _payload(**overrides):
    payload = {
        "first_name": " Esi ",
        "last_name": "Boateng",
        "email": "Esi.Boateng@CoastalSchools.example",
        "job_title": "Head of HR",
        "organization_name": "  Coastal Schools Trust ",
        "phone": "+233 24 000 0001",
        "employee_count": "76-150",
        "country_code": "gh",
        "interests": ["PAYROLL", "LEAVE_ATTENDANCE", "PAYROLL"],
        "message": "We run four schools.",
    }
    payload.update(overrides)
    return payload


def _status_url(demo_request):
    return reverse("v1:demo-request-status", args=(demo_request.id,))


@pytest.fixture(autouse=True)
def _clear_throttle_cache():
    cache.clear()
    yield
    cache.clear()


def test_anyone_can_request_a_demo_without_an_account(api_client):
    response = api_client.post(LIST_URL, _payload(), format="json")

    assert response.status_code == 202, response.data
    stored = DemoRequest.objects.get()
    assert stored.organization_name == "Coastal Schools Trust"
    assert stored.first_name == "Esi"
    assert stored.email == "esi.boateng@coastalschools.example"
    assert stored.country_code == "GH"
    assert stored.interests == ["PAYROLL", "LEAVE_ATTENDANCE"]
    assert stored.status == DemoRequest.Status.NEW


def test_a_demo_request_is_not_an_invitation_request(api_client):
    api_client.post(LIST_URL, _payload(), format="json")

    assert InstitutionAccessRequest.objects.count() == 0
    assert InstitutionAdminInvitation.objects.count() == 0


def test_duplicate_and_honeypot_submissions_are_accepted_but_not_stored(api_client):
    assert api_client.post(LIST_URL, _payload(), format="json").status_code == 202
    assert api_client.post(LIST_URL, _payload(), format="json").status_code == 202
    assert api_client.post(LIST_URL, _payload(email="bot@spam.example", website="http://spam.example"), format="json").status_code == 202

    assert DemoRequest.objects.count() == 1


def test_required_fields_and_choices_are_validated(api_client):
    response = api_client.post(
        LIST_URL,
        _payload(job_title=" ", phone="", employee_count="lots", interests=["TELEPORTATION"], email="nope", country_code="Ghana"),
        format="json",
    )

    assert response.status_code == 400
    for field in ("job_title", "phone", "employee_count", "interests", "email", "country_code"):
        assert field in str(response.data)
    assert DemoRequest.objects.count() == 0


def test_interests_and_message_are_optional(api_client):
    payload = _payload()
    del payload["interests"], payload["message"]

    assert api_client.post(LIST_URL, payload, format="json").status_code == 202
    assert DemoRequest.objects.get().interests == []


def test_submissions_are_rate_limited(api_client, settings):
    settings.INSTITUTION_ACCESS_REQUEST_RATE = "2/hour"

    statuses = [api_client.post(LIST_URL, _payload(email=f"visitor{n}@example.com"), format="json").status_code for n in range(3)]

    assert statuses == [202, 202, 429]


def test_platform_admins_are_emailed_about_new_demo_requests(api_client, user_factory, settings):
    settings.EMAIL_DELIVERY_ENABLED = True
    settings.EMAIL_BACKEND = "django.core.mail.backends.locmem.EmailBackend"
    user_factory(email="platform@ergonx.example", is_platform_admin=True)
    user_factory(email="staff@tenant.example")

    api_client.post(LIST_URL, _payload(), format="json")

    assert len(mail.outbox) == 1
    assert mail.outbox[0].to == ["platform@ergonx.example"]
    assert "Coastal Schools Trust" in mail.outbox[0].subject
    assert "/platform/demo-requests" in mail.outbox[0].body


def test_only_platform_admins_can_list_or_update(api_client, user_factory):
    demo_request = DemoRequest.objects.create(first_name="Esi", last_name="B", email="e@c.example", job_title="HR", organization_name="Coastal", phone="1", employee_count="1-24")
    api_client.force_authenticate(user_factory())

    assert api_client.get(LIST_URL).status_code == 403
    assert api_client.post(_status_url(demo_request), {"status": "CONTACTED"}, format="json").status_code == 403

    api_client.force_authenticate(None)
    assert api_client.get(LIST_URL).status_code == 401


def test_platform_admin_records_follow_up(api_client, user_factory):
    admin = user_factory(is_platform_admin=True)
    demo_request = DemoRequest.objects.create(first_name="Esi", last_name="B", email="e@c.example", job_title="HR", organization_name="Coastal", phone="1", employee_count="1-24")
    api_client.force_authenticate(admin)

    listed = api_client.get(LIST_URL)
    assert listed.status_code == 200
    assert [row["organization_name"] for row in listed.data] == ["Coastal"]

    response = api_client.post(_status_url(demo_request), {"status": "CONTACTED"}, format="json")

    assert response.status_code == 200, response.data
    assert response.data["status"] == "CONTACTED"
    assert response.data["handled_by_email"] == admin.email
    demo_request.refresh_from_db()
    assert demo_request.handled_by == admin and demo_request.handled_at is not None
    assert api_client.post(_status_url(demo_request), {"status": "SOLD"}, format="json").status_code == 400
