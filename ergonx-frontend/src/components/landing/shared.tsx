import type { ComponentType, ReactNode } from "react";

import { cx } from "@/lib/cx";

export type Icon = ComponentType<{ className?: string }>;

/**
 * Accent words take the ErgonX mark's own cyan-to-blue gradient. `onDark`
 * uses the brighter end of the ramp for navy surfaces.
 */
export function Accent({ children, onDark, className }: { children: ReactNode; onDark?: boolean; className?: string }) {
  return (
    <span
      className={cx(
        "bg-clip-text text-transparent",
        onDark ? "bg-[linear-gradient(95deg,#22e1ff_0%,#38bdf8_40%,#5b8cff_100%)]" : "bg-[linear-gradient(95deg,#0891b2_0%,#0a6cf0_55%,#2563eb_100%)] dark:bg-[linear-gradient(95deg,#22e1ff,#5b8cff)]",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Small section label: a short gradient bar, like a slice of the mark, then the text. */
export function Eyebrow({ children, onDark }: { children: ReactNode; onDark?: boolean }) {
  return (
    <p className={cx("inline-flex items-center gap-2 text-caption font-bold uppercase tracking-[0.14em]", onDark ? "text-accent-aqua" : "text-primary-ink")}>
      <span aria-hidden="true" className="h-1 w-5 rounded-full bg-[linear-gradient(90deg,#22d3ee,#2563eb)]" />
      {children}
    </p>
  );
}

export const sectionTitle = "mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-ink-strong sm:text-5xl";

/** True when the visitor asked the system for less motion. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
