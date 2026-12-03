/**
 * ErgonX plans, shared by the public /pricing page and the in-app plan page.
 * Mirrors Ergonx-backend/apps/institutions/plans.py, which enforces them; change both together.
 * Plain module (no "use client") so server pages can import it.
 */

export type PlanCode = "STARTER" | "GROWTH" | "ENTERPRISE";
export type BillingCycle = "monthly" | "yearly";

export interface PlanInfo {
  code: PlanCode;
  name: string;
  tagline: string;
  /** GHS per employee per month, billed monthly. Null: quoted per organisation. */
  monthlyPrice: number | null;
  maxEmployees: number | null;
  modules: string[];
  /** Modules this tier adds over the one below, shown as its headline features. */
  adds: string[];
  /** The tier this one builds on, for the "Everything in X, plus" list. */
  builds_on?: PlanCode;
  extras: string[];
  popular?: boolean;
}

export const CURRENCY = "GHS";
export const YEARLY_DISCOUNT_PERCENT = 20;

export const MODULE_LABELS: Record<string, string> = {
  CORE_HR: "Core HR",
  LEAVE: "Leave",
  ATTENDANCE: "Attendance",
  REPORTS: "Reports & Analytics",
  PAYROLL: "Payroll",
  RECRUITMENT: "Recruitment",
  ACCOUNTING: "Accounting",
  PROCUREMENT: "Procurement",
};

const STARTER_MODULES = ["CORE_HR", "LEAVE", "ATTENDANCE", "REPORTS"];
const GROWTH_MODULES = [...STARTER_MODULES, "PAYROLL", "RECRUITMENT"];
const ENTERPRISE_MODULES = [...GROWTH_MODULES, "ACCOUNTING", "PROCUREMENT"];

export const PLANS: PlanInfo[] = [
  {
    code: "STARTER",
    name: "Starter",
    tagline: "People records, leave and time for a growing team.",
    monthlyPrice: 20,
    maxEmployees: 50,
    modules: STARTER_MODULES,
    adds: STARTER_MODULES,
    extras: ["Up to 50 employees", "Employee self-service", "Approvals inbox", "Audit trail and multi-factor sign-in"],
  },
  {
    code: "GROWTH",
    name: "Growth",
    tagline: "Pay your people and hire new ones, in the same system.",
    monthlyPrice: 35,
    maxEmployees: 250,
    modules: GROWTH_MODULES,
    adds: ["PAYROLL", "RECRUITMENT"],
    builds_on: "STARTER",
    extras: ["Up to 250 employees", "Payslips and statutory deductions", "Careers page and offers"],
    popular: true,
  },
  {
    code: "ENTERPRISE",
    name: "Enterprise",
    tagline: "People and money together: the full ledger and purchasing.",
    monthlyPrice: null,
    maxEmployees: null,
    modules: ENTERPRISE_MODULES,
    adds: ["ACCOUNTING", "PROCUREMENT"],
    builds_on: "GROWTH",
    extras: ["Unlimited employees", "Payroll posted to the ledger", "Help moving your data in"],
  },
];

export const planByCode = (code: string | null | undefined) => PLANS.find((plan) => plan.code === code);

export const planRank = (code: string | null | undefined) => PLANS.findIndex((plan) => plan.code === code);

/** Price per employee per month for the cycle; yearly is discounted. */
export function effectivePrice(plan: PlanInfo, cycle: BillingCycle): number | null {
  if (plan.monthlyPrice === null) return null;
  return cycle === "yearly" ? Math.round(plan.monthlyPrice * (1 - YEARLY_DISCOUNT_PERCENT / 100) * 100) / 100 : plan.monthlyPrice;
}

export const formatPrice = (value: number) => `${CURRENCY} ${value % 1 === 0 ? value : value.toFixed(2)}`;
