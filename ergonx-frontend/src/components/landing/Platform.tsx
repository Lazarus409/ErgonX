"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import type { DemoInterest } from "@/lib/api/auth";
import { cx } from "@/lib/cx";
import { DemoRequestButton } from "./DemoRequest";
import { MoreLink } from "./PublicChrome";

/*
 * "One platform": one large card per area, sliding sideways on its own. Tabs
 * above the cards name each area and fill up as its turn runs out; hovering
 * or focusing the cards pauses them, and there is a pause button as well.
 * Visitors who ask for less motion get no autoplay. Each card shows a real
 * ErgonX screen from the demo organisation and opens the demo form with that
 * area already ticked.
 */

type Area = { id: string; title: string; tags: string[]; body: string; interests: DemoInterest[]; image: string; alt: string };

const AREAS: Area[] = [
  {
    id: "people", title: "People & HR", tags: ["Employee records", "Org chart", "Onboarding checklists"], interests: ["PEOPLE"],
    body: "Every person's record, role, documents and history in one place, with onboarding and exit checklists that keep themselves current.",
    image: "/landing/modules/people.jpg", alt: "The Employees list in ErgonX, with Kwame Mensah's record open",
  },
  {
    id: "leave", title: "Leave & attendance", tags: ["Leave balances", "Clock-ins & shifts", "Overtime"], interests: ["LEAVE_ATTENDANCE"],
    body: "Staff see their balance before they ask. Requests reach the right approver, and clock-ins, shifts and overtime feed straight into payroll.",
    image: "/landing/modules/leave.jpg", alt: "An employee's leave page: 15 days available, three requests and the leave calendar",
  },
  {
    id: "payroll", title: "Payroll", tags: ["SSNIT & PAYE", "Bank & MoMo files", "Payslips"], interests: ["PAYROLL"],
    body: "Ghana payroll with SSNIT tiers and resident PAYE. Someone other than the preparer approves the run, then it posts to the ledger and produces the payment and statutory files.",
    image: "/landing/modules/payroll.jpg", alt: "An employee's payslips, with a preview showing pension, PAYE and net pay",
  },
  {
    id: "hiring", title: "Hiring & performance", tags: ["Careers page", "Interviews & offers", "Reviews & training"], interests: ["RECRUITMENT", "PERFORMANCE"],
    body: "Publish roles, move candidates through your own stages, run review cycles and keep certificates from lapsing.",
    image: "/landing/modules/hiring.jpg", alt: "The recruitment pipeline with applications at each stage and stage conversion",
  },
  {
    id: "money", title: "Accounting & procurement", tags: ["General ledger", "Purchase orders", "Budgets & expenses"], interests: ["ACCOUNTING", "PROCUREMENT"],
    body: "A ready-made chart of accounts, bank reconciliation, purchase orders checked against the budget, and expense claims that post themselves.",
    image: "/landing/modules/money.jpg", alt: "Budgets for 2026, with operating expenses and travel flagged as over budget",
  },
];

/** How long each card stays before the next slides in. */
const TURN_MS = 6500;

const motionQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(motionQuery);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(motionQuery).matches,
    () => true,
  );
}

export default function Platform() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [held, setHeld] = useState(false);
  const swipe = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  const count = AREAS.length;
  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);
  const autoplay = !reducedMotion && !stopped;
  const running = autoplay && !held;

  // Keep the active tab in view on narrow screens, without moving the page.
  useEffect(() => {
    const row = strip.current;
    const tab = row?.children[index] as HTMLElement | undefined;
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  const onPointerDown = (event: PointerEvent) => { swipe.current = event.clientX; };
  const onPointerUp = (event: PointerEvent) => {
    if (swipe.current === null) return;
    const moved = event.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(moved) > 50) go(index + (moved < 0 ? 1 : -1));
  };

  return (
    <section id="modules" aria-labelledby="platform-title" className="scroll-mt-24">
      <h2 id="platform-title" className="sr-only">Everything works together</h2>

      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="ErgonX areas"
        className="mx-auto mt-12 max-w-6xl px-5"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocusCapture={() => setHeld(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false); }}
      >
        {/* Tabs that fill as each turn runs, with arrows and pause. */}
        <div className="flex items-center gap-3">
          <div ref={strip} role="tablist" aria-label="Choose an area" className="relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto rounded-full bg-surface-sunken/70 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {AREAS.map((area, position) => {
              const active = position === index;
              return (
                <button
                  key={area.id}
                  type="button"
                  role="tab"
                  id={`area-tab-${area.id}`}
                  aria-selected={active}
                  aria-controls={`area-slide-${area.id}`}
                  onClick={() => go(position)}
                  className={cx(
                    "relative shrink-0 overflow-hidden whitespace-nowrap rounded-full px-4 py-2 text-support font-semibold transition-colors sm:flex-1",
                    active ? "bg-surface text-ink-strong shadow-sm" : "text-ink-muted hover:text-ink-strong",
                  )}
                >
                  {area.title}
                  {active && autoplay && (
                    <span
                      key={`${index}-progress`}
                      aria-hidden="true"
                      onAnimationEnd={() => go(index + 1)}
                      className="absolute inset-x-3 bottom-1 h-0.5 origin-left rounded-full bg-[linear-gradient(90deg,#22d3ee,#2563eb)] animate-[slide-progress_linear_both]"
                      style={{ animationDuration: `${TURN_MS}ms`, animationPlayState: running ? "running" : "paused" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
          <div className="hidden shrink-0 items-center gap-1.5 sm:flex">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous area" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-strong transition-colors hover:bg-surface-hover">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next area" className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-strong transition-colors hover:bg-surface-hover">
              <ChevronRight className="h-4 w-4" />
            </button>
            {!reducedMotion && (
              <button type="button" onClick={() => setStopped((value) => !value)} aria-label={stopped ? "Play the slides" : "Pause the slides"} className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-ink-strong transition-colors hover:bg-surface-hover">
                {stopped ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[28px]" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => { swipe.current = null; }}>
          <ul className="flex touch-pan-y transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]" style={{ transform: `translateX(-${index * 100}%)` }}>
            {AREAS.map((area, position) => {
              const active = position === index;
              return (
                <li
                  key={area.id}
                  id={`area-slide-${area.id}`}
                  role="tabpanel"
                  aria-labelledby={`area-tab-${area.id}`}
                  aria-roledescription="slide"
                  aria-hidden={!active}
                  inert={!active}
                  className="w-full shrink-0"
                >
                  <article
                    aria-labelledby={`area-${area.id}`}
                    className={cx(
                      "grid h-full overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_30px_70px_-40px_rgb(15_23_42/0.45)] transition-[opacity,transform] duration-700 lg:h-[30rem] lg:grid-cols-2 dark:bg-[#0e1a2e]",
                      active ? "opacity-100" : "scale-[0.97] opacity-40",
                    )}
                  >
                    <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                      <p className="text-caption font-semibold tabular-nums text-ink-subtle">{String(position + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</p>
                      <h3 id={`area-${area.id}`} className="mt-3 text-3xl font-bold tracking-[-0.03em] text-ink-strong sm:text-[2.5rem] sm:leading-[1.1]">{area.title}</h3>
                      <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${area.title} includes`}>
                        {area.tags.map((tag) => (
                          <li key={tag} className="rounded-full border border-primary/25 bg-primary-soft/60 px-3 py-1 text-caption font-semibold text-primary-ink">{tag}</li>
                        ))}
                      </ul>
                      <p className="mt-5 max-w-md text-base leading-relaxed text-ink-muted">{area.body}</p>
                      <div className="mt-8">
                        <DemoRequestButton interests={area.interests} className="inline-flex h-11 items-center gap-2 rounded-full bg-cta-strong px-6 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
                          Request demo<ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </DemoRequestButton>
                      </div>
                    </div>
                    <div className="relative min-h-[16rem] overflow-hidden bg-[linear-gradient(150deg,#0b192c,#0d2456_55%,#1d4ed8)] sm:min-h-[22rem] lg:min-h-0">
                      <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgb(34_211_238/0.35),transparent)]" />
                      <div
                        className={cx(
                          "absolute left-8 top-10 w-[150%] overflow-hidden rounded-tl-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/10 transition-transform delay-150 duration-1000 ease-out sm:left-10 sm:top-12 lg:w-[160%]",
                          active ? "translate-x-0" : "translate-x-16",
                        )}
                      >
                        <Image src={area.image} alt={area.alt} width={2296} height={1436} sizes="(min-width: 1024px) 56rem, 150vw" draggable={false} className="h-auto w-full select-none" />
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Dots for small screens, where the arrows are hidden. */}
        <div className="mt-5 flex items-center justify-center gap-2 sm:hidden">
          {AREAS.map((area, position) => (
            <button
              key={area.id}
              type="button"
              onClick={() => go(position)}
              aria-label={`Show ${area.title}`}
              className={cx("h-2 rounded-full transition-all", position === index ? "w-6 bg-primary" : "w-2 bg-line-strong")}
            />
          ))}
        </div>

        <div className="mt-8 text-center">
          <MoreLink href="/modules">Explore every module in detail</MoreLink>
        </div>
      </div>
    </section>
  );
}
