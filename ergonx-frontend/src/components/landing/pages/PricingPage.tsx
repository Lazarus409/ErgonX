"use client";

import { useState } from "react";
import Link from "next/link";

import { cx } from "@/lib/cx";
import {
  MODULE_LABELS,
  PLANS,
  YEARLY_DISCOUNT_PERCENT,
  effectivePrice,
  formatPrice,
  planByCode,
  type BillingCycle,
  type PlanInfo,
} from "@/lib/plans";
import { DemoRequestButton } from "../DemoRequest";
import { PublicPage } from "../PublicChrome";
import { Accent, Eyebrow, sectionTitle } from "../shared";

/*
 * /pricing: three paid tiers. An airy sky gradient with soft clouds and
 * drifting confetti sits behind the cards; the middle tier is raised. Each
 * card ends in a wave in its own colour. Prices come from lib/plans.ts.
 */

const TIER_STYLE: Record<PlanInfo["code"], { wave: [string, string, string]; badge?: string; dot: string }> = {
  STARTER: { wave: ["#bae6fd", "#7dd3fc", "#38bdf8"], dot: "bg-[#38bdf8]" },
  GROWTH: { wave: ["#c7d2fe", "#a5b4fc", "#6366f1"], badge: "Most popular", dot: "bg-[#6366f1]" },
  ENTERPRISE: { wave: ["#a7f3d0", "#5eead4", "#14b8a6"], badge: "Everything included", dot: "bg-[#14b8a6]" },
};

const INCLUDED: Array<[string, string]> = [
  ["Access by role", "Each person sees only what their role and department allow."],
  ["Complete audit trail", "Every change records who made it, when, and what it was before."],
  ["Multi-factor sign-in", "Authenticator app codes, idle sign-out and emergency sign-out."],
  ["Approvals inbox", "Every request waiting on someone, from every module, in one place."],
  ["Employee self-service", "Payslips, leave, attendance and documents for every employee."],
  ["Your data, exportable", "Export your organisation's data whenever you need it."],
];

const FAQ: Array<[string, string]> = [
  ["Is there a free plan?", "No. Every organisation is on a paid plan. Ask for a demo first and we will walk you through it with your own questions."],
  ["What counts as an employee?", "Everyone on your employee list who has not been terminated. Former staff keep their records but do not use a seat."],
  ["Can we move between plans?", "Yes. Moving up unlocks the new modules straight away. Moving down switches off modules the smaller plan does not include; their records are kept and come back when you move up again."],
  ["What happens when we reach our employee limit?", "Adding another employee is refused with a prompt to upgrade. Nothing already in ErgonX is affected."],
];

const CONFETTI = [
  { className: "left-[6%] top-[18%] h-3 w-3 rotate-12 rounded-[3px] bg-[#f472b6]/70", delay: "0s" },
  { className: "left-[14%] top-[44%] h-2.5 w-2.5 rounded-full bg-[#a78bfa]/70", delay: "1.2s" },
  { className: "left-[24%] top-[10%] h-0 w-0 border-x-[7px] border-b-[12px] border-x-transparent border-b-indigo-400/70", delay: "0.6s" },
  { className: "right-[22%] top-[12%] h-3 w-3 -rotate-12 rounded-[3px] bg-[#2dd4bf]/70", delay: "1.8s" },
  { className: "right-[9%] top-[30%] h-2.5 w-2.5 rounded-full bg-[#22d3ee]/70", delay: "0.3s" },
  { className: "right-[4%] top-[8%] h-0 w-0 border-x-[7px] border-b-[12px] border-x-transparent border-b-teal-500/70", delay: "2.4s" },
  { className: "left-[40%] top-[6%] h-2 w-2 rotate-45 rounded-[2px] bg-[#38bdf8]/70", delay: "1.5s" },
  { className: "right-[36%] top-[22%] h-2 w-2 rounded-full bg-[#f472b6]/60", delay: "0.9s" },
];

export default function PricingPage() {
  const [cycle, setCycle] = useState<BillingCycle>("yearly");
  return (
    <PublicPage>
      <section aria-labelledby="pricing-title" className="relative isolate overflow-hidden px-4 pb-24 pt-16 sm:px-6 sm:pt-20">
        <Sky />
        <div className="mx-auto max-w-6xl text-center">
          <div className="flex justify-center"><Eyebrow>Pricing</Eyebrow></div>
          <h1 id="pricing-title" className="mx-auto mt-5 max-w-3xl text-[2.4rem] font-bold leading-[1.05] tracking-[-0.04em] text-ink-strong sm:text-6xl motion-safe:animate-[hero-rise_800ms_cubic-bezier(0.2,0.8,0.2,1)_both]">
            Choose the plan that <Accent>works</Accent> for your organisation.
          </h1>
          <CycleToggle cycle={cycle} onChange={setCycle} />
        </div>

        <div className="mx-auto mt-14 grid max-w-6xl items-start gap-6 lg:grid-cols-3 lg:gap-5">
          {PLANS.map((plan, index) => <PlanCard key={plan.code} plan={plan} cycle={cycle} index={index} />)}
        </div>

        <div className="mx-auto mt-12 flex max-w-md flex-col items-center gap-1 rounded-2xl bg-white px-6 py-4 text-center text-sm shadow-[0_18px_40px_-24px_rgb(15_23_42/0.35)] ring-1 ring-line dark:bg-surface dark:ring-line">
          <span className="font-semibold text-ink-strong">Not sure which plan fits?</span>
          <DemoRequestButton className="inline-flex items-center gap-1.5 font-bold text-primary-ink hover:underline">
            Book a demo and we will help you choose
          </DemoRequestButton>
        </div>
      </section>

      <Comparison />

      <section aria-labelledby="included-title" className="bg-canvas px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <Eyebrow>On every plan</Eyebrow>
          <h2 id="included-title" className={sectionTitle}>Control comes <Accent>as standard.</Accent></h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED.map(([title, body]) => (
              <li key={title} className="rounded-2xl bg-white p-6 ring-1 ring-line dark:bg-surface dark:ring-line">
                <h3 className="font-bold text-ink-strong">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="pricing-faq" className="bg-white px-4 py-20 sm:px-6 dark:bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <Eyebrow>Questions</Eyebrow>
            <h2 id="pricing-faq" className={sectionTitle}>Plans, <Accent>plainly.</Accent></h2>
          </div>
          <dl className="divide-y divide-line dark:divide-line">
            {FAQ.map(([question, answer]) => (
              <div key={question} className="py-5 first:pt-0">
                <dt className="font-bold text-ink-strong">{question}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink-muted">{answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </PublicPage>
  );
}

/** Sky gradient, two cloud banks, a faint grid and drifting confetti. */
function Sky() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#c9dcff_0%,#e3edff_38%,#f4f7ff_72%,var(--canvas)_100%)] dark:bg-[linear-gradient(180deg,#0d2456_0%,#0b192c_55%,var(--canvas)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgb(37_99_235/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(37_99_235/0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(60%_50%_at_50%_35%,black,transparent)]" />
      <Cloud className="-left-24 bottom-24 h-64 w-[26rem] sm:-left-16" />
      <Cloud className="-right-28 top-[38%] h-72 w-[28rem] sm:-right-20" flip />
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className={cx("absolute hidden motion-safe:animate-[hero-float_6s_ease-in-out_infinite] sm:block", piece.className)}
          style={{ animationDelay: piece.delay }}
        />
      ))}
    </div>
  );
}

/** A soft cloud bank: overlapping blurred puffs, white on top, violet underneath. */
function Cloud({ className, flip }: { className: string; flip?: boolean }) {
  return (
    <div className={cx("absolute motion-safe:animate-[hero-drift-b_26s_ease-in-out_infinite]", className, flip && "-scale-x-100")}>
      <div className="absolute bottom-0 left-[8%] h-[62%] w-[70%] rounded-full bg-[#8b7cf6]/35 blur-2xl dark:bg-[#7c5cff]/25" />
      <div className="absolute bottom-[18%] left-0 h-[55%] w-[48%] rounded-full bg-white/90 blur-xl dark:bg-white/10" />
      <div className="absolute bottom-[26%] left-[26%] h-[74%] w-[46%] rounded-full bg-white blur-xl dark:bg-white/10" />
      <div className="absolute bottom-[14%] right-0 h-[50%] w-[44%] rounded-full bg-[#fde7f3]/90 blur-xl dark:bg-white/5" />
    </div>
  );
}

function CycleToggle({ cycle, onChange }: { cycle: BillingCycle; onChange: (cycle: BillingCycle) => void }) {
  return (
    <div className="mt-9 flex flex-col items-center gap-3">
      <div role="radiogroup" aria-label="Billing cycle" className="inline-flex rounded-full bg-white/80 p-1.5 shadow-[0_10px_30px_-18px_rgb(15_23_42/0.45)] ring-1 ring-line backdrop-blur dark:bg-surface dark:ring-line">
        {(["monthly", "yearly"] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={cycle === option}
            onClick={() => onChange(option)}
            className={cx(
              "h-10 rounded-full px-6 text-sm font-semibold transition-colors",
              cycle === option ? "bg-brand-navy text-white shadow-sm dark:bg-primary" : "text-ink-muted hover:text-ink-strong",
            )}
          >
            {option === "monthly" ? "Pay monthly" : "Pay yearly"}
          </button>
        ))}
      </div>
      <span className={cx("rounded-full px-3 py-1 text-caption font-bold transition-colors", cycle === "yearly" ? "bg-[#d1fae5] text-[#065f46] dark:bg-[#10b981]/15 dark:text-[#6ee7b7]" : "bg-white/70 text-ink-muted dark:bg-surface")}>
        Save {YEARLY_DISCOUNT_PERCENT}% with yearly billing
      </span>
    </div>
  );
}

function PlanCard({ plan, cycle, index }: { plan: PlanInfo; cycle: BillingCycle; index: number }) {
  const style = TIER_STYLE[plan.code];
  const price = effectivePrice(plan, cycle);
  const base = plan.builds_on ? planByCode(plan.builds_on) : undefined;
  return (
    <article
      aria-labelledby={`plan-${plan.code}`}
      className={cx(
        "relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white text-left ring-1 motion-safe:animate-[slide-up_700ms_cubic-bezier(0.2,0.8,0.2,1)_both] dark:bg-surface",
        plan.popular
          ? "z-10 shadow-[0_40px_80px_-30px_rgb(67_56_202/0.55)] ring-2 ring-[#818cf8]/70 lg:-mt-6"
          : "shadow-[0_28px_60px_-34px_rgb(15_23_42/0.45)] ring-line dark:ring-line",
      )}
      style={{ animationDelay: `${index * 110}ms` }}
    >
      <div className="p-7 pb-0">
        <div className="flex items-start justify-between gap-3">
          <h2 id={`plan-${plan.code}`} className="text-2xl font-bold tracking-[-0.02em] text-ink-strong">{plan.name}</h2>
          {style.badge && (
            <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-[0.7rem] font-bold", plan.popular ? "bg-[linear-gradient(95deg,#ec4899,#8b5cf6)] text-white" : "bg-[#f0fdfa] text-[#115e59] dark:bg-[#14b8a6]/15 dark:text-[#5eead4]")}>
              {style.badge}
            </span>
          )}
        </div>
        <p className="mt-2 min-h-[2.75rem] text-sm leading-relaxed text-ink-muted">{plan.tagline}</p>

        <div className="mt-6 border-t border-line-soft pt-6 dark:border-line">
          {price === null ? (
            <>
              <p className="text-4xl font-bold tracking-[-0.03em] text-ink-strong">Custom</p>
              <p className="mt-1 text-sm text-ink-muted">Priced for your organisation</p>
            </>
          ) : (
            <>
              <p className="flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tracking-[-0.03em] text-ink-strong tabular-nums">{formatPrice(price)}</span>
                <span className="text-sm text-ink-muted">/ employee / month</span>
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {cycle === "yearly" ? `Billed yearly · ${formatPrice(Math.round(price * 12))} per employee` : "Billed monthly"}
              </p>
            </>
          )}
        </div>

        {plan.code === "ENTERPRISE" ? (
          <DemoRequestButton className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-navy text-[0.9375rem] font-bold text-white transition hover:-translate-y-0.5 hover:brightness-125 dark:bg-white dark:text-brand-navy">
            Talk to us
          </DemoRequestButton>
        ) : (
          <Link
            href="/get-started"
            className={cx(
              "mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-[0.9375rem] font-bold transition hover:-translate-y-0.5",
              plan.popular
                ? "bg-[linear-gradient(95deg,#1e1b4b,#4f46e5_55%,#818cf8)] text-white shadow-[0_16px_34px_-16px_rgb(79_70_229/0.8)] hover:brightness-110"
                : "bg-white text-ink-strong ring-1 ring-inset ring-line-strong hover:bg-surface-muted dark:bg-transparent dark:ring-line-strong dark:hover:bg-white/5",
            )}
          >
            Get started
          </Link>
        )}

        <p className="mt-7 text-sm font-bold text-ink-strong">{base ? "New modules" : "Modules"}</p>
        <ul className="mt-3 space-y-2.5">
          {plan.adds.map((code) => (
            <li key={code} className="text-sm text-ink">
              {MODULE_LABELS[code]}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm font-bold text-ink-strong">{base ? `Everything in ${base.name}, plus` : "Includes"}</p>
        <ul className="mt-3 space-y-2.5 pb-28">
          {plan.extras.map((item) => (
            <li key={item} className="text-sm text-ink">
              {item}
            </li>
          ))}
        </ul>
      </div>
      <Wave colors={style.wave} />
    </article>
  );
}

/** Three layered waves along the bottom of a card, in the tier's colour. */
function Wave({ colors }: { colors: [string, string, string] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 110" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full">
      <path d="M0 48 C 80 18, 150 70, 230 44 S 350 18, 400 40 V110 H0Z" fill={colors[0]} opacity="0.55" />
      <path d="M0 70 C 90 40, 170 92, 250 64 S 360 46, 400 66 V110 H0Z" fill={colors[1]} opacity="0.6" />
      <path d="M0 90 C 100 70, 190 108, 280 86 S 370 76, 400 88 V110 H0Z" fill={colors[2]} opacity="0.55" />
    </svg>
  );
}

function Comparison() {
  const modules = Object.keys(MODULE_LABELS);
  return (
    <section aria-labelledby="compare-title" className="bg-white px-4 py-20 sm:px-6 dark:bg-surface">
      <div className="mx-auto max-w-6xl">
        <Eyebrow>Compare</Eyebrow>
        <h2 id="compare-title" className={sectionTitle}>What each plan <Accent>unlocks.</Accent></h2>
        <div className="mt-10 overflow-x-auto rounded-2xl ring-1 ring-line dark:ring-line">
          <table className="w-full min-w-[36rem] border-collapse text-sm">
            <thead>
              <tr className="bg-surface-muted dark:bg-white/5">
                <th scope="col" className="px-5 py-4 text-left font-semibold text-ink-muted">Module</th>
                {PLANS.map((plan) => (
                  <th key={plan.code} scope="col" className="px-5 py-4 text-center font-bold text-ink-strong">
                    <span className="inline-flex items-center gap-2"><span className={cx("h-2 w-2 rounded-full", TIER_STYLE[plan.code].dot)} aria-hidden="true" />{plan.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft dark:divide-line">
              {modules.map((code) => (
                <tr key={code}>
                  <th scope="row" className="px-5 py-3.5 text-left font-medium text-ink">{MODULE_LABELS[code]}</th>
                  {PLANS.map((plan) => (
                    <td key={plan.code} className="px-5 py-3.5 text-center">
                      {plan.modules.includes(code)
                        ? <span className="font-semibold text-[#059669] dark:text-[#34d399]">Included</span>
                        : <span className="text-ink-subtle"><span aria-hidden="true">—</span><span className="sr-only">Not included</span></span>}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="bg-surface-muted/60 dark:bg-white/5">
                <th scope="row" className="px-5 py-3.5 text-left font-medium text-ink">Employees</th>
                {PLANS.map((plan) => (
                  <td key={plan.code} className="px-5 py-3.5 text-center font-semibold text-ink-strong tabular-nums">
                    {plan.maxEmployees === null ? "Unlimited" : `Up to ${plan.maxEmployees}`}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
