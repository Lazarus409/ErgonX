"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpenCheck, Check, Pause, Play, Receipt, ShieldCheck, UserCheck, Wallet } from "lucide-react";

import { cx } from "@/lib/cx";
import { Accent, Eyebrow, prefersReducedMotion, sectionTitle, type Icon } from "./shared";

/*
 * One expense claim travelling the real approval chain: claimant → department
 * head → Finance review → settlement → ledger. A glowing dot moves between the
 * stops, each stop lights up as it is reached and the card below explains the
 * step. Runs only while on screen; with reduced motion it waits for clicks.
 */

type Stop = { icon: Icon; label: string; who: string; detail: string; chip: string };

const STOPS: Stop[] = [
  { icon: Receipt, label: "Claim", who: "Nana · Operations", detail: "Nana claims GH₵ 640 for fuel on the Tema to Kumasi run and attaches the receipt from her phone.", chip: "Submitted" },
  { icon: UserCheck, label: "Department head", who: "Efua · Head of department", detail: "It lands in Efua's approvals inbox because she heads Nana's department. Nobody can approve their own claim.", chip: "Approved" },
  { icon: ShieldCheck, label: "Finance review", who: "Yaw · Finance Manager", detail: "Yaw checks it against the expense policy and posts it. The approval history travels with the claim.", chip: "Posted" },
  { icon: Wallet, label: "Settlement", who: "Finance", detail: "The payment to Nana is recorded against the claim, so she can see it settled in My expenses.", chip: "Settled" },
  { icon: BookOpenCheck, label: "Ledger", who: "General ledger", detail: "A balanced journal lands in the general ledger, and every step sits in the audit trail.", chip: "Journal posted" },
];

const STEP_MS = 2200;

export default function RequestFlow() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setTimeout(() => { if (prefersReducedMotion()) setPlaying(false); }, 0);
    const node = ref.current;
    if (!node) return () => window.clearTimeout(id);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => { window.clearTimeout(id); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    const last = step === STOPS.length - 1;
    const id = window.setTimeout(() => setStep(last ? 0 : step + 1), last ? STEP_MS * 1.6 : STEP_MS);
    return () => window.clearTimeout(id);
  }, [step, playing, visible]);

  const progress = step / (STOPS.length - 1);
  const current = STOPS[step];

  return (
    <section aria-labelledby="flow-title" className="mx-auto max-w-6xl px-5 py-20">
      <div className="text-center">
        <Eyebrow>Connected by design</Eyebrow>
        <h2 id="flow-title" className={sectionTitle}>
          One request. <Accent>Every desk it needs.</Accent>
        </h2>
      </div>

      <div ref={ref} className="relative mt-14 overflow-hidden rounded-[28px] border border-line bg-surface p-6 shadow-[0_30px_60px_-40px_rgb(15_23_42/0.4)] sm:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,var(--primary-soft),transparent)]" />

        <div className="relative" style={{ ["--p" as string]: progress }}>
          {/* Track: vertical on phones, horizontal from md. */}
          <div aria-hidden="true" className="absolute bottom-8 left-[1.5rem] top-8 w-0.5 -translate-x-1/2 rounded-full bg-line md:bottom-auto md:left-14 md:right-14 md:top-6 md:h-0.5 md:w-auto md:translate-x-0 md:translate-y-[-50%]">
            <div className="absolute left-0 top-0 w-full rounded-full bg-[linear-gradient(180deg,#06b6d4,#2563eb)] transition-[height] duration-700 ease-standard md:hidden" style={{ height: `${progress * 100}%` }} />
            <div className="absolute left-0 top-0 hidden h-full rounded-full bg-[linear-gradient(90deg,#06b6d4,#2563eb)] transition-[width] duration-700 ease-standard md:block" style={{ width: `${progress * 100}%` }} />
          </div>

          {/* The travelling packet. */}
          <span
            aria-hidden="true"
            className={cx(
              "pointer-events-none absolute z-10 h-12 w-12 rounded-full transition-[top,left] duration-700 ease-standard",
              "left-0 top-[calc(0.5rem+var(--p)*(100%-4rem))] md:left-[calc(2rem+var(--p)*(100%-7rem))] md:top-0",
            )}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-primary/25 motion-reduce:animate-none" />
            <span className="absolute inset-[-6px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.35),transparent)]" />
          </span>

          <ol className="relative flex flex-col md:flex-row md:justify-between">
            {STOPS.map(({ icon: Glyph, label }, i) => {
              const state = i < step ? "done" : i === step ? "active" : "todo";
              return (
                <li key={label} className="flex h-16 items-center gap-4 md:h-auto md:w-28 md:flex-col md:gap-3 md:text-center">
                  <button
                    type="button"
                    onClick={() => { setStep(i); setPlaying(false); }}
                    aria-label={`${label}${state === "done" ? ", done" : state === "active" ? ", current step" : ""}`}
                    aria-current={state === "active" ? "step" : undefined}
                    className={cx(
                      "relative z-20 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                      state === "active" && "scale-110 border-transparent bg-cta-strong text-white shadow-[0_10px_30px_-8px_rgb(37_99_235/0.7)]",
                      state === "done" && "border-transparent bg-primary text-white",
                      state === "todo" && "border-line bg-surface text-ink-subtle",
                    )}
                  >
                    {state === "done" ? <Check className="h-5 w-5" aria-hidden="true" /> : <Glyph className="h-5 w-5" aria-hidden="true" />}
                  </button>
                  <span className={cx("text-sm font-semibold transition-colors", state === "todo" ? "text-ink-subtle" : "text-ink-strong")}>{label}</span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="relative mt-8 flex flex-col gap-4 rounded-2xl border border-line-soft bg-surface-muted/60 p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1" aria-live={playing ? "off" : "polite"}>
          <div key={step} className="animate-fade-in">
            <p className="flex flex-wrap items-center gap-2 text-caption font-semibold text-ink-muted">
              <span className="text-primary-ink">Step {step + 1} of {STOPS.length}</span>·<span>{current.who}</span>
              <span className="rounded-full bg-success-soft px-2 py-0.5 text-success-ink">{current.chip}</span>
            </p>
            <p className="mt-1.5 text-base leading-relaxed text-ink-strong">{current.detail}</p>
          </div>
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-full border border-line bg-surface px-4 text-support font-semibold text-ink-strong hover:border-line-strong sm:self-center"
          >
            {playing ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            {playing ? "Pause" : "Play"}
          </button>
        </div>
      </div>
    </section>
  );
}
