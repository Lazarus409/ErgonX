"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Archive,
  BadgeCheck,
  BookOpen,
  Building2,
  DatabaseBackup,
  FileDown,
  FileText,
  Fingerprint,
  Gavel,
  KeyRound,
  Lock,
  LogOut,
  MailCheck,
  Receipt,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Siren,
  Timer,
  UserCog,
  UserX,
  Users,
  Wallet,
} from "lucide-react";

import { cx } from "@/lib/cx";
import { PageHero, PublicPage } from "../PublicChrome";
import { Accent, type Icon } from "../shared";

/*
 * /governance: how ErgonX keeps control, written for the people who sign off
 * on a system like this (finance directors, auditors, data protection
 * officers). A sticky index on the left follows the reader through six
 * areas: duties, access, audit, sign-in, data protection and resilience.
 */

const SECTIONS: Array<{ id: string; label: string; icon: Icon }> = [
  { id: "duties", label: "Separation of duties", icon: UserX },
  { id: "access", label: "Access by role", icon: Lock },
  { id: "audit", label: "Audit trail", icon: ScrollText },
  { id: "sign-in", label: "Sign-in security", icon: Fingerprint },
  { id: "data-protection", label: "Data protection", icon: FileText },
  { id: "resilience", label: "Resilience", icon: DatabaseBackup },
  { id: "organisations", label: "Who gets in", icon: Building2 },
];

const DUTIES: Array<{ icon: Icon; what: string; prepares: string; approves: string }> = [
  { icon: Wallet, what: "Payroll run", prepares: "Payroll officer calculates and submits", approves: "A different person approves before payslips go out" },
  { icon: BookOpen, what: "Journal", prepares: "Accountant drafts the entry", approves: "Someone else posts it to the ledger" },
  { icon: Receipt, what: "Expense claim", prepares: "Employee claims with receipts", approves: "Their approver decides; it then posts itself" },
  { icon: Timer, what: "Leave and overtime", prepares: "Employee requests", approves: "Department head or workflow approver decides" },
  { icon: ShoppingCart, what: "Purchase", prepares: "Staff member raises a requisition", approves: "Approver decides; the order is checked against budget" },
];

const ROLES: Array<{ role: string; scope: string; summary: string }> = [
  { role: "Institution Admin", scope: "Whole organisation", summary: "Sets up the organisation, modules and users. The last administrator cannot be removed." },
  { role: "HR Admin", scope: "Whole organisation", summary: "Employee records, leave, attendance, recruitment and HR reports." },
  { role: "Finance Manager", scope: "Whole organisation", summary: "The ledger, budgets, payables, receivables and financial reports." },
  { role: "Accountant", scope: "Whole organisation", summary: "Day-to-day accounting: journals, bills, invoices and reconciliation." },
  { role: "Director", scope: "Whole organisation", summary: "Every report and dashboard, to see the whole picture." },
  { role: "Auditor", scope: "Whole organisation, read-only", summary: "Every report and the audit trail. Cannot change anything." },
  { role: "Department Head", scope: "Own department", summary: "Their department's people, leave calendar and approvals, and nothing outside it." },
  { role: "Employee", scope: "Themselves", summary: "Their own payslips, leave, attendance, expenses and documents." },
];

const SIGN_IN: Array<[Icon, string, string]> = [
  [Fingerprint, "Multi-factor sign-in", "A code from an authenticator app on top of the password."],
  [LogOut, "Signed out when the browser closes", "Sessions end with the browser, unless someone ticks Keep me signed in on their own device."],
  [Timer, "Idle sign-out", "Thirty minutes without activity and the session ends on its own."],
  [Siren, "Emergency sign-out", "Administrators can end every session in the organisation at once."],
  [MailCheck, "Single-use links", "Invitations and password resets use links that work once and expire."],
  [KeyRound, "Invitation-only accounts", "Nobody signs up on their own. Every account starts with an invitation."],
];

const DATA_PROTECTION: Array<[Icon, string, string]> = [
  [FileDown, "Subject requests", "Log access, correction and erasure requests, and export everything held about a person."],
  [Archive, "Scheduled retention", "Set how long each kind of record is kept; former employees and candidates can be anonymised."],
  [Gavel, "Legal holds", "Keep records under a hold from being removed while a matter is open."],
  [BadgeCheck, "Consent register", "Record what each person agreed to, and when."],
  [ShieldAlert, "Breach register", "Record incidents, what was affected and who was notified."],
  [Building2, "DPC registration", "Keep your Data Protection Commission registration details and renewal date on file."],
];

const RESILIENCE: Array<[Icon, string, string]> = [
  [DatabaseBackup, "Scheduled backups", "Your data is backed up on a schedule."],
  [FileDown, "Organisation export", "Download a complete export of your organisation's data whenever you need it."],
  [Siren, "Incident register", "Record operational incidents and how they were resolved."],
];

/* -------------------------------------------------------------------------- */

function Block({ id, eyebrow, title, lead, children }: { id: string; eyebrow: string; title: React.ReactNode; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} data-section={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-b border-line-soft py-16 last:border-b-0 first:pt-4">
      <p className="text-caption font-bold uppercase tracking-[0.14em] text-primary-ink">{eyebrow}</p>
      <h2 id={`${id}-title`} className="mt-3 text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-ink-strong sm:text-4xl">{title}</h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">{lead}</p>
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Grid({ items }: { items: Array<[Icon, string, string]> }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-2">
      {items.map(([Glyph, title, body]) => (
        <li key={title} className="bg-surface p-6">
          <Glyph className="h-5 w-5 text-primary" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold text-ink-strong">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
        </li>
      ))}
    </ul>
  );
}

function AuditSample() {
  const rows: Array<[string, string, string]> = [
    ["17:05", "Yaw", "Approved payroll run PR-2026-10-0001"],
    ["17:01", "Kojo Addo", "Submitted payroll run for approval"],
    ["15:22", "Stores", "Recorded goods received on PO-0042"],
    ["11:18", "Efua Agyeman", "Approved requisition for tanker tyres"],
    ["09:41", "Efua Agyeman", "Approved annual leave for Nana, 5 days"],
  ];
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-[22px] border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line-soft px-5 py-3.5">
        <p className="flex items-center gap-2 text-sm font-bold text-ink-strong"><ScrollText className="h-4 w-4 text-primary" />Audit trail</p>
        <span className="rounded-full bg-surface-sunken px-2.5 py-0.5 text-caption font-semibold text-ink-muted">Today · sample</span>
      </div>
      <ul className="divide-y divide-line-soft">
        {rows.map(([time, who, what]) => (
          <li key={time} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 px-5 py-3 text-sm sm:grid-cols-[3.5rem_9rem_minmax(0,1fr)]">
            <span className="font-semibold tabular-nums text-primary-ink">{time}</span>
            <span className="hidden font-semibold text-ink-strong sm:block">{who}</span>
            <span className="text-ink-muted"><span className="font-semibold text-ink-strong sm:hidden">{who}: </span>{what}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function GovernancePage() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.section ?? SECTIONS[0].id);
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-section]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <PublicPage>
      <PageHero
        eyebrow="Governance"
        title={<>Nobody approves <Accent onDark>their own work.</Accent></>}
        lead="ErgonX holds salaries, bank details and the ledger, so control is built in rather than added on. Here is how duties are separated, who can see what, and how your data is protected."
      >
        <ul className="mt-14 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7 motion-safe:animate-[hero-rise_900ms_cubic-bezier(0.2,0.8,0.2,1)_300ms_both]">
          {SECTIONS.map(({ id, label, icon: Glyph }) => (
            <li key={id}>
              <a href={`#${id}`} className="flex h-full flex-col gap-3 rounded-2xl bg-white/[0.07] p-4 text-sm font-semibold ring-1 ring-inset ring-white/12 backdrop-blur-xl transition-colors hover:bg-white/[0.12]">
                <Glyph className="h-5 w-5 text-accent-aqua" aria-hidden="true" />{label}
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-14 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <nav aria-label="On this page" className="hidden lg:block">
          <ul className="sticky top-28 space-y-1 border-l border-line">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? "location" : undefined}
                  className={cx("-ml-px block border-l-2 py-1.5 pl-4 text-sm font-semibold transition-colors", active === id ? "border-primary text-ink-strong" : "border-transparent text-ink-muted hover:text-ink-strong")}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <Block id="duties" eyebrow="Separation of duties" title={<>Two people for <Accent>every sensitive step.</Accent></>} lead="Whoever prepares a payroll run, journal or claim cannot be the one who approves it. ErgonX checks this itself, so it holds even when someone has both permissions.">
            <ul className="space-y-3">
              {DUTIES.map(({ icon: Glyph, what, prepares, approves }) => (
                <li key={what} className="grid items-center gap-3 rounded-[20px] border border-line bg-surface p-4 sm:grid-cols-[11rem_minmax(0,1fr)_auto_minmax(0,1fr)] sm:p-5">
                  <p className="flex items-center gap-2.5 text-sm font-bold text-ink-strong">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary"><Glyph className="h-4 w-4" aria-hidden="true" /></span>{what}
                  </p>
                  <p className="rounded-xl bg-surface-muted px-3.5 py-2.5 text-sm text-ink-muted"><span className="block text-caption font-bold uppercase tracking-wider text-ink-subtle">Prepares</span>{prepares}</p>
                  <ArrowRight className="hidden h-4 w-4 text-ink-subtle sm:block" aria-hidden="true" />
                  <p className="rounded-xl bg-success-soft/70 px-3.5 py-2.5 text-sm text-success-ink"><span className="block text-caption font-bold uppercase tracking-wider">Approves</span>{approves}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="access" eyebrow="Access by role" title={<>People see <Accent>what their job needs.</Accent></>} lead="Eight built-in roles cover most organisations, each with a scope: the whole organisation, one department, or only the person themselves. Add your own roles with exactly the permissions you choose; the most sensitive permissions cannot be handed on.">
            <div className="overflow-hidden rounded-[22px] border border-line bg-surface">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Built-in roles and what they can see</caption>
                <thead className="bg-surface-muted text-caption font-bold uppercase tracking-wider text-ink-subtle">
                  <tr><th scope="col" className="px-5 py-3">Role</th><th scope="col" className="hidden px-5 py-3 sm:table-cell">Sees</th><th scope="col" className="px-5 py-3">What they do</th></tr>
                </thead>
                <tbody className="divide-y divide-line-soft">
                  {ROLES.map(({ role, scope, summary }) => (
                    <tr key={role} className="align-top">
                      <th scope="row" className="px-5 py-4 font-bold text-ink-strong">
                        <span className="flex items-center gap-2"><UserCog className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{role}</span>
                        <span className="mt-1 block text-caption font-semibold text-ink-subtle sm:hidden">{scope}</span>
                      </th>
                      <td className="hidden px-5 py-4 sm:table-cell"><span className="whitespace-nowrap rounded-full bg-primary-soft/70 px-2.5 py-1 text-caption font-semibold text-primary-ink">{scope}</span></td>
                      <td className="px-5 py-4 text-ink-muted">{summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 flex gap-2 text-sm text-ink-muted"><Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Salaries stay with the roles you give payroll access to. Ask ErgonX and every report follow the same rules.</p>
          </Block>

          <Block id="audit" eyebrow="Audit trail" title={<>Every sensitive change, <Accent>who and when.</Accent></>} lead="Approvals, postings and changes to people, pay and access are recorded as they happen. Auditors can read the trail and every report, and cannot change anything.">
            <AuditSample />
          </Block>

          <Block id="sign-in" eyebrow="Sign-in security" title={<>Hard to get in, <Accent>easy to get out.</Accent></>} lead="Accounts start with an invitation, sign-in can require a second factor, and sessions end on their own when they are no longer in use.">
            <Grid items={SIGN_IN} />
          </Block>

          <Block id="data-protection" eyebrow="Data Protection Act, 2012" title={<>Personal data, <Accent>handled properly.</Accent></>} lead="The registers and tools a data protection officer needs under Ghana's Data Protection Act, 2012, kept alongside the records they cover.">
            <Grid items={DATA_PROTECTION} />
          </Block>

          <Block id="resilience" eyebrow="Resilience" title={<>Your data, <Accent>always recoverable.</Accent></>} lead="Backups run on a schedule, and you can take a complete copy of your organisation's data at any time. It is yours.">
            <ul className="grid gap-3 sm:grid-cols-3">
              {RESILIENCE.map(([Glyph, title, body]) => (
                <li key={title} className="rounded-[22px] border border-line bg-surface p-6">
                  <Glyph className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 text-base font-bold text-ink-strong">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
                </li>
              ))}
            </ul>
          </Block>

          <Block id="organisations" eyebrow="Who gets in" title={<>Every organisation <Accent>is reviewed first.</Accent></>} lead="ErgonX is free, but not open. Each organisation requests an invitation, an ErgonX administrator reviews it, and only then does its administrator receive a single-use link to set up.">
            <ol className="grid gap-3 sm:grid-cols-3">
              {[
                [Building2, "Request", "Tell us about your institution and who will administer it."],
                [ShieldCheck, "Review", "An ErgonX administrator checks the request before anything is created."],
                [MailCheck, "Set up", "Your administrator gets a secure single-use link, then invites the team."],
              ].map(([Glyph, title, body], index) => {
                const StepGlyph = Glyph as Icon;
                return (
                  <li key={title as string} className="relative rounded-[22px] border border-line bg-surface p-6">
                    <span className="absolute right-5 top-5 font-display text-3xl font-bold text-line-strong">{index + 1}</span>
                    <StepGlyph className="h-5 w-5 text-primary" aria-hidden="true" />
                    <h3 className="mt-3 text-base font-bold text-ink-strong">{title as string}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body as string}</p>
                  </li>
                );
              })}
            </ol>
          </Block>
        </div>
      </div>
      <div className="h-16" />
    </PublicPage>
  );
}
