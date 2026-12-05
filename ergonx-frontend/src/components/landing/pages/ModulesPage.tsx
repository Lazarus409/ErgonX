"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Banknote,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarDays,
  CalendarRange,
  ClipboardCheck,
  ClipboardList,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Gauge,
  GitPullRequest,
  GraduationCap,
  Inbox,
  Landmark,
  Link2,
  Lock,
  MapPin,
  MessageSquareWarning,
  Network,
  PackageCheck,
  PiggyBank,
  Receipt,
  ScrollText,
  Send,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Table2,
  Target,
  Timer,
  TrendingUp,
  Truck,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

import type { DemoInterest } from "@/lib/api/auth";
import { cx } from "@/lib/cx";
import { DemoRequestButton } from "../DemoRequest";
import { PageHero, PublicPage } from "../PublicChrome";
import { Accent, Eyebrow, sectionTitle, type Icon } from "../shared";

/*
 * /modules: every ErgonX module in detail. The page opens on the brand idea
 * (people on one side, money on the other, payroll where they meet), then
 * walks module by module with a sticky index that follows the reader. Each
 * module lists what it does, how it connects to the others, and shows either
 * a real screen from the demo organisation or a small sample card. Names and
 * figures are sample data.
 */

type Feature = [Icon, string, string];
type Sample = { heading: string; rows: Array<[string, string]>; status: string };
type Group = "People" | "Pay" | "Money" | "Everyone";

type Module = {
  id: string;
  name: string;
  group: Group;
  icon: Icon;
  tagline: string;
  lead: string;
  features: Feature[];
  connects: string[];
  interests: DemoInterest[];
  image?: { src: string; alt: string };
  sample?: Sample;
};

const MODULES: Module[] = [
  {
    id: "people", name: "People & HR", group: "People", icon: Users, interests: ["PEOPLE"],
    tagline: "The record everything else reads from.",
    lead: "One record per person, from the day they are hired to the day they leave. Every other module, from leave to payroll, works from it, so a change made once is right everywhere.",
    features: [
      [UserCheck, "Employee records", "Personal details, job, grade, pay, documents and history, each with its own employee number."],
      [Network, "Organisation structure", "Departments or functional areas, positions, grades and locations, with an org chart drawn from them."],
      [FileSpreadsheet, "Spreadsheet import", "Download the template, fill it in, and see every row's problems before anything is saved."],
      [ClipboardCheck, "Onboarding and exit checklists", "Tasks for each joiner and leaver, assigned to the right people and ticked off as they happen."],
      [FileCheck2, "Document checklist", "Say which documents each person must have, and see who is still missing what."],
      [ScrollText, "Policies and complaints", "Publish policies staff acknowledge in their own space, and handle complaints through a private channel."],
    ],
    connects: ["Every other module builds on it", "Department heads see only their department", "Changes land in the audit trail"],
    image: { src: "/landing/modules/people.jpg", alt: "The Employees list in ErgonX, with Kwame Mensah's record open" },
  },
  {
    id: "leave", name: "Leave", group: "People", icon: CalendarDays, interests: ["LEAVE_ATTENDANCE"],
    tagline: "Balances before requests.",
    lead: "Staff see what they have left before they ask. Requests go to the right approver, are counted in working days, and show up on the team calendar once approved.",
    features: [
      [BookOpen, "Your own leave types", "Annual, sick, maternity, study or anything else, each with its own entitlement and rules."],
      [CalendarRange, "Working days only", "Weekends and this year's public holidays are left out of every count automatically."],
      [GitPullRequest, "Approval routing", "Requests reach the department head and anyone else in your approval workflow, in order."],
      [Inbox, "Decide from anywhere", "Approvers decide from the Approvals inbox or straight from the notification on their phone."],
      [CalendarCheck, "Team calendar", "Department heads see who is away before they approve the next request."],
      [Timer, "Cancel until it starts", "People can withdraw a request themselves until the first day; after that, HR steps in."],
    ],
    connects: ["Uses the employee record and department", "Approvals appear in the shared inbox", "Balances visible in self-service"],
    image: { src: "/landing/modules/leave.jpg", alt: "An employee's leave page: 15 days available, three requests and the leave calendar" },
  },
  {
    id: "attendance", name: "Attendance", group: "People", icon: Clock, interests: ["LEAVE_ATTENDANCE"],
    tagline: "The day starts with a clock-in.",
    lead: "Staff clock in and out from a phone or computer, with the device's location recorded when they allow it. Shifts, lateness and overtime are worked out for HR, without a spreadsheet.",
    features: [
      [MapPin, "Clock-in with location", "Each clock-in and clock-out can carry the device's position, so you know it happened on site."],
      [CalendarDays, "Shifts and patterns", "Define day, night and rotating shifts, and assign them to people or teams."],
      [Clock, "Lateness worked out", "Arrivals are compared with each person's shift, so late starts surface on their own."],
      [Timer, "Overtime requests", "Overtime is requested and approved like leave, and nobody approves their own."],
      [Gauge, "Daily overview", "HR sees who is in, who is late and who is away, across every site."],
      [Banknote, "Ready for payroll", "Approved overtime is there when payroll is calculated, not retyped from a sheet."],
    ],
    connects: ["Overtime feeds payroll", "Uses the employee's department and site", "Self-service shows each person's own record"],
    sample: { heading: "Clock-in recorded", rows: [["Employee", "Issah Mohammed"], ["Site", "Tema depot"], ["Shift", "Day · 08:00–17:00"], ["Location", "Within site"]], status: "On time" },
  },
  {
    id: "recruitment", name: "Recruitment", group: "People", icon: Briefcase, interests: ["RECRUITMENT"],
    tagline: "From job post to first day.",
    lead: "Publish roles on your own careers page, move candidates through stages you define, and turn an accepted offer into an employee record without typing anything twice.",
    features: [
      [Send, "Careers page", "Every open role on a public page, with applications coming straight into ErgonX."],
      [Link2, "Application tracking", "Candidates get a private link to see where their application stands."],
      [ClipboardList, "Your own stages", "Screening, interviews, assessments: build the pipeline your hiring actually follows."],
      [CalendarCheck, "Interviews and feedback", "Schedule interviews and keep every panel member's notes on the candidate."],
      [FileText, "Offers", "Prepare, approve and track offers, each with its own reference."],
      [UserPlus, "Hire in one step", "An accepted offer becomes an employee record and starts the onboarding checklist."],
    ],
    connects: ["Hires become employee records", "Starts onboarding checklists", "Stage conversion in reports"],
    image: { src: "/landing/modules/hiring.jpg", alt: "The recruitment pipeline with applications at each stage and stage conversion" },
  },
  {
    id: "performance", name: "Performance & talent", group: "People", icon: TrendingUp, interests: ["PERFORMANCE"],
    tagline: "Goals, reviews and growth in one place.",
    lead: "Set goals, run review cycles, plan who could step into key roles, and keep training and certificates from lapsing.",
    features: [
      [Target, "Goals", "Personal and team goals that people update as the year goes on."],
      [BadgeCheck, "Review cycles", "Run reviews on your own schedule, with self-assessment and manager ratings."],
      [Network, "Talent and succession", "Plan successors for key roles. Only those with access see it; employees never do."],
      [GraduationCap, "Training", "Record courses and attendance, and see who still needs which training."],
      [ShieldCheck, "Certificates", "Track certificates with expiry dates, so renewals happen before they lapse."],
      [MessageSquareWarning, "Feedback", "A place for staff to give feedback to the organisation."],
    ],
    connects: ["Uses the employee record and manager", "Expiring certificates surface in reports", "Ask ErgonX can answer about them"],
    sample: { heading: "2026 mid-year review", rows: [["Cycle", "July – August"], ["Completed", "38 of 49"], ["Self-assessments", "45 submitted"], ["Overdue", "3 managers"]], status: "In progress" },
  },
  {
    id: "payroll", name: "Payroll", group: "Pay", icon: Wallet, interests: ["PAYROLL"],
    tagline: "Where people and money meet.",
    lead: "Ghana payroll with SSNIT and resident PAYE built in, or a setup of your own. Someone other than the preparer approves every run; then payslips go out, the journal posts itself, and the payment and statutory files are ready.",
    features: [
      [Landmark, "SSNIT and PAYE", "Tier 1 and Tier 2 split and resident PAYE, or your own earnings, deductions and rules."],
      [Users, "Joiners and leavers", "Everyone employed in the period is paid for the days they worked."],
      [MessageSquareWarning, "Exceptions first", "Missing bank details or unusual changes are listed to fix or acknowledge before submitting."],
      [Lock, "Four-eyes approval", "Submitted runs need a second person. Nobody approves their own."],
      [Receipt, "Payslips", "Finalised runs lock, and every employee finds their payslip in self-service."],
      [Banknote, "Bank, MoMo and statutory files", "Payment files for banks and mobile money, and schedules for SSNIT, your Tier 2 trustee and GRA."],
    ],
    connects: ["Reads salaries from the employee record", "Includes approved overtime", "Posts its journal to the ledger"],
    image: { src: "/landing/modules/payroll.jpg", alt: "An employee's payslips, with a preview showing pension, PAYE and net pay" },
  },
  {
    id: "accounting", name: "Accounting", group: "Money", icon: Landmark, interests: ["ACCOUNTING"],
    tagline: "A ledger that keeps itself current.",
    lead: "A ready-made Ghana chart of accounts, a general ledger that payroll, expenses and bills post into, and the reports finance needs at month end.",
    features: [
      [BookOpen, "General ledger", "Journals with their own references. Nobody posts a journal they approved themselves."],
      [Receipt, "Payables", "Supplier bills, due dates and payments, including bills created straight from purchase orders."],
      [FileText, "Receivables", "Invoices and receipts, with what each customer still owes."],
      [Building2, "Bank reconciliation", "Match bank lines to payments and receipts, and see what is left unexplained."],
      [PiggyBank, "Budgets and expenses", "Budgets by account and department; expense claims post themselves once approved."],
      [BarChart3, "Financial reports", "Trial balance, income statement, balance sheet, ageing and budget against actual."],
    ],
    connects: ["Payroll posts its journal here", "Procurement checks budgets here", "Expenses come from self-service"],
    image: { src: "/landing/modules/money.jpg", alt: "Budgets for 2026, with operating expenses and travel flagged as over budget" },
  },
  {
    id: "procurement", name: "Procurement", group: "Money", icon: ShoppingCart, interests: ["PROCUREMENT"],
    tagline: "From request to bill, checked at every step.",
    lead: "Staff ask for what they need, approvers decide, and the request becomes a purchase order with the budget checked on the way. Goods received and the supplier's bill follow from the same order.",
    features: [
      [ClipboardList, "Requisitions", "Anyone can request goods or services from self-service, with a reason and an estimate."],
      [PiggyBank, "Budget checks", "Each order is checked against the budget and committed, so overspending shows before it happens."],
      [FileText, "Purchase orders", "Approved requests become orders to the supplier, each with its own number."],
      [PackageCheck, "Goods received", "Stores records what actually arrived, in full or in part, against the order."],
      [Receipt, "Bills from orders", "Finance turns a received order into a supplier bill in one step."],
      [Truck, "Suppliers and commitments", "Every supplier, what you have ordered from them and what is still open."],
    ],
    connects: ["Needs Accounting turned on", "Bills land in payables", "Requests start in self-service"],
    sample: { heading: "PO-0042", rows: [["Supplier", "Coastal Tyres Ltd"], ["Items", "8 × 315/80 R22.5"], ["Budget", "Fleet maintenance · within"], ["Total", "GH₵ 27,600"]], status: "Sent to supplier" },
  },
  {
    id: "self-service", name: "Employee self-service", group: "Everyone", icon: Smartphone, interests: ["PEOPLE"],
    tagline: "Everyone's own corner of ErgonX.",
    lead: "Every employee gets a home of their own: payslips, leave, attendance, expenses and requests, on any phone or computer. It installs like an app and can send notifications.",
    features: [
      [Receipt, "Payslips", "Every payslip, ready to view or download."],
      [CalendarDays, "Leave and attendance", "Balances, requests and their own clock-in record."],
      [Wallet, "Expenses", "Claims with receipts attached, tracked through approval."],
      [ShoppingCart, "Purchase requests", "Ask for what the team needs without a paper form."],
      [FileText, "Documents and policies", "Their own documents, emergency contacts and the policies to acknowledge."],
      [Smartphone, "Installable, with notifications", "Add ErgonX to a phone's home screen and get notified when something needs them."],
    ],
    connects: ["Sees only their own records", "Requests reach the right approver", "Works on any modern browser"],
    image: { src: "/landing/roles/employee.jpg", alt: "An employee's home page in ErgonX with clock-in, leave balance and quick actions" },
  },
  {
    id: "insights", name: "Reports & approvals", group: "Everyone", icon: BarChart3, interests: ["ACCOUNTING", "PEOPLE"],
    tagline: "Know where things stand.",
    lead: "Dashboards for each role, a library of ready-made reports, a report builder for the rest, and one inbox for everything waiting on you.",
    features: [
      [Gauge, "Dashboards by role", "Executive, HR, finance and department dashboards, each showing what that role needs."],
      [BarChart3, "Reports library", "Ready-made reports across HR, payroll and finance, filtered and exported."],
      [Table2, "Report builder", "Pick the fields, filters and grouping, and save the report for next time."],
      [Inbox, "Approvals inbox", "Leave, overtime, expenses, journals and orders waiting on you, in one place."],
      [Sparkles, "Insights", "Charts and trends across the organisation. Auditors start here, read-only."],
      [Lock, "Only what you may see", "Every report respects the role and department scope of whoever opens it."],
    ],
    connects: ["Reads from every module", "Directors and auditors see every report", "Exports to spreadsheets"],
    image: { src: "/landing/roles/director.jpg", alt: "The Executive Dashboard with headcount, payroll cost and spend against budget" },
  },
  {
    id: "ask", name: "Ask ErgonX", group: "Everyone", icon: Sparkles, interests: ["ASSISTANT"],
    tagline: "Ask, don't dig.",
    lead: "Plain questions, answered from your own records. Ask ErgonX is read-only and never sees more than the role of the person asking.",
    features: [
      [MessageSquareWarning, "Plain language", "Ask the way you would ask a colleague: who, how many, how much, when."],
      [Lock, "Permission-scoped", "Answers only use records the person asking can already see."],
      [ShieldCheck, "Read-only", "It can look things up. It cannot change, approve or delete anything."],
      [Inbox, "Instead of a report", "Quick answers without building a report or waiting for someone to run one."],
      [Users, "For every role", "From HR asking about certificates to finance asking about bills due."],
      [Sparkles, "Built in", "No separate tool or extra set-up; it is part of ErgonX."],
    ],
    connects: ["Reads across every module", "Respects role and department scope", "Never writes data"],
    sample: { heading: "Whose certificates expire this month?", rows: [["Answer", "5 people"], ["Most affected", "Tanker drivers, Tema"], ["Earliest", "28 November"]], status: "Read-only answer" },
  },
];

const GROUPS: Array<{ id: Group; label: string; tone: string }> = [
  { id: "People", label: "People", tone: "from-[#22d3ee] to-[#06b6d4]" },
  { id: "Pay", label: "Where they meet", tone: "from-[#22d3ee] to-[#2563eb]" },
  { id: "Money", label: "Money", tone: "from-[#2563eb] to-[#4f46e5]" },
  { id: "Everyone", label: "For everyone", tone: "from-[#7c5cff] to-[#2563eb]" },
];

/* -------------------------------------------------------------------------- */

/** The brand idea as a map: People on the left, Money on the right, Payroll at the waist. */
function ModuleMap() {
  const people = MODULES.filter((m) => m.group === "People");
  const money = MODULES.filter((m) => m.group === "Money");
  const everyone = MODULES.filter((m) => m.group === "Everyone");
  const payroll = MODULES.find((m) => m.group === "Pay")!;
  const chip = "group flex items-center gap-2.5 rounded-2xl bg-white/[0.07] px-4 py-3 text-sm font-semibold ring-1 ring-inset ring-white/12 backdrop-blur-xl transition-colors hover:bg-white/[0.12]";

  return (
    <nav aria-label="Modules" className="mt-16 motion-safe:animate-[hero-rise_900ms_cubic-bezier(0.2,0.8,0.2,1)_300ms_both]">
      <div className="grid items-center gap-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-6">
        <div>
          <p className="mb-3 text-caption font-bold uppercase tracking-[0.14em] text-accent-aqua">People</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {people.map(({ id, name, icon: Glyph }) => (
              <li key={id}><a href={`#${id}`} className={chip}><Glyph className="h-4 w-4 text-accent-aqua" aria-hidden="true" />{name}</a></li>
            ))}
          </ul>
        </div>

        <a href={`#${payroll.id}`} className="relative mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#5eead4,#22d3ee_30%,#2563eb_75%)] text-center shadow-[0_0_80px_-10px_rgb(34_211_238/0.7)] transition-transform hover:scale-[1.03]">
          <span aria-hidden="true" className="absolute -inset-3 rounded-full border border-white/15" />
          <span aria-hidden="true" className="absolute -inset-7 rounded-full border border-dashed border-white/10 motion-safe:animate-[hero-spin_60s_linear_infinite]" />
          <Wallet className="h-6 w-6" aria-hidden="true" />
          <span className="mt-1.5 text-lg font-bold">Payroll</span>
          <span className="text-caption text-white/80">where they meet</span>
        </a>

        <div>
          <p className="mb-3 text-caption font-bold uppercase tracking-[0.14em] text-[#a5b4fc] lg:text-right">Money</p>
          <ul className="grid gap-2">
            {money.map(({ id, name, icon: Glyph }) => (
              <li key={id}><a href={`#${id}`} className={cx(chip, "lg:flex-row-reverse lg:text-right")}><Glyph className="h-4 w-4 text-[#a5b4fc]" aria-hidden="true" />{name}</a></li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-8 border-t border-white/10 pt-6">
        <p className="mb-3 text-caption font-bold uppercase tracking-[0.14em] text-white/60">For everyone</p>
        <ul className="grid gap-2 sm:grid-cols-3">
          {everyone.map(({ id, name, icon: Glyph }) => (
            <li key={id}><a href={`#${id}`} className={chip}><Glyph className="h-4 w-4 text-white/80" aria-hidden="true" />{name}</a></li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** A sticky index of modules under the navigation bar that follows the reader. */
function ModuleIndex({ active }: { active: string }) {
  const strip = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const row = strip.current;
    const link = row?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (row && link) row.scrollTo({ left: link.offsetLeft - (row.clientWidth - link.clientWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <div className="sticky top-[4.5rem] z-40 border-b border-line-soft bg-canvas/85 backdrop-blur-xl">
      <ul ref={strip} className="relative mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {MODULES.map(({ id, name }) => (
          <li key={id} data-id={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={active === id ? "location" : undefined}
              className={cx("block rounded-full px-3.5 py-1.5 text-support font-semibold transition-colors", active === id ? "bg-cta-strong text-white" : "text-ink-muted hover:bg-surface-hover hover:text-ink-strong")}
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SampleCard({ sample, icon: Glyph, name }: { sample: Sample; icon: Icon; name: string }) {
  return (
    <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-white p-6 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] dark:bg-[#0f1b2e]">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><Glyph className="h-5 w-5" aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="text-caption font-medium text-ink-muted">{name}</p>
          <p className="truncate text-sm font-bold text-ink-strong">{sample.heading}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line-soft">
        {sample.rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-right font-semibold text-ink-strong">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-caption font-semibold text-success-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-success" />{sample.status}
      </p>
    </div>
  );
}

function ModuleSection({ module, index }: { module: Module; index: number }) {
  const { id, name, group, icon: Glyph, tagline, lead, features, connects, interests, image, sample } = module;
  const flip = index % 2 === 1;
  const tone = GROUPS.find((g) => g.id === group)!.tone;

  return (
    <section id={id} data-module={id} aria-labelledby={`${id}-title`} className="scroll-mt-32 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className={cx("grid items-center gap-10 lg:grid-cols-2 lg:gap-16", flip && "lg:[&>*:first-child]:order-2")}>
          <div>
            <p className="flex items-center gap-3">
              <span className={cx("flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-[0_12px_30px_-12px_rgb(37_99_235/0.7)]", tone)}>
                <Glyph className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-caption font-bold uppercase tracking-[0.14em] text-ink-subtle">{String(index + 1).padStart(2, "0")} · {GROUPS.find((g) => g.id === group)!.label}</span>
            </p>
            <h2 id={`${id}-title`} className="mt-5 text-4xl font-bold leading-[1.05] tracking-[-0.035em] text-ink-strong sm:text-5xl">{name}</h2>
            <p className="mt-3 text-xl font-semibold tracking-tight"><Accent>{tagline}</Accent></p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted">{lead}</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={`How ${name} connects`}>
              {connects.map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft/60 px-3 py-1 text-caption font-semibold text-primary-ink">
                  <Link2 className="h-3 w-3" aria-hidden="true" />{item}
                </li>
              ))}
            </ul>
            <DemoRequestButton interests={interests} className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-cta-strong px-6 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
              See {name} in a demo<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </DemoRequestButton>
          </div>

          <div className="relative isolate flex min-h-[18rem] items-center justify-center overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#0b192c,#0d2456_55%,#1d4ed8)] p-6 sm:min-h-[24rem] sm:p-10">
            <div aria-hidden="true" className="absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.35),transparent)]" />
            <div aria-hidden="true" className="absolute -bottom-24 -left-16 -z-10 h-72 w-72 rounded-full bg-[#7c5cff]/30 blur-[80px]" />
            {image ? (
              <div className="absolute left-8 top-10 w-[150%] overflow-hidden rounded-tl-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10 sm:left-10 sm:top-12">
                <Image src={image.src} alt={image.alt} width={2296} height={1436} sizes="(min-width: 1024px) 50rem, 150vw" className="h-auto w-full" />
              </div>
            ) : (
              sample && <SampleCard sample={sample} icon={Glyph} name={name} />
            )}
          </div>
        </div>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([FeatureGlyph, title, body]) => (
            <li key={title} className="group bg-surface p-6 transition-colors hover:bg-surface-muted/60">
              <FeatureGlyph className="h-5 w-5 text-primary transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
              <h3 className="mt-4 text-base font-bold text-ink-strong">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

const FLOWS: Array<{ title: string; steps: Array<[Icon, string]> }> = [
  { title: "Time to pay", steps: [[Clock, "Clock-in"], [Timer, "Overtime approved"], [Wallet, "Payroll calculated"], [Lock, "Second person approves"], [BookOpen, "Journal posts"]] },
  { title: "Request to payment", steps: [[ClipboardList, "Requisition"], [PiggyBank, "Budget checked"], [FileText, "Purchase order"], [PackageCheck, "Goods received"], [Receipt, "Bill and payment"]] },
  { title: "Hire to first payslip", steps: [[Send, "Application"], [FileText, "Offer accepted"], [UserCheck, "Employee record"], [ClipboardCheck, "Onboarding checklist"], [Receipt, "First payslip"]] },
];

function Connections() {
  return (
    <section aria-labelledby="flows-title" className="bg-surface-muted/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <Eyebrow>How they connect</Eyebrow>
          <h2 id="flows-title" className={sectionTitle}>Entered once, <Accent>used everywhere.</Accent></h2>
        </div>
        <div className="mt-12 space-y-4">
          {FLOWS.map(({ title, steps }) => (
            <div key={title} className="rounded-[24px] border border-line bg-surface p-5 sm:p-6">
              <h3 className="text-sm font-bold text-ink-strong">{title}</h3>
              <ol className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-0">
                {steps.map(([Glyph, label], index) => (
                  <li key={label} className="flex items-center sm:flex-1">
                    <span className="flex flex-1 items-center gap-2.5 rounded-2xl bg-surface-muted px-3.5 py-3 text-sm font-semibold text-ink-strong">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Glyph className="h-4 w-4" aria-hidden="true" /></span>
                      {label}
                    </span>
                    {index < steps.length - 1 && <ArrowRight className="mx-1.5 hidden h-4 w-4 shrink-0 text-ink-subtle sm:block" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TurnOn() {
  const rules: Array<[string, string]> = [
    ["People & HR", "is the foundation and is always on."],
    ["Leave, Attendance, Payroll and Recruitment", "build on People & HR."],
    ["Procurement", "builds on Accounting, so orders can be checked against budgets."],
    ["Everything else", "can be turned on or off whenever you are ready."],
  ];
  return (
    <section aria-labelledby="turn-on-title" className="mx-auto max-w-6xl px-5 py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
        <div>
          <Eyebrow>Start small</Eyebrow>
          <h2 id="turn-on-title" className={sectionTitle}>Turn on <Accent>what you need.</Accent></h2>
          <p className="mt-5 max-w-md text-base leading-relaxed text-ink-muted">Start with HR and leave, and add payroll or accounting later. Your plan decides which modules are included.</p>
        </div>
        <ul className="space-y-3">
          {rules.map(([subject, rule]) => (
            <li key={subject} className="flex items-start gap-3 rounded-2xl border border-line bg-surface px-5 py-4">
              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-base text-ink-muted"><span className="font-bold text-ink-strong">{subject}</span> {rule}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function ModulesPage() {
  const [active, setActive] = useState(MODULES[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.module ?? MODULES[0].id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-module]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <PublicPage>
      <PageHero
        eyebrow="Modules"
        title={<>Eleven modules. <Accent onDark>One record.</Accent></>}
        lead="People on one side, money on the other, and payroll where they meet. Every module works from the same records, so nothing is typed twice and every number agrees."
      >
        <ModuleMap />
      </PageHero>
      <ModuleIndex active={active} />
      <div className="divide-y divide-line-soft">
        {MODULES.map((module, index) => <ModuleSection key={module.id} module={module} index={index} />)}
      </div>
      <Connections />
      <TurnOn />
    </PublicPage>
  );
}
