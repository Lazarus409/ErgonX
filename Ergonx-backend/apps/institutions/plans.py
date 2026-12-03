"""Subscription plans: which modules an organisation may use and how many employees it may hold.

There is no free plan and no payment gateway. A platform administrator assigns the plan;
the organisation can ask for an upgrade from inside the app.

The invariant kept here: an organisation's enabled modules are always a subset of its plan's
modules. Enabling a module outside the plan is refused, and a downgrade switches such modules off.
Prices mirror ergonx-frontend/src/lib/plans.ts; change both together.
"""

from django.db import transaction
from django.utils import timezone

from apps.institutions.models import Institution, InstitutionModule
from common.exceptions import CodedValidationError

Plan = Institution.Plan

STARTER_MODULES = frozenset({"CORE_HR", "LEAVE", "ATTENDANCE", "REPORTS"})
GROWTH_MODULES = STARTER_MODULES | {"PAYROLL", "RECRUITMENT"}
ENTERPRISE_MODULES = frozenset(InstitutionModule.ModuleCode.values)

PLAN_DEFINITIONS = {
    Plan.STARTER: {
        "name": "Starter",
        "modules": STARTER_MODULES,
        "max_employees": 50,
        "monthly_price_per_employee": 20,
    },
    Plan.GROWTH: {
        "name": "Growth",
        "modules": GROWTH_MODULES,
        "max_employees": 250,
        "monthly_price_per_employee": 35,
    },
    Plan.ENTERPRISE: {
        "name": "Enterprise",
        "modules": ENTERPRISE_MODULES,
        "max_employees": None,
        "monthly_price_per_employee": None,  # Quoted per organisation.
    },
}
PLAN_ORDER = (Plan.STARTER, Plan.GROWTH, Plan.ENTERPRISE)
YEARLY_DISCOUNT_PERCENT = 20
CURRENCY = "GHS"


def plan_definition(institution):
    return PLAN_DEFINITIONS.get(institution.plan, PLAN_DEFINITIONS[Plan.STARTER])


def module_in_plan(institution, module_code):
    return module_code in plan_definition(institution)["modules"]


def cheapest_plan_with(module_code):
    return next((code for code in PLAN_ORDER if module_code in PLAN_DEFINITIONS[code]["modules"]), Plan.ENTERPRISE)


def counted_employees(institution):
    """Employees that use a seat: everyone not terminated."""
    from apps.employees.models import Employee

    return Employee.objects.filter(institution=institution).exclude(status=Employee.Status.TERMINATED).count()


def assert_employee_capacity(institution, adding=1):
    limit = plan_definition(institution)["max_employees"]
    if limit is None:
        return
    if counted_employees(institution) + adding > limit:
        name = plan_definition(institution)["name"]
        raise CodedValidationError(
            f"The {name} plan covers up to {limit} employees. Upgrade your plan to add more.",
            api_code="plan_upgrade_required",
        )


def assert_module_in_plan(institution, module_code):
    if module_in_plan(institution, module_code):
        return
    label = dict(InstitutionModule.ModuleCode.choices).get(module_code, module_code)
    needed = PLAN_DEFINITIONS[cheapest_plan_with(module_code)]["name"]
    raise CodedValidationError(
        f"{label} is not included in the {plan_definition(institution)['name']} plan. Upgrade to {needed} to use it.",
        api_code="plan_upgrade_required",
    )


def _public_definition(code):
    definition = PLAN_DEFINITIONS[code]
    return {
        "code": code,
        "name": definition["name"],
        "modules": sorted(definition["modules"]),
        "max_employees": definition["max_employees"],
        "monthly_price_per_employee": definition["monthly_price_per_employee"],
    }


def plan_catalogue():
    return {
        "currency": CURRENCY,
        "yearly_discount_percent": YEARLY_DISCOUNT_PERCENT,
        "plans": [_public_definition(code) for code in PLAN_ORDER],
    }


def plan_summary(institution):
    """What the signed-in organisation is on and how much of it is used."""
    summary = _public_definition(institution.plan if institution.plan in PLAN_DEFINITIONS else Plan.STARTER)
    summary["employee_count"] = counted_employees(institution)
    summary["updated_at"] = institution.plan_updated_at
    return summary


@transaction.atomic
def change_plan(*, institution, plan):
    """Move an organisation to another plan, switching off modules the new plan does not include."""
    if plan not in PLAN_DEFINITIONS:
        raise CodedValidationError("Unknown plan.", api_code="invalid_plan")
    locked = Institution.objects.select_for_update().get(pk=institution.pk)
    previous = locked.plan
    allowed = PLAN_DEFINITIONS[plan]["modules"]
    disabled = sorted(
        locked.modules.filter(is_enabled=True).exclude(module_code__in=allowed).values_list("module_code", flat=True)
    )
    if disabled:
        locked.modules.filter(module_code__in=disabled).update(is_enabled=False, updated_at=timezone.now())
    locked.plan = plan
    locked.plan_updated_at = timezone.now()
    locked.save(update_fields=("plan", "plan_updated_at", "updated_at"))
    return locked, previous, disabled
