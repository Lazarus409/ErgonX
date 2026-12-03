"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { CalendarCheck, Check, Landmark, PackageCheck, Sparkles, UserPlus } from "lucide-react";

import Logo from "@/components/brand/Logo";
import { cx } from "@/lib/cx";
import { prefersReducedMotion, type Icon } from "./shared";

/*
 * The right half of the hero. The mark's cyan-to-blue moves as a slow colour
 * mesh behind frosted glass panes, one per module; a soft light follows the
 * pointer across the glass, and three small cards from a working day float
 * over it: payroll running to approval, a live activity feed and a question
 * put to Ask ErgonX. Names and figures are sample data. All motion stops for
 * visitors who ask for less of it.
 */

const STRIPS = [
  { label: "", at: "" },
  { label: "People & HR", at: "top-[22%]" },
  { label: "Leave & time", at: "top-[64%]" },
  { label: "Payroll", at: "top-[30%]" },
  { label: "Accounting", at: "top-[80%]" },
  { label: "Procurement", at: "top-[40%]" },
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const glass = "rounded-2xl bg-white/80 shadow-[0_24px_50px_-24px_rgb(15_23_42/0.6)] ring-1 ring-white/70 backdrop-blur-xl dark:bg-[#0f1b2e]/80 dark:ring-white/10";

/** Moves a card a few pixels against the pointer, so the glass feels deep. */
function parallax(depth: number): CSSProperties {
  return { transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth}px), 0)`, transition: "transform 300ms ease-out" };
}

export default function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node || event.pointerType !== "mouse" || prefersReducedMotion()) return;
    const box = node.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    node.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    node.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    node.style.setProperty("--px", (x * 2 - 1).toFixed(3));
    node.style.setProperty("--py", (y * 2 - 1).toFixed(3));
  };
  const onLeave = () => {
    ref.current?.style.setProperty("--px", "0");
    ref.current?.style.setProperty("--py", "0");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="group relative isolate min-h-[24rem] overflow-hidden bg-[linear-gradient(160deg,#cdeefe_0%,#bcd3ff_55%,#c9c2ff_100%)] sm:min-h-[30rem] lg:min-h-0 dark:bg-[#081222]"
    >
      <div aria-hidden="true">
        {/* Colour mesh: three soft lights drifting on their own clocks. */}
        <div className="absolute left-[12%] top-[10%] h-[24rem] w-[24rem] rounded-full bg-[#22d3ee] blur-[70px] motion-safe:animate-[hero-drift-a_19s_ease-in-out_infinite]" />
        <div className="absolute left-[38%] top-[30%] h-[30rem] w-[30rem] rounded-full bg-[#2563eb] blur-[80px] motion-safe:animate-[hero-drift-b_23s_ease-in-out_infinite]" />
        <div className="absolute left-[64%] top-[4%] h-[18rem] w-[18rem] rounded-full bg-[#7c5cff] opacity-80 blur-[70px] motion-safe:animate-[hero-drift-c_17s_ease-in-out_infinite]" />
        <div className="absolute left-[4%] top-[58%] h-[16rem] w-[16rem] rounded-full bg-[#5eead4] opacity-80 blur-[60px] motion-safe:animate-[hero-drift-b_21s_ease-in-out_infinite_reverse]" />

        {/* Fine rings, turning very slowly. */}
        <svg viewBox="-400 -400 800 800" className="absolute left-[58%] top-1/2 h-[52rem] w-[52rem] -translate-x-1/2 -translate-y-1/2 text-white/30 [mask-image:radial-gradient(closest-side,transparent_30%,black_50%,transparent_92%)] motion-safe:animate-[hero-spin_140s_linear_infinite]">
          {Array.from({ length: 22 }, (_, index) => (
            <circle key={index} r={60 + index * 15} fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray={index % 3 === 0 ? "2 6" : undefined} />
          ))}
        </svg>

        {/* Frosted panes, each with its own sheen. */}
        <div className="absolute inset-0 flex">
          {STRIPS.map(({ label, at }) => (
            <div key={label || "edge"} className="relative flex-1 border-l border-white/40 bg-[linear-gradient(90deg,rgb(255_255_255/0.16),rgb(255_255_255/0)_45%,rgb(255_255_255/0.06))] backdrop-blur-[22px] dark:border-white/10">
              {label && <span className={cx("absolute left-2.5 hidden max-w-[6rem] text-[0.6875rem] font-medium leading-tight text-white/90 sm:block", at)}>{label}</span>}
            </div>
          ))}
        </div>

        {/* Light that follows the pointer across the glass. */}
        <div className="absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(260px_circle_at_var(--mx,50%)_var(--my,50%),rgb(255_255_255/0.75),transparent_70%)]" />
        {/* Film grain keeps the gradients from banding and looking flat. */}
        <div className="absolute inset-0 opacity-[0.22] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />

        {/* The white half of the card flows into the glass on a curve instead of a straight seam. */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-y-0 -left-px hidden h-full w-32 text-white drop-shadow-[12px_0_24px_rgb(37_99_235/0.18)] lg:block xl:w-40 dark:text-[#0e1a2e]">
          <path d="M0 0 H34 C 34 22, 96 30, 96 52 C 96 74, 22 80, 22 100 H0 Z" fill="currentColor" />
        </svg>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 -top-px h-14 w-full text-white drop-shadow-[0_12px_24px_rgb(37_99_235/0.18)] sm:h-20 lg:hidden dark:text-[#0e1a2e]">
          <path d="M0 0 H100 V24 C 76 24, 70 96, 46 96 C 24 96, 18 40, 0 40 Z" fill="currentColor" />
        </svg>

        <div className="absolute left-[56%] top-[30%] -translate-x-1/2 -translate-y-1/2 sm:top-1/2" style={parallax(-6)}>
          <Logo variant="mono-white" height={48} className="drop-shadow-[0_6px_30px_rgb(15_23_42/0.4)]" />
        </div>
      </div>

      <div aria-hidden="true">
        <div className="absolute bottom-[12%] left-5 sm:left-8 lg:bottom-[15%]" style={parallax(10)}>
          <PayrollCard />
        </div>
        <div className="absolute right-5 top-6 hidden sm:right-8 sm:top-8 sm:block" style={parallax(14)}>
          <ActivityCard />
        </div>
        <div className="absolute bottom-[14%] right-8 hidden md:block lg:bottom-[22%] lg:right-6 xl:bottom-[16%] xl:right-8" style={parallax(18)}>
          <AskCard />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Payroll: counts up to the total, then turns Approved, and runs again.      */
/* -------------------------------------------------------------------------- */

const PAYROLL_TOTAL = 412_880;
const money = (value: number) => `GH₵ ${value.toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function PayrollCard() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    if (prefersReducedMotion()) {
      timer = setTimeout(() => setProgress(1), 0);
      return () => clearTimeout(timer);
    }
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 2400);
        setProgress(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(tick);
        else timer = setTimeout(() => { setProgress(0); timer = setTimeout(run, 700); }, 5200);
      };
      frame = requestAnimationFrame(tick);
    };
    timer = setTimeout(run, 900);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, []);

  const done = progress >= 1;
  return (
    <div className={cx(glass, "w-[16rem] p-4 motion-safe:animate-[hero-float_7s_ease-in-out_infinite]")}>
      <div className="flex items-center justify-between text-caption font-semibold text-ink-muted">
        <span>November payroll</span>
        <span className={cx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 transition-colors", done ? "bg-success-soft text-success-ink" : "bg-info-soft text-info-ink")}>
          {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <span className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse" />}
          {done ? "Approved" : "Running"}
        </span>
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums tracking-tight text-ink-strong">{money(Math.round(PAYROLL_TOTAL * progress))}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-sunken">
        <div className="h-full rounded-full bg-[linear-gradient(90deg,#22d3ee,#2563eb)]" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="flex -space-x-1.5">
          {["#22d3ee", "#2563eb", "#7c5cff", "#14b8a6"].map((tone, index) => (
            <span key={tone} className="flex h-6 w-6 items-center justify-center rounded-full text-[0.5625rem] font-bold text-white ring-2 ring-white dark:ring-[#0f1b2e]" style={{ background: tone }}>
              {["AO", "KM", "EB", "YA"][index]}
            </span>
          ))}
        </span>
        <span className="text-caption text-ink-subtle">148 people paid</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Activity: what happened today, one event at a time.                        */
/* -------------------------------------------------------------------------- */

const EVENTS: Array<{ icon: Icon; title: string; detail: string; tone: string }> = [
  { icon: CalendarCheck, title: "Leave approved", detail: "Ama Owusu · 3 days", tone: "bg-success-soft text-success-ink" },
  { icon: PackageCheck, title: "Goods received", detail: "PO-0142 · Stationery", tone: "bg-info-soft text-info-ink" },
  { icon: Landmark, title: "SSNIT and PAYE", detail: "Filed on time", tone: "bg-primary-soft text-primary" },
  { icon: UserPlus, title: "New hire", detail: "Kwame Mensah · Finance", tone: "bg-warning-soft text-warning-ink" },
];

function ActivityCard() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = setInterval(() => setIndex((value) => (value + 1) % EVENTS.length), 3000);
    return () => clearInterval(id);
  }, []);

  const { icon: Glyph, title, detail, tone } = EVENTS[index];
  return (
    <div className={cx(glass, "w-[15rem] px-4 py-3 motion-safe:animate-[hero-float_8s_ease-in-out_1.2s_infinite]")}>
      <div className="flex items-center justify-between text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
        <span className="inline-flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          Today
        </span>
        <span className="flex gap-1">
          {EVENTS.map((event, dot) => (
            <span key={event.title} className={cx("h-1 rounded-full transition-all duration-500", dot === index ? "w-4 bg-primary" : "w-1 bg-line-strong")} />
          ))}
        </span>
      </div>
      <div key={index} className="mt-2.5 flex items-center gap-3 animate-slide-up">
        <span className={cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", tone)}><Glyph className="h-[1.125rem] w-[1.125rem]" /></span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-ink-strong">{title}</span>
          <span className="block truncate text-caption text-ink-subtle">{detail}</span>
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Ask ErgonX: a question typed out, then its answer.                         */
/* -------------------------------------------------------------------------- */

const QUESTIONS: Array<[string, string]> = [
  ["Who is on leave this Friday?", "4 people, 2 of them in Finance"],
  ["What did overtime cost in October?", "GH₵ 18,240 across 31 people"],
  ["Which bills are due this week?", "6 bills, GH₵ 52,300 in total"],
];

function AskCard() {
  const [turn, setTurn] = useState(0);
  const [typed, setTyped] = useState(0);

  const [question, answer] = QUESTIONS[turn];

  useEffect(() => {
    if (prefersReducedMotion()) {
      const id = setTimeout(() => setTyped(question.length), 0);
      return () => clearTimeout(id);
    }
    if (typed < question.length) {
      const id = setTimeout(() => setTyped((value) => value + 1), typed === 0 ? 900 : 42);
      return () => clearTimeout(id);
    }
    const id = setTimeout(() => { setTyped(0); setTurn((value) => (value + 1) % QUESTIONS.length); }, 3400);
    return () => clearTimeout(id);
  }, [typed, question.length]);

  const finished = typed >= question.length;
  return (
    <div className={cx(glass, "w-[16.5rem] p-3.5 motion-safe:animate-[hero-float_9s_ease-in-out_0.6s_infinite]")}>
      <div className="flex items-center gap-2 text-caption font-semibold text-primary-ink">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#22d3ee,#2563eb)] text-white"><Sparkles className="h-3.5 w-3.5" /></span>
        Ask ErgonX
      </div>
      <p className="mt-2.5 min-h-[1.25rem] rounded-lg bg-surface-sunken/80 px-2.5 py-1.5 text-support text-ink-strong">
        {question.slice(0, typed)}
        {!finished && <span className="ml-px inline-block h-3.5 w-px translate-y-0.5 bg-ink-strong motion-safe:animate-[hero-caret_1s_steps(1)_infinite]" />}
      </p>
      <p className={cx("mt-2 text-support font-semibold text-ink-strong transition-all duration-500", finished ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0")}>
        {answer}
      </p>
    </div>
  );
}
