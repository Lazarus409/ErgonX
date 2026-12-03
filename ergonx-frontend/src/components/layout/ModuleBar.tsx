"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FileText,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  MessageSquareWarning,
  Network,
  PackageCheck,
  PiggyBank,
  Receipt,
  ScrollText,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/components/guards/AuthProvider";
import { canAccess, navigation, type NavigationChild, type NavigationItem } from "@/components/navigation/navigation";
import { cx } from "@/lib/cx";
import { hasModule } from "@/types/institutions";

/*
 * Module menus (desktop): the major modules (Human Resources, Accounting,
 * Procurement) sit in the top bar, in line with search, instead of the sidebar.
 * Each menu lists only the pages this member can open, in columns by group,
 * beside a card in the module's own colours. Visibility follows the same
 * registry and gates as the sidebar; it is never authorisation, since every
 * route enforces its own. On phones the sidebar drawer still carries these
 * modules.
 */

const rootOf = (href: string) => `/${href.split("/")[1] ?? ""}`;

/** Each module's colours: the card's gradient, a solid for the current page and a soft tint for headings. */
const MODULE_TONES: Record<string, { card: string; solid: string; soft: string }> = {
  "/hr": { card: "bg-[linear-gradient(150deg,#0b192c,#0d2456_45%,#0891b2)]", solid: "bg-[linear-gradient(135deg,#22d3ee,#2563eb)]", soft: "bg-[#22d3ee]/15 text-[#0891b2] dark:text-[#67e8f9]" },
  "/accounting": { card: "bg-[linear-gradient(150deg,#0b192c,#0d2456_45%,#2563eb)]", solid: "bg-[linear-gradient(135deg,#3b82f6,#4f46e5)]", soft: "bg-primary-soft text-primary" },
  "/procurement": { card: "bg-[linear-gradient(150deg,#0b192c,#1e1b4b_45%,#7c5cff)]", solid: "bg-[linear-gradient(135deg,#7c5cff,#2563eb)]", soft: "bg-[#7c5cff]/15 text-[#6d4aff] dark:text-[#c4b5fd]" },
};

const GROUP_ICONS: Record<string, LucideIcon> = {
  People: Users,
  "Time & pay": Clock,
  Talent: Sparkles,
  Workplace: Building2,
  Overview: LayoutDashboard,
  "Ledger & bank": Landmark,
  "Payables & receivables": ArrowLeftRight,
};

const CHILD_ICONS: Record<string, LucideIcon> = {
  "/hr/dashboard": LayoutDashboard,
  "/hr/employees": Users,
  "/hr/organization": Network,
  "/hr/documents": FileCheck2,
  "/hr/lifecycle-checklists": ClipboardCheck,
  "/leave": CalendarDays,
  "/attendance": Clock,
  "/payroll": Wallet,
  "/recruitment": Briefcase,
  "/performance": TrendingUp,
  "/talent": Sparkles,
  "/training": GraduationCap,
  "/policies": ScrollText,
  "/complaints": MessageSquareWarning,
  "/accounting/dashboard": LayoutDashboard,
  "/accounting/journals": BookOpen,
  "/accounting/payables": Receipt,
  "/accounting/receivables": FileText,
  "/accounting/banking": Landmark,
  "/accounting/banking/cash": ArrowLeftRight,
  "/accounting/budgets": PiggyBank,
  "/accounting/expenses": CreditCard,
  "/accounting/reports": BarChart3,
  "/procurement": ClipboardList,
  "/procurement/orders": ShoppingCart,
  "/procurement/receipts": PackageCheck,
  "/procurement/suppliers": Truck,
};

export default function ModuleBar() {
  const pathname = usePathname() ?? "/";
  const { user, institution } = useAuth();
  // The open menu remembers the page it was opened on, so moving to another page closes it.
  const [menu, setMenu] = useState<{ href: string; path: string } | null>(null);
  const open = menu?.path === pathname ? menu.href : null;
  const setOpen = (href: string | null) => setMenu(href ? { href, path: pathname } : null);
  const bar = useRef<HTMLElement>(null);

  const permissions = user?.permissions ?? [];
  const can = (permission: string) => permissions.includes("*") || permissions.includes(permission);
  const moduleEnabled = (module: string) => hasModule(institution?.enabledModules, module);
  const context = { can, moduleEnabled, scope: user?.dataScope ?? "INSTITUTION" } as const;

  const childrenFor = (item: NavigationItem): NavigationChild[] =>
    item.children?.filter((child) =>
      (!child.module || moduleEnabled(child.module)) &&
      (!child.permission || can(child.permission)) &&
      (!child.anyPermissions?.length || child.anyPermissions.some(can)),
    ) ?? [];

  const modules = navigation
    .filter((item) => item.topBar && canAccess(item, context))
    .map((item) => ({ item, children: childrenFor(item) }))
    .filter(({ children }) => children.length > 0);

  const matches = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  // The most specific child wins, and a child living in another root (HR › Leave) owns that root.
  const activeChild = (item: NavigationItem, children: NavigationChild[]) =>
    [...children]
      .filter((child) => matches(child.href) || (rootOf(child.href) !== rootOf(item.href) && matches(rootOf(child.href))))
      .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const moduleActive = (item: NavigationItem, children: NavigationChild[]) => matches(item.href) || Boolean(activeChild(item, children));

  // Close on outside click and Escape.
  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => { if (!bar.current?.contains(event.target as Node)) setMenu(null); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setMenu(null); };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (modules.length === 0) return null;

  return (
    <nav ref={bar} aria-label="Modules" className="hidden h-full shrink-0 lg:block">
      {/* Menus open from the top bar's left edge (its positioned row), so even the last module's menu fits. */}
      <ul className="flex h-full items-center gap-0.5">
        {modules.map(({ item, children }) => {
          const Icon = item.icon;
          const active = moduleActive(item, children);
          const expanded = open === item.href;
          const current = activeChild(item, children);
          const groups = [...new Set(children.map((child) => child.group ?? item.label))];
          const tone = MODULE_TONES[item.href] ?? MODULE_TONES["/hr"];
          const landing = children.find((child) => child.href === item.href);
          return (
            <li key={item.href} className="h-full">
              <button
                type="button"
                onClick={() => setOpen(expanded ? null : item.href)}
                aria-expanded={expanded}
                aria-controls={`module-menu-${rootOf(item.href).slice(1)}`}
                className={cx(
                  "relative flex h-full items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-semibold transition-colors xl:gap-2 xl:px-3",
                  active || expanded ? "text-ink-strong" : "text-ink-muted hover:text-ink-strong",
                )}
              >
                <Icon className={cx("hidden h-4 w-4 xl:block", active ? "text-primary" : "text-ink-subtle")} aria-hidden="true" />
                {item.label}
                <ChevronDown className={cx("h-3.5 w-3.5 text-ink-subtle transition-transform duration-200", expanded && "rotate-180")} aria-hidden="true" />
                {active && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-[linear-gradient(90deg,#22d3ee,#2563eb)]" />}
              </button>

              {expanded && (
                <div
                  id={`module-menu-${rootOf(item.href).slice(1)}`}
                  className="absolute inset-x-4 top-[calc(100%+0.375rem)] z-50 flex w-fit origin-top-left animate-pop-in gap-2 overflow-hidden rounded-[1.25rem] border border-line bg-(--surface) p-2 shadow-overlay sm:inset-x-6 xl:inset-x-8"
                >
                  {/* Module card in the module's own colours, with its size and the way to its overview. */}
                  <div className={cx("relative isolate hidden w-48 shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-5 text-white xl:flex", tone.card)}>
                    <span aria-hidden="true" className="absolute -right-10 -top-10 -z-10 h-36 w-36 rounded-full bg-white/15 blur-2xl" />
                    <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute -bottom-16 -right-16 -z-10 h-48 w-48 text-white/15">
                      {[30, 50, 70, 90].map((r) => <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="1" />)}
                    </svg>
                    <div>
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25 backdrop-blur">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-4 text-lg font-bold leading-tight tracking-tight">{item.label}</p>
                      <p className="mt-1 text-caption font-medium text-white/70">{children.length} {children.length === 1 ? "page" : "pages"}</p>
                    </div>
                    <Link
                      href={item.href}
                      className="group mt-8 inline-flex items-center justify-between gap-2 rounded-xl bg-white/15 px-3.5 py-2.5 text-sm font-semibold ring-1 ring-inset ring-white/20 backdrop-blur transition-colors hover:bg-white/25"
                    >
                      {landing ? landing.label : "Overview"}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="min-w-0">
                    <div className={cx("grid max-w-full divide-x divide-line-soft py-2", groups.length >= 4 ? "w-[57rem] grid-cols-4" : groups.length === 3 ? "w-[45rem] grid-cols-3" : groups.length === 2 ? "w-[30rem] grid-cols-2" : "w-72 grid-cols-1")}>
                      {groups.map((group, column) => {
                        const GroupIcon = GROUP_ICONS[group] ?? Icon;
                        return (
                          <div key={group} className="min-w-0 px-2 motion-safe:animate-[slide-up_320ms_var(--ease-standard)_both]" style={{ animationDelay: `${column * 50}ms` }}>
                            {groups.length > 1 && (
                              <p className="mb-1.5 flex items-center gap-2 px-2 pt-1 text-caption font-bold uppercase tracking-[0.08em] text-ink-subtle">
                                <span className={cx("flex h-5 w-5 items-center justify-center rounded-md", tone.soft)}><GroupIcon className="h-3 w-3" aria-hidden="true" /></span>
                                {group}
                              </p>
                            )}
                            <ul className="space-y-0.5">
                              {children.filter((child) => (child.group ?? item.label) === group).map((child) => {
                                const here = child.href === current;
                                const ChildIcon = CHILD_ICONS[child.href] ?? Icon;
                                return (
                                  <li key={child.href}>
                                    <Link
                                      href={child.href}
                                      aria-current={here ? "page" : undefined}
                                      className={cx(
                                        "group flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-medium transition-colors",
                                        here ? "bg-primary-soft text-primary-ink" : "text-ink hover:bg-surface-hover hover:text-ink-strong",
                                      )}
                                    >
                                      <span
                                        className={cx(
                                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                                          here ? cx(tone.solid, "text-white shadow-elevation-1") : "bg-surface-muted text-ink-muted group-hover:bg-primary-soft group-hover:text-primary",
                                        )}
                                      >
                                        <ChildIcon className="h-4 w-4" aria-hidden="true" />
                                      </span>
                                      <span className="min-w-0 flex-1 leading-tight">{child.label}</span>
                                      <ArrowRight className={cx("h-3.5 w-3.5 shrink-0 transition-all", here ? "text-primary" : "-translate-x-1 text-ink-subtle opacity-0 group-hover:translate-x-0 group-hover:opacity-100")} aria-hidden="true" />
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                    {/* Below xl the module card is hidden, so the overview link moves under the columns. */}
                    {!landing && (
                      <Link href={item.href} className="group mx-2 mb-1 mt-1 flex items-center justify-between rounded-xl bg-surface-muted px-4 py-2.5 text-sm font-semibold text-ink-strong transition-colors hover:bg-surface-hover xl:hidden">
                        {item.label} overview
                        <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
