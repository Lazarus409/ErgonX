import {
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  Contact,
  FileText,
  GitPullRequest,
  GraduationCap,
  FileBarChart,
  House,
  LayoutDashboard,
  ListTodo,
  MessageSquareWarning,
  MessagesSquare,
  Network,
  Receipt,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Table2,
  Target,
  Users,
  Wallet,
} from "lucide-react";

export type ModuleCode =
  | "HR"
  | "LEAVE"
  | "ATTENDANCE"
  | "PAYROLL"
  | "ACCOUNTING"
  | "RECRUITMENT"
  | "REPORTS"
  | "PROCUREMENT";

/** Whose records the member works with; mirrors `common/scoping.py`. */
export type DataScope = "INSTITUTION" | "DEPARTMENT" | "SELF";

export type NavigationChild = {
  label: string;
  href: string;
  permission?: string;
  module?: ModuleCode;
  /** Exposes a linked workspace when the member has any listed capability. */
  anyPermissions?: readonly string[];
  /** Column heading in the top module bar's menu. */
  group?: string;
};

export type NavigationItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  module?: ModuleCode;
  permission?: string;
  /** Any one of these effective permissions exposes a module entry point. */
  anyPermissions?: readonly string[];
  /** Data scopes the entry is for; omitted means every scope. */
  scopes?: readonly DataScope[];
  /** A personal-workspace destination, shown only with a self-service capability. */
  selfService?: boolean;
  /** Major modules live in the top module bar on desktop instead of the sidebar. */
  topBar?: boolean;
  children?: NavigationChild[];
};

/**
 * Permissions that make someone a *user of a module workspace*. Self-service
 * permissions (`leave.view`, `attendance.clock`, `payslip.view`, ...) are
 * deliberately absent: they belong to "My workspace", not to the module.
 * One source of truth for sidebar entries and direct-route gates.
 */
export const moduleWorkspacePermissions = {
  HR: ["dashboard.hr.view", "organization.view", "organization.create", "organization.update", "organization.delete", "employee.view", "employee.create", "employee.update", "employee.delete", "employment.view", "employment.create", "employment.update", "employment.delete"],
  LEAVE: ["dashboard.leave.view", "leave.approve", "leave.reject", "leave.configure", "leave.balance.manage"],
  ATTENDANCE: ["dashboard.attendance.view", "attendance.manage", "attendance.approve", "schedule.manage"],
  PAYROLL: ["dashboard.payroll.view", "payroll.view", "payroll.configure", "payroll.prepare", "payroll.approve", "payroll.finalize", "compensation.configure", "compensation.manage", "tax_relief.approve"],
  ACCOUNTING: ["dashboard.finance.view", "budget.view", "accounting.configure", "account.view", "account.create", "account.update", "journal.view", "journal.create", "journal.approve", "journal.post", "journal.reverse", "financial_report.view", "accounting_period.close", "accounting_period.reopen", "vendor.view", "vendor.create", "vendor.update", "vendor_bill.view", "vendor_bill.create", "vendor_bill.approve", "vendor_bill.post", "vendor_bill.void", "customer.view", "customer.create", "customer.update", "invoice.view", "invoice.create", "invoice.issue", "invoice.void", "bank_account.view", "bank_account.create", "bank_account.update", "payment.view", "payment.create", "payment.void", "receipt.view", "receipt.create", "receipt.void", "expense.view", "expense.create", "expense.approve", "expense.post", "payroll_accounting.view", "payroll_accounting.configure", "bank_reconciliation.view", "bank_reconciliation.manage", "vat_withholding_certificate.view", "vat_withholding_certificate.issue"],
  RECRUITMENT: ["job_posting.view", "job_posting.create", "job_posting.update", "candidate.view", "candidate.create", "candidate.update", "recruitment_stage.view", "recruitment_stage.manage", "interview.view", "interview.manage", "candidate_evaluation.create", "offer.view", "offer.create", "offer.manage"],
  REPORTS: ["report.view"],
  PROCUREMENT: ["procurement.view", "purchase_order.create", "purchase_order.approve", "goods_receipt.create"],
} as const;

/** Module workspaces work across the whole institution. */
export const INSTITUTION_WIDE: readonly DataScope[] = ["INSTITUTION"];

/**
 * Record pages inside a workspace that also open for people who reach the
 * record another way (their own leave request, a department head's team
 * member). The API still limits which records load.
 */
export const sharedRecordRoutes: Array<{ pattern: RegExp; anyPermissions: readonly string[]; scopes?: readonly DataScope[] }> = [
  { pattern: /^\/leave\/requests\/[^/]+$/, anyPermissions: ["leave.view"] },
  // Requesters and the approvers a workflow names open the requisition itself.
  { pattern: /^\/procurement\/requisitions\/[^/]+$/, anyPermissions: ["requisition.create_own", "requisition.approve"] },
  { pattern: /^\/payroll\/payslips\/[^/]+$/, anyPermissions: ["payslip.view"] },
  { pattern: /^\/leave\/calendar$/, anyPermissions: ["leave.view"], scopes: ["DEPARTMENT"] },
  { pattern: /^\/hr\/employees\/(?!new$)[^/]+$/, anyPermissions: ["employee.view"], scopes: ["DEPARTMENT"] },
];

/** Permissions that unlock at least one Insights section (`apps/dashboards/insights.py`). */
export const INSIGHT_PERMISSIONS = ["dashboard.executive.view", "dashboard.hr.view", "dashboard.payroll.view", "dashboard.finance.view", "dashboard.leave.view", "dashboard.attendance.view", "candidate.view", "background_job.view"] as const;

// Anyone who can decide something in a module gets the cross-module approvals inbox.
export const APPROVAL_PERMISSIONS = ["approval_request.view", "leave.approve", "attendance.approve", "payroll.approve", "tax_relief.approve", "job_posting.approve", "offer.approve", "journal.approve", "vendor_bill.approve", "expense.approve", "budget.approve", "requisition.approve", "purchase_order.approve"];

export const navigation: NavigationItem[] = [
  // Ordered by how often people need each area: daily work first, oversight and setup last.
  { label: "Home", href: "/", icon: House, permission: "home.view" },
  { label: "My Work", href: "/my-work", icon: ListTodo, permission: "home.view" },
  { label: "Goals", href: "/goals", icon: Target, permission: "home.view" },
  { label: "Executive Dashboard", href: "/dashboard", icon: LayoutDashboard, permission: "dashboard.executive.view" },
  {
    label: "My Department / Functional Area",
    href: "/department",
    icon: Network,
    permission: "dashboard.department.view",
    scopes: ["DEPARTMENT"],
    children: [
      { label: "Overview", href: "/department", permission: "dashboard.department.view" },
      { label: "Leave approvals", href: "/department/approvals", permission: "leave.approve", module: "LEAVE" },
      { label: "Team leave calendar", href: "/leave/calendar", permission: "leave.view", module: "LEAVE" },
    ],
  },
  {
    label: "Human Resources",
    href: "/hr",
    icon: Users,
    topBar: true,
    // Every HR workspace sits in this one menu; each child keeps its own gate.
    anyPermissions: [
      ...moduleWorkspacePermissions.HR,
      ...moduleWorkspacePermissions.RECRUITMENT,
      ...moduleWorkspacePermissions.LEAVE,
      ...moduleWorkspacePermissions.ATTENDANCE,
      ...moduleWorkspacePermissions.PAYROLL,
      "document_requirement.view",
      "policy.view",
      "training.view",
      "training.manage",
      "performance.view",
      "performance.manage",
      "talent.view",
      "complaint.view",
      "complaint.manage",
    ],
    scopes: INSTITUTION_WIDE,
    children: [
      { label: "HR Dashboard", href: "/hr/dashboard", module: "HR", permission: "dashboard.hr.view", group: "People" },
      { label: "Employees", href: "/hr/employees", module: "HR", permission: "employee.view", group: "People" },
      { label: "Leave", href: "/leave", module: "LEAVE", anyPermissions: moduleWorkspacePermissions.LEAVE, group: "Time & pay" },
      { label: "Attendance", href: "/attendance", module: "ATTENDANCE", anyPermissions: moduleWorkspacePermissions.ATTENDANCE, group: "Time & pay" },
      { label: "Payroll", href: "/payroll", module: "PAYROLL", anyPermissions: moduleWorkspacePermissions.PAYROLL, group: "Time & pay" },
      { label: "Recruitment", href: "/recruitment", module: "RECRUITMENT", anyPermissions: moduleWorkspacePermissions.RECRUITMENT, group: "Talent" },
      { label: "Organization", href: "/hr/organization", module: "HR", anyPermissions: ["organization.view", "organization.create", "organization.update"], group: "People" },
      { label: "Performance", href: "/performance", module: "HR", anyPermissions: ["performance.view", "performance.manage"], group: "Talent" },
      { label: "Talent & Succession", href: "/talent", module: "HR", anyPermissions: ["talent.view", "talent.manage"], group: "Talent" },
      { label: "Training", href: "/training", module: "HR", anyPermissions: ["training.view", "training.manage"], group: "Talent" },
      { label: "Document Checklist", href: "/hr/documents", module: "HR", permission: "document_requirement.view", group: "People" },
      { label: "Onboarding Checklists", href: "/hr/lifecycle-checklists", module: "HR", permission: "employment.view", group: "People" },
      { label: "Policies", href: "/policies", module: "HR", anyPermissions: ["policy.view", "policy.manage"], group: "Workplace" },
      { label: "Complaints", href: "/complaints", module: "HR", anyPermissions: ["complaint.view", "complaint.manage"], group: "Workplace" },
    ],
  },
  {
    label: "Accounting",
    href: "/accounting",
    icon: Wallet,
    topBar: true,
    module: "ACCOUNTING",
    anyPermissions: moduleWorkspacePermissions.ACCOUNTING,
    scopes: INSTITUTION_WIDE,
    children: [
      { label: "Accounting Dashboard", href: "/accounting/dashboard", permission: "dashboard.finance.view", group: "Overview" },
      { label: "General Ledger", href: "/accounting/journals", permission: "journal.view", group: "Ledger & bank" },
      { label: "Accounts Payable", href: "/accounting/payables", permission: "vendor_bill.view", group: "Payables & receivables" },
      { label: "Accounts Receivable", href: "/accounting/receivables", permission: "invoice.view", group: "Payables & receivables" },
      { label: "Bank Reconciliation", href: "/accounting/banking", permission: "bank_account.view", group: "Ledger & bank" },
      { label: "Payments & Receipts", href: "/accounting/banking/cash", permission: "payment.view", group: "Ledger & bank" },
      { label: "Budgets", href: "/accounting/budgets", permission: "budget.view", group: "Overview" },
      { label: "Expenses", href: "/accounting/expenses", permission: "expense.view", group: "Payables & receivables" },
      { label: "Financial Reports", href: "/accounting/reports", permission: "financial_report.view", group: "Overview" },
    ],
  },
  {
    label: "Procurement",
    href: "/procurement",
    icon: ShoppingCart,
    topBar: true,
    module: "PROCUREMENT",
    anyPermissions: moduleWorkspacePermissions.PROCUREMENT,
    scopes: INSTITUTION_WIDE,
    children: [
      { label: "Requisitions", href: "/procurement", permission: "procurement.view" },
      { label: "Purchase Orders", href: "/procurement/orders", permission: "procurement.view" },
      { label: "Goods Received", href: "/procurement/receipts", permission: "procurement.view" },
      { label: "Commitments & Suppliers", href: "/procurement/suppliers", permission: "procurement.view" },
    ],
  },
  {
    label: "Reports & Analytics",
    href: "/reports",
    icon: FileBarChart,
    module: "REPORTS",
    anyPermissions: moduleWorkspacePermissions.REPORTS,
    scopes: INSTITUTION_WIDE,
  },
  { label: "Report Builder", href: "/report-builder", icon: Table2, anyPermissions: ["employee.view", "candidate.view", "report.view"] },
  { label: "Approvals", href: "/approvals", icon: GitPullRequest, anyPermissions: APPROVAL_PERMISSIONS },
  { label: "Audit Trail", href: "/audit", icon: ShieldCheck, permission: "audit.view" },
  { label: "Users & Access", href: "/settings/users", icon: Users, permission: "settings.users.manage" },
  // Everyone keeps Settings for their own security and notifications; the page filters its cards.
  { label: "Settings", href: "/settings", icon: Settings, permission: "home.view" },
];

/** Shared visibility rule for sidebar entries, landing cards and route gates. */
export function canAccess(
  item: { module?: string; permission?: string; anyPermissions?: readonly string[]; scopes?: readonly DataScope[] },
  context: { can: (permission: string) => boolean; moduleEnabled: (module: string) => boolean; scope: DataScope },
): boolean {
  if (item.scopes && !item.scopes.includes(context.scope)) return false;
  if (item.module && !context.moduleEnabled(item.module)) return false;
  if (item.permission && !context.can(item.permission)) return false;
  if (item.anyPermissions?.length && !item.anyPermissions.some(context.can)) return false;
  return true;
}

export const selfServiceNavigation: NavigationItem[] = [
  {
    label: "Employee Home",
    href: "/me",
    icon: House,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Profile",
    href: "/me/profile",
    icon: Users,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Leave",
    href: "/me/leave",
    icon: CalendarDays,
    module: "LEAVE",
    permission: "leave.request",
    selfService: true,
  },
  {
    label: "My Attendance",
    href: "/me/attendance",
    icon: ClipboardCheck,
    module: "ATTENDANCE",
    permission: "attendance.view",
    selfService: true,
  },
  {
    label: "My Performance",
    href: "/me/performance",
    icon: Target,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Training",
    href: "/me/training",
    icon: GraduationCap,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Payslips",
    href: "/me/payslips",
    icon: CircleDollarSign,
    module: "PAYROLL",
    permission: "payslip.view",
    selfService: true,
  },
  {
    label: "My Expenses",
    href: "/me/expenses",
    icon: Receipt,
    module: "ACCOUNTING",
    permission: "expense.claim_own",
    selfService: true,
  },
  {
    label: "My Purchase Requests",
    href: "/me/purchases",
    icon: ShoppingCart,
    module: "PROCUREMENT",
    permission: "requisition.create_own",
    selfService: true,
  },
  {
    label: "Emergency Contacts",
    href: "/me/emergency-contacts",
    icon: Contact,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Documents",
    href: "/me/documents",
    icon: FileText,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "Give Feedback",
    href: "/feedback",
    icon: MessagesSquare,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Policies",
    href: "/me/policies",
    icon: ScrollText,
    permission: "home.view",
    selfService: true,
  },
  {
    label: "My Complaints",
    href: "/me/complaints",
    icon: MessageSquareWarning,
    permission: "home.view",
    selfService: true,
  },
];
