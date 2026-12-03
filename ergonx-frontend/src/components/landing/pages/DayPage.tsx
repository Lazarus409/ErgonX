"use client";

import {
  BellRing,
  BookOpenCheck,
  CalendarDays,
  CheckCheck,
  Clock,
  Eye,
  Lock,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Workflow,
} from "lucide-react";

import { cx } from "@/lib/cx";
import DayStory, { MOMENTS } from "../DayStory";
import { PageHero, PublicPage } from "../PublicChrome";
import RolePreview from "../RolePreview";
import { Accent, Eyebrow, sectionTitle, type Icon } from "../shared";

/*
 * /a-day-in-ergonx: one working day at a sample fuel distributor, told three
 * ways. First the scroll timeline from the landing page, then what happened
 * behind each moment (what ErgonX did on its own and which control applied),
 * then the people involved and what each of them can see. People, places and
 * figures are sample data.
 */

const FACTS: Array<[string, string]> = [
  ["6", "moments"],
  ["5", "modules"],
  ["8", "people"],
  ["0", "spreadsheets"],
];

/** What happened behind each moment of the timeline, in the same order. */
const BEHIND: Array<{ automatic: string[]; control: string }> = [
  {
    automatic: ["Compared 07:52 with Issah's day shift and marked him on time", "Recorded the device's position at the depot", "Added the day to his attendance for payroll"],
    control: "Issah sees only his own record. HR sees every site.",
  },
  {
    automatic: ["Counted five working days, leaving out the weekend", "Checked her balance before she sent it", "Notified Efua and put the request in her Approvals inbox"],
    control: "The request goes to her department head; nobody approves their own leave.",
  },
  {
    automatic: ["Turned the approved requisition into PO-0042", "Checked the order against the fleet maintenance budget", "Committed the amount so the budget shows what is already promised"],
    control: "Gifty requested it; someone else approved it.",
  },
  {
    automatic: ["Read the training records Ama's HR role already covers", "Answered in plain language, with no report to build", "Changed nothing: Ask ErgonX is read-only"],
    control: "The answer never uses more than Ama is allowed to see.",
  },
  {
    automatic: ["Recorded eight of eight tyres received against PO-0042", "Let Finance create the supplier bill from the order in one step", "Moved the bill into payables, due on the supplier's terms"],
    control: "Stores confirms what arrived; Finance pays only for what was received.",
  },
  {
    automatic: ["Calculated pay, SSNIT and PAYE for 248 people", "Sent payslips to everyone's self-service once approved", "Posted the payroll journal to the ledger and prepared the bank, MoMo and statutory files"],
    control: "Kojo prepared the run, so Yaw had to approve it. Every step is in the audit trail.",
  },
];

const CAST: Array<{ name: string; role: string; sees: string; icon: Icon; tone: string }> = [
  { name: "Issah Mohammed", role: "Tanker driver", sees: "His own clock-ins, leave, payslips and documents.", icon: Clock, tone: "bg-mod-attendance-soft text-mod-attendance" },
  { name: "Nana", role: "Accounts officer", sees: "Her own leave balance and requests, and her payslips.", icon: CalendarDays, tone: "bg-mod-leave-soft text-mod-leave" },
  { name: "Efua Agyeman", role: "Department head", sees: "Her department's people, leave calendar and approvals. No one else's.", icon: CheckCheck, tone: "bg-success-soft text-success-ink" },
  { name: "Gifty", role: "Fleet coordinator", sees: "Her purchase requests and where each one stands.", icon: ShoppingCart, tone: "bg-primary-soft text-primary" },
  { name: "Ama Owusu", role: "HR manager", sees: "Every employee record, training and certificate, and HR reports.", icon: Sparkles, tone: "bg-mod-reports-soft text-mod-reports" },
  { name: "Stores", role: "Main store, Tema", sees: "Open orders to receive against, and what has arrived.", icon: PackageCheck, tone: "bg-mod-accounting-soft text-mod-accounting" },
  { name: "Kojo Addo", role: "Payroll officer", sees: "Payroll runs and salaries. He can prepare a run but not approve it.", icon: BookOpenCheck, tone: "bg-mod-payroll-soft text-mod-payroll" },
  { name: "Yaw", role: "Finance director", sees: "Every report, the ledger and the runs waiting for his approval.", icon: ShieldCheck, tone: "bg-warning-soft text-warning-ink" },
];

function Facts() {
  return (
    <dl className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4 motion-safe:animate-[hero-rise_900ms_cubic-bezier(0.2,0.8,0.2,1)_300ms_both]">
      {FACTS.map(([value, label]) => (
        <div key={label} className="rounded-2xl bg-white/[0.07] px-5 py-4 ring-1 ring-inset ring-white/12 backdrop-blur-xl">
          <dt className="sr-only">{label}</dt>
          <dd>
            <span className="block font-display text-4xl font-bold tracking-tight text-white">{value}</span>
            <span className="text-sm text-white/60">{label}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Behind() {
  return (
    <section aria-labelledby="behind-title" className="bg-surface-muted/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <Eyebrow>Behind each moment</Eyebrow>
          <h2 id="behind-title" className={sectionTitle}>What ErgonX did <Accent>on its own.</Accent></h2>
        </div>
        <ol className="mt-12 grid gap-4 md:grid-cols-2">
          {MOMENTS.map((moment, index) => {
            const Glyph = moment.icon;
            const { automatic, control } = BEHIND[index];
            return (
              <li key={moment.time} className="flex flex-col rounded-[24px] border border-line bg-surface p-6">
                <div className="flex items-center gap-3">
                  <span className={cx("flex h-10 w-10 items-center justify-center rounded-xl", moment.tone)}><Glyph className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <p className="text-caption font-semibold text-ink-subtle"><span className="tabular-nums text-primary-ink">{moment.time}</span> · {moment.module}</p>
                    <h3 className="truncate text-base font-bold text-ink-strong">{moment.title}</h3>
                  </div>
                </div>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {automatic.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-muted">
                      <Workflow className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{item}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 flex gap-2.5 rounded-xl bg-primary-soft/60 px-3.5 py-3 text-sm font-medium text-primary-ink">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{control}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Cast() {
  return (
    <section aria-labelledby="cast-title" className="mx-auto max-w-6xl px-5 py-20">
      <div className="max-w-2xl">
        <Eyebrow>The people in this story</Eyebrow>
        <h2 id="cast-title" className={sectionTitle}>Same system, <Accent>different views.</Accent></h2>
      </div>
      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CAST.map(({ name, role, sees, icon: Glyph, tone }) => (
          <li key={name} className="rounded-[22px] border border-line bg-surface p-5 transition-transform hover:-translate-y-0.5">
            <span className={cx("flex h-10 w-10 items-center justify-center rounded-xl", tone)}><Glyph className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="mt-4 text-base font-bold text-ink-strong">{name}</h3>
            <p className="text-caption font-semibold text-ink-subtle">{role}</p>
            <p className="mt-3 flex gap-2 text-sm leading-relaxed text-ink-muted"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{sees}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-center gap-2 text-sm text-ink-muted">
        <BellRing className="h-4 w-4 text-primary" aria-hidden="true" />Each of them was notified only when something needed them, on the phone or computer they chose.
      </p>
    </section>
  );
}

function Homes() {
  return (
    <section aria-labelledby="homes-title" className="mx-auto max-w-6xl px-5 pb-20">
      <div className="text-center">
        <Eyebrow>Where each day starts</Eyebrow>
        <h2 id="homes-title" className={sectionTitle}>Everyone opens <Accent>their own ErgonX.</Accent></h2>
      </div>
      <div className="mt-12 sm:px-3">
        <RolePreview />
      </div>
    </section>
  );
}

export default function DayPage() {
  return (
    <PublicPage>
      <PageHero
        eyebrow="A day in ErgonX"
        title={<>From first clock-in to <Accent onDark>payroll posted.</Accent></>}
        lead="One working day at a fuel distributor with depots in Accra, Tema and Kumasi. Follow it hour by hour, then see what ran on its own and who could see what."
      >
        <Facts />
      </PageHero>
      <div className="pt-14">
        <DayStory standalone />
      </div>
      <Behind />
      <Cast />
      <Homes />
    </PublicPage>
  );
}
