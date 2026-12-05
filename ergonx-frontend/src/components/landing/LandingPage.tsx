import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CircleCheck,
  DatabaseBackup,
  FileText,
  Fingerprint,
  HandHeart,
  HeartPulse,
  KeyRound,
  Landmark,
  Lock,
  Plus,
  School,
  ScrollText,
  ShieldCheck,
  Store,
  Tags,
  UserX,
  Users,
} from "lucide-react";

import { cx } from "@/lib/cx";
import AskBar from "./AskBar";
import DayStory from "./DayStory";
import { DemoRequestButton } from "./DemoRequest";
import { HeroScreens } from "./HeroModules";
import HeroVisual from "./HeroVisual";
import Payslip from "./Payslip";
import Platform from "./Platform";
import { MoreLink, PublicPage } from "./PublicChrome";
import RequestFlow from "./RequestFlow";
import RolePreview from "./RolePreview";
import { Accent, Eyebrow, sectionTitle, type Icon } from "./shared";

/*
 * Public landing page for signed-out visitors at "/".
 *
 * The idea is ErgonX's own: "ergon" is work, and the X is where two halves
 * meet. People (HR, leave, attendance, recruitment) is one half, Money
 * (ledger, procurement, expenses, budgets) the other, and payroll sits at
 * the waist of the mark. The hero is midnight navy like the app shell, the
 * accent colour is the mark's cyan-to-blue, and the proof is local: SSNIT,
 * PAYE, GH₵, MoMo and the Data Protection Act, 2012. There are no ratings,
 * borrowed logos: ErgonX is sold on three paid plans (see /pricing) and is
 * invitation-only. Names and
 * figures in the illustrations are sample data.
 *
 * The page follows BambooHR's shape (a module picker that feeds the demo
 * form, real product screens over a curved hero edge, stacking area cards,
 * a one-column FAQ and a closing call to action) in ErgonX's own colours.
 */

/* -------------------------------------------------------------------------- */
/* Hero: "Work, accounted for.", a module picker and real screens              */
/* -------------------------------------------------------------------------- */

const PROOF = ["Made for all institutions", "SSNIT & PAYE built in", "Pays to bank or MoMo", "Plans from Starter to Enterprise"];

/** Staggered entrance for the hero copy; skipped for visitors who ask for less motion. */
const rise = "motion-safe:animate-[hero-rise_900ms_cubic-bezier(0.2,0.8,0.2,1)_both]";
const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

/**
 * The hero proper: a light card floating on the navy behind a thin gradient
 * edge. Words on the left, revealed word by word; on the right the living
 * glass panel (HeroVisual).
 */
function HeroCard() {
  return (
    <div className="[filter:drop-shadow(0_40px_50px_rgb(0_0_0/0.45))_drop-shadow(0_0_40px_rgb(34_211_238/0.18))]">
      <HeroCardShape />
      <div className="bg-[linear-gradient(135deg,rgb(255_255_255/0.55),rgb(34_211_238/0.45)_40%,rgb(37_99_235/0.15)_70%,rgb(124_92_255/0.5))] p-px [clip-path:url(#hero-card-shape-tall)] lg:[clip-path:url(#hero-card-shape)]">
      <div className="grid overflow-hidden bg-white text-left [clip-path:url(#hero-card-shape-tall)] lg:[clip-path:url(#hero-card-shape)] lg:grid-cols-[minmax(0,1.02fr)_minmax(0,1fr)] dark:bg-[#0e1a2e]">
        <div className="relative flex flex-col justify-center px-5 py-9 sm:px-9 sm:py-12 lg:pb-20 lg:pl-11 lg:pr-6 lg:pt-14">
          {/* A faint grid, fading out, so the white has some texture. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(37_99_235/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(37_99_235/0.06)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:radial-gradient(80%_70%_at_0%_0%,black,transparent)]" />

          <a href="#ask" className={cx("group relative inline-flex w-fit items-center gap-2 rounded-full border border-line-soft bg-white/70 py-1 pl-1 pr-3 text-caption font-semibold text-ink-muted shadow-sm backdrop-blur transition-colors hover:border-primary/40 hover:text-ink-strong dark:bg-white/5", rise)}>
            <span className="rounded-full bg-[linear-gradient(95deg,#22d3ee,#2563eb)] px-2 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider text-white">New</span>
            <span className="sm:hidden">Meet Ask ErgonX</span>
            <span className="hidden sm:inline">Ask ErgonX, answers from your own records</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </a>

          <h1 className="relative mt-7 text-[2.9rem] font-bold leading-[0.98] tracking-[-0.05em] text-ink-strong sm:text-6xl xl:text-[4.75rem]">
            <span className={cx("inline-block", rise)} style={delay(120)}>Work,</span>
            <br />
            <span className={cx("inline-block", rise)} style={delay(260)}><Accent>accounted</Accent></span>{" "}
            <span className={cx("relative inline-block", rise)} style={delay(400)}>
              <Accent>for.</Accent>
              <svg aria-hidden="true" viewBox="0 0 120 16" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full overflow-visible sm:-bottom-3 sm:h-4">
                <defs>
                  <linearGradient id="hero-swoosh" x1="0" x2="1">
                    <stop offset="0" stopColor="#22d3ee" />
                    <stop offset="1" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
                <path d="M3 11 C 30 3, 70 2, 117 8" fill="none" stroke="url(#hero-swoosh)" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1" className="motion-safe:animate-[hero-draw_900ms_cubic-bezier(0.6,0,0.2,1)_900ms_both]" />
              </svg>
            </span>
          </h1>
          <p className={cx("relative mt-7 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg", rise)} style={delay(560)}>
            Leave, attendance and HR on one side, the ledger and procurement on the other, and payroll where they meet.
          </p>

          <div className={cx("relative mt-8 flex flex-col gap-3 sm:flex-row sm:items-center", rise)} style={delay(700)}>
            <DemoRequestButton className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-[linear-gradient(95deg,#22d3ee,#2563eb)] px-7 text-[0.9375rem] font-bold text-white shadow-[0_14px_34px_-14px_rgb(37_99_235/0.8)] transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-110">
              <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)] group-hover:animate-[hero-shine_900ms_ease-out]" />
              Get my free demo<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </DemoRequestButton>
            <Link href="/get-started" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full border border-line-strong bg-white/60 px-7 text-[0.9375rem] font-semibold text-ink-strong backdrop-blur transition-colors hover:bg-surface-hover dark:bg-transparent">
              Request an invitation<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <ul className={cx("relative mt-10 flex flex-wrap gap-2 border-t border-line-soft pt-6", rise)} style={delay(840)}>
            {PROOF.map((item) => (
              <li key={item} className="inline-flex items-center gap-1.5 rounded-full bg-surface-sunken/70 px-3 py-1.5 text-caption font-semibold text-ink-muted">
                <CircleCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
        </div>

        <HeroVisual />
      </div>
      </div>
    </div>
  );
}

/**
 * The card's outline: rounded at the top, and the whole bottom edge arching
 * upward from both corners. Drawn in the card's own 0–1 box so
 * it stretches with the card at every width.
 */
function HeroCardShape() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <clipPath id="hero-card-shape" clipPathUnits="objectBoundingBox">
          <path d="M0.022,0 H0.978 C0.99,0 1,0.012 1,0.04 V0.94 C1,0.975 0.99,0.995 0.972,0.995 C0.72,0.9 0.28,0.9 0.028,0.995 C0.01,0.995 0,0.975 0,0.94 V0.04 C0,0.012 0.01,0 0.022,0 Z" />
        </clipPath>
        {/* Stacked layout on smaller screens: the card is tall, so corners and curve are scaled for it. */}
        <clipPath id="hero-card-shape-tall" clipPathUnits="objectBoundingBox">
          <path d="M0.06,0 H0.94 C0.975,0 1,0.008 1,0.022 V0.975 C1,0.99 0.985,0.998 0.95,0.998 C0.7,0.955 0.3,0.955 0.05,0.998 C0.015,0.998 0,0.99 0,0.975 V0.022 C0,0.008 0.025,0 0.06,0 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(165deg,#060d1a_0%,#0b192c_42%,#0d2456_100%)] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-12rem] h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.16),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(70%_60%_at_50%_40%,black,transparent)]" />
        {/* Coloured glows for the frosted tiles to blur. */}
        <div className="absolute left-[8%] top-[46%] h-72 w-72 rounded-full bg-accent-aqua/30 blur-[90px]" />
        <div className="absolute right-[6%] top-[38%] h-80 w-80 rounded-full bg-[#7c5cff]/30 blur-[100px]" />
        <div className="absolute left-1/2 top-[58%] h-64 w-[34rem] -translate-x-1/2 rounded-full bg-primary/30 blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-[100rem] px-2 pt-2 sm:px-3 sm:pt-3">
        <HeroCard />
      </div>

      {/* The navy ends in a sweeping curve; the screens sit across it. */}
      <div className="relative">
        <svg aria-hidden="true" viewBox="0 0 1440 320" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-[55%] w-full fill-canvas">
          <path d="M0 320 L0 250 C 420 210 900 120 1440 0 L1440 320 Z" />
        </svg>
        <HeroScreens />
        <div className="h-16 sm:h-24" />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Built for                                                                   */
/* -------------------------------------------------------------------------- */

const AUDIENCES: Array<[Icon, string]> = [
  [Store, "Businesses & SMEs"],
  [Landmark, "Government"],
  [HandHeart, "NGOs"],
  [School, "Schools & universities"],
  [HeartPulse, "Healthcare"],
  [Building2, "Enterprises"],
];

function BuiltFor() {
  return (
    <section aria-labelledby="built-for" className="mx-auto max-w-6xl px-5 py-14 text-center">
      <h2 id="built-for" className="text-sm font-medium text-ink-muted">Made for all institutions, of every kind</h2>
      <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {AUDIENCES.map(([Glyph, label]) => (
          <li key={label} className="flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight text-ink-subtle sm:text-base lg:text-sm xl:text-base">
            <Glyph className="h-5 w-5 shrink-0" aria-hidden="true" />{label}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Roles and Ask ErgonX                                                        */
/* -------------------------------------------------------------------------- */

function Roles() {
  return (
    <section aria-labelledby="roles-title" className="mx-auto max-w-6xl px-5 py-16">
      <div className="text-center">
        <Eyebrow>Built around roles</Eyebrow>
        <h2 id="roles-title" className={sectionTitle}>
          Everyone opens <Accent>their own ErgonX.</Accent>
        </h2>
      </div>
      <div className="mt-12 sm:px-3">
        <RolePreview />
      </div>
    </section>
  );
}

function Ask() {
  return (
    <section id="ask" aria-labelledby="ask-title" className="scroll-mt-24 py-6">
      <div className="relative isolate overflow-hidden bg-[linear-gradient(165deg,#060d1a_0%,#0b192c_50%,#0d2456_100%)] px-5 py-20 text-white">
        <div aria-hidden="true" className="absolute -right-32 top-0 -z-10 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.22),transparent)]" />
        <div aria-hidden="true" className="absolute right-[20%] top-1/2 -z-10 h-56 w-[28rem] -translate-y-1/2 rounded-full bg-primary/35 blur-[90px]" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Eyebrow onDark>Ask ErgonX</Eyebrow>
            <h2 id="ask-title" className="mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-5xl">
              Ask, <Accent onDark>don&apos;t dig.</Accent>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/70">Plain questions, answered from your own records. Read-only, and never more than your role can see.</p>
            <DemoRequestButton interests={["ASSISTANT"]} className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-brand-navy hover:bg-white/90">
              See it in a demo<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </DemoRequestButton>
          </div>
          <AskBar onDark />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* How it works                                                                */
/* -------------------------------------------------------------------------- */

const STEPS: Array<{ icon: Icon; title: string; body: string }> = [
  { icon: Building2, title: "Request an invitation", body: "Tell us about your institution and who will administer it." },
  { icon: KeyRound, title: "Get approved", body: "Your administrator receives a secure single-use link to set up." },
  { icon: Tags, title: "Configure", body: "Turn on the modules you need, then add departments and payroll settings." },
  { icon: Users, title: "Invite your team", body: "Everyone signs in to a workspace shaped by their role." },
];

function GoLiveVisual() {
  const items: Array<[string, boolean]> = [["Organisation profile", true], ["Departments and positions", true], ["Payroll settings", true], ["Leave policies", false], ["Invite your team", false]];
  return (
    <div aria-hidden="true" className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(150deg,#0b192c,#0d2456_70%,#1d4ed8)] p-6 sm:p-10">
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.35),transparent)]" />
      <div className="relative rounded-2xl bg-surface p-5 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-ink-strong">Go-live checklist</p>
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-caption font-semibold text-success-ink">60%</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-muted"><div className="h-full w-3/5 rounded-full bg-[linear-gradient(90deg,#06b6d4,#2563eb)]" /></div>
        <ul className="mt-4 space-y-2.5">
          {items.map(([label, done]) => (
            <li key={label} className="flex items-center gap-2.5 text-sm">
              <span className={cx("flex h-5 w-5 items-center justify-center rounded-full", done ? "bg-primary text-white" : "border border-line-strong")}>{done && <CircleCheck className="h-3.5 w-3.5" />}</span>
              <span className={done ? "text-ink-muted line-through decoration-line-strong" : "font-medium text-ink-strong"}>{label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative -mb-2 ml-auto mt-4 w-4/5 rounded-2xl bg-surface/95 p-4 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
        <p className="flex items-center gap-2 text-caption font-semibold text-ink-strong"><ScrollText className="h-4 w-4 text-primary" />Invitation sent</p>
        <p className="mt-1 text-caption text-ink-muted">esi.boateng@institution.org · expires in 72 hours</p>
      </div>
    </div>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-24 bg-surface-muted/60 py-20">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2 lg:gap-16">
        <GoLiveVisual />
        <div>
          <Eyebrow>How it works</Eyebrow>
          <h2 id="how-title" className={sectionTitle}>
            From invitation to <Accent>first payroll.</Accent>
          </h2>
          <ol className="mt-10 space-y-1">
            {STEPS.map(({ icon: Glyph, title, body }, index) => (
              <li key={title} className="relative flex gap-4 pb-6 pl-1">
                {index < STEPS.length - 1 && <span aria-hidden="true" className="absolute left-[1.3rem] top-12 h-[calc(100%-3rem)] w-px bg-line-strong" />}
                <span className={cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", index === 0 ? "bg-cta-strong text-white" : "border border-line bg-surface text-primary")}>
                  <Glyph className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div className="pt-1">
                  <h3 className="text-base font-bold text-ink-strong">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Governance                                                                  */
/* -------------------------------------------------------------------------- */

const CONTROLS: Array<{ icon: Icon; title: string; body: string }> = [
  { icon: UserX, title: "No self-approval", body: "Payroll runs, journals and expense claims need someone other than their author." },
  { icon: Lock, title: "Role-scoped access", body: "Department heads see their department; salaries stay with payroll." },
  { icon: ScrollText, title: "Complete audit trail", body: "Every sensitive change, who made it and when." },
  { icon: Fingerprint, title: "Multi-factor sign-in", body: "Authenticator codes, session limits and an idle sign-out." },
  { icon: FileText, title: "Data Protection Act, 2012", body: "Subject requests, retention, a breach register and DPC registration." },
  { icon: DatabaseBackup, title: "Backups & export", body: "Scheduled backups and a full organisation export." },
];

function Governance() {
  return (
    <section id="governance" aria-labelledby="governance-title" className="scroll-mt-24 py-6">
      <div className="relative isolate overflow-hidden bg-[linear-gradient(165deg,#060d1a_0%,#0b192c_50%,#0d2456_100%)] px-5 py-20 text-white">
        <div aria-hidden="true" className="absolute left-1/2 top-0 -z-10 h-80 w-[60rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(34_211_238/0.18),transparent)]" />
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <Eyebrow onDark>Governance</Eyebrow>
            <h2 id="governance-title" className="mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.035em] sm:text-6xl">
              Nobody approves <Accent onDark>their own work.</Accent>
            </h2>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 top-1/2 -z-10 h-80 w-80 rounded-full bg-accent-aqua/25 blur-[100px]" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 bottom-10 -z-10 h-96 w-96 rounded-full bg-[#7c5cff]/25 blur-[110px]" />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONTROLS.map(({ icon: Glyph, title, body }) => (
              <li key={title} className="rounded-[22px] bg-white/[0.06] p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] ring-1 ring-inset ring-white/12 backdrop-blur-xl">
                <Glyph className="h-5 w-5 text-accent-aqua" aria-hidden="true" />
                <h3 className="mt-4 text-base font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/60">{body}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[20px] bg-white/[0.06] px-6 py-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] ring-1 ring-inset ring-white/12 backdrop-blur-xl sm:flex-row sm:items-center">
            <p className="flex items-center gap-3 text-sm font-semibold"><ShieldCheck className="h-5 w-5 text-accent-aqua" aria-hidden="true" />Starter, Growth and Enterprise plans, priced per employee. Every organisation is reviewed before it starts.</p>
            <Link href="/pricing" className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-brand-navy hover:bg-white/90">See plans<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <MoreLink href="/governance" onDark className="mt-8">How ErgonX keeps control</MoreLink>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* FAQ                                                                         */
/* -------------------------------------------------------------------------- */

const FAQS: Array<[string, string]> = [
  ["How much does ErgonX cost?", "ErgonX has three paid plans, Starter, Growth and Enterprise, priced per employee with monthly or yearly billing. There is no free plan. See the pricing page for details, or ask for a demo first."],
  ["Why do I need an invitation?", "Every new organisation is reviewed by an ErgonX administrator before it is set up. It keeps payroll and personal data out of the wrong hands."],
  ["How do my staff join?", "Your administrator or HR team invites them from ErgonX. Each person gets a secure single-use link to create their password."],
  ["Can we use only some modules?", "Yes. Turn on the modules you need, such as HR and leave, and add payroll or accounting later."],
  ["Does it handle Ghana payroll?", "Yes. SSNIT with the Tier 1 and Tier 2 split, resident PAYE, a Ghana chart of accounts, and pension, PAYE, bank and MoMo files from every finalised run."],
  ["Who can see salary information?", "Only roles you grant it to. Department heads are limited to their own department, and every sensitive change is in the audit trail."],
  ["What does Ask ErgonX do?", "It answers questions about your organisation's data in plain language. It is read-only and only sees what your role can see."],
  ["Does it work on phones?", "Yes. ErgonX works in any modern browser and can be installed as an app on phones and desktops."],
];

function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 mx-auto max-w-4xl px-5 py-20">
      <h2 id="faq-title" className={cx(sectionTitle, "text-center")}>
        Questions, <Accent>answered.</Accent>
      </h2>
      <div className="mt-12 border-t-[3px] border-primary">
        {FAQS.map(([question, answer], index) => (
          <details key={question} open={index === 0} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-1 py-6 text-lg font-bold tracking-tight text-ink-strong sm:px-4 sm:text-xl [&::-webkit-details-marker]:hidden">
              {question}
              <Plus className="h-5 w-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <p className="-mt-1 max-w-3xl px-1 pb-6 text-base leading-relaxed text-ink-muted sm:px-4">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <PublicPage>
          <Hero />
          <BuiltFor />
          <Roles />
          <Platform />
          <Payslip />
          <RequestFlow />
          <DayStory />
          <Ask />
          <HowItWorks />
          <Governance />
          <Faq />
    </PublicPage>
  );
}
