"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Lock, Sparkles } from "lucide-react";

import { cx } from "@/lib/cx";
import { prefersReducedMotion } from "./shared";

/*
 * Hero command bar that demonstrates Ask ErgonX: it types a question, thinks
 * briefly, reveals the answer, then moves on. Hovering or focusing it pauses
 * the loop; the chips jump straight to a question. With reduced motion the
 * bar shows a complete answer and only changes when a chip is chosen.
 */

type Exchange = { question: string; chip: string; answer: ReactNode };

const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-ink-strong">{children}</strong>;

const EXCHANGES: Exchange[] = [
  { chip: "Leave", question: "Who is on leave next week?", answer: <><B>9 people</B> across 4 departments. Finance is the busiest, with 3 away on Wednesday.</> },
  { chip: "Payroll", question: "What did October payroll cost?", answer: <><B>GH₵ 1.42M</B> for 248 people, <B>3.1% more</B> than September, mostly from 6 new hires.</> },
  { chip: "Training", question: "Whose certificates expire this month?", answer: <><B>5 people</B>, 4 of them tanker drivers at Tema depot. The earliest expires on the 28th.</> },
  { chip: "Procurement", question: "Which purchase orders are still open?", answer: <><B>3 orders</B> worth <B>GH₵ 46,800</B>. PO-0045 is waiting for goods at the main store.</> },
];

type Phase = "typing" | "thinking" | "answer";

export default function AskBar({ onDark = false }: { onDark?: boolean }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [chars, setChars] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (!prefersReducedMotion()) return;
    // Show a complete answer straight away; chips still switch the question.
    const id = window.setTimeout(() => { setStill(true); setPhase("answer"); setChars(EXCHANGES[0].question.length); }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const current = EXCHANGES[index];

  useEffect(() => {
    if (paused || still) return;
    let id: number;
    if (phase === "typing") {
      id = chars < current.question.length
        ? window.setTimeout(() => setChars((c) => c + 1), 38 + Math.random() * 40)
        : window.setTimeout(() => setPhase("thinking"), 350);
    } else if (phase === "thinking") {
      id = window.setTimeout(() => setPhase("answer"), 900);
    } else {
      id = window.setTimeout(() => { setIndex((i) => (i + 1) % EXCHANGES.length); setChars(0); setPhase("typing"); }, 4200);
    }
    return () => window.clearTimeout(id);
  }, [phase, chars, paused, still, current.question.length]);

  const jump = (next: number) => {
    setIndex(next);
    setChars(EXCHANGES[next].question.length);
    setPhase("answer");
  };

  return (
    <div
      className="mx-auto w-full max-w-2xl text-left"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative rounded-[22px] bg-[linear-gradient(120deg,rgb(6_182_212/0.55),rgb(37_99_235/0.55),rgb(124_92_255/0.45))] p-px shadow-[0_24px_60px_-28px_rgb(37_99_235/0.55)]">
        <div className={cx("rounded-[21px] backdrop-blur-xl", onDark ? "bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.15)] [&_strong]:text-white" : "bg-surface/95")}>
          <div className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#06b6d4,#2563eb)] text-white"><Sparkles className="h-4 w-4" aria-hidden="true" /></span>
            {/* The typed text is decorative; screen readers get the full exchange below. */}
            <p aria-hidden="true" className={cx("min-w-0 flex-1 truncate text-[0.95rem] font-medium", onDark ? "text-white" : "text-ink-strong")}>
              {current.question.slice(0, chars)}
              {phase === "typing" && <span className="ml-0.5 inline-block h-5 w-[2px] translate-y-1 animate-pulse bg-primary" />}
            </p>
            <span className={cx("hidden shrink-0 rounded-md border px-1.5 py-0.5 text-[0.6875rem] font-medium sm:inline", onDark ? "border-white/20 text-white/60" : "border-line text-ink-subtle")}>Ask ErgonX</span>
          </div>
          <div aria-hidden="true" className={cx("grid border-t transition-[grid-template-rows]", onDark ? "border-white/10" : "border-line-soft", " duration-300 ease-standard", phase === "typing" ? "grid-rows-[0fr] border-transparent" : "grid-rows-[1fr]")}>
            <div className="overflow-hidden">
              <div className="flex items-start gap-3 px-4 py-3.5 sm:px-5">
                {phase === "thinking" ? (
                  <span className="flex h-5 items-center gap-1 pl-11">
                    {[0, 150, 300].map((d) => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70" style={{ animationDelay: `${d}ms` }} />)}
                  </span>
                ) : (
                  <div key={index} className="animate-fade-in pl-11">
                    <p className={cx("text-sm leading-relaxed", onDark ? "text-white/75" : "text-ink-muted")}>{current.answer}</p>
                    <p className={cx("mt-1.5 inline-flex items-center gap-1 text-[0.6875rem]", onDark ? "text-white/55" : "text-ink-subtle")}><Lock className="h-3 w-3" />Read-only · only what your role can see</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="sr-only">Example question: &ldquo;{current.question}&rdquo; Sample answer: {current.answer}</p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className={cx("text-caption", onDark ? "text-white/60" : "text-ink-subtle")}>Try:</span>
        {EXCHANGES.map((exchange, i) => (
          <button
            key={exchange.chip}
            type="button"
            onClick={() => jump(i)}
            aria-pressed={i === index}
            className={cx(
              "rounded-full border px-3 py-1 text-caption font-medium transition-colors",
              onDark
                ? (i === index ? "border-white bg-white text-brand-navy" : "border-white/20 bg-white/[0.06] text-white/75 hover:text-white")
                : (i === index ? "border-primary/30 bg-primary-soft text-primary-ink" : "border-line bg-surface/70 text-ink-muted hover:text-ink-strong"),
            )}
          >
            {exchange.chip}
          </button>
        ))}
      </div>
    </div>
  );
}
