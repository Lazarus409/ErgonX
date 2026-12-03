import type { ComponentType } from "react";

/*
 * Small drawings of what each module does, used instead of stock icons on the
 * landing page's module cards. Each draws in currentColor on a 64×48 box, so
 * the card's tone sets the colour and they follow light and dark themes.
 */

export type Glyph = ComponentType;

const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 64 48" className="h-[1.3125rem] w-7" fill="none" aria-hidden="true">{children}</svg>
);

/** People: an org chart with a root, three reports and one more below. */
export const OrgChartGlyph: Glyph = () => (
  <Svg>
    <g stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5">
      <path d="M32 13v7M12 20h40M12 20v7M32 20v7M52 20v7M32 36v3" />
    </g>
    <rect x="26" y="4" width="12" height="9" rx="2.5" fill="currentColor" />
    {[6, 26, 46].map((x) => <rect key={x} x={x} y="27" width="12" height="9" rx="2.5" fill="currentColor" fillOpacity="0.45" />)}
    <rect x="28" y="39" width="8" height="6" rx="2" fill="currentColor" fillOpacity="0.25" />
  </Svg>
);

/** Leave & attendance: a working-week calendar with three days of leave booked. */
export const LeaveCalendarGlyph: Glyph = () => (
  <Svg>
    <rect x="3.5" y="3" width="57" height="3" rx="1.5" fill="currentColor" fillOpacity="0.35" />
    {[10, 21, 32].map((y, row) =>
      [0, 1, 2, 3, 4].map((col) => {
        const booked = row === 1 && col >= 1 && col <= 3;
        const today = row === 0 && col === 4;
        return (
          <rect
            key={`${row}-${col}`}
            x={3.5 + col * 12}
            y={y}
            width="9"
            height="8"
            rx="2"
            fill="currentColor"
            fillOpacity={booked ? 1 : today ? 0 : 0.18}
            stroke={today ? "currentColor" : undefined}
            strokeWidth={today ? 1.5 : undefined}
          />
        );
      }),
    )}
  </Svg>
);

/** Recruitment: a hiring funnel from applicants down to one offer. */
export const FunnelGlyph: Glyph = () => (
  <Svg>
    {[
      [54, 0.25],
      [40, 0.45],
      [26, 0.7],
      [12, 1],
    ].map(([w, o], i) => <rect key={i} x="5" y={5 + i * 11} width={w} height="7" rx="3.5" fill="currentColor" fillOpacity={o} />)}
  </Svg>
);

/** Performance & training: a progress ring closing on a completed goal. */
export const ProgressRingGlyph: Glyph = () => (
  <Svg>
    <circle cx="32" cy="24" r="16" stroke="currentColor" strokeOpacity="0.2" strokeWidth="5" />
    <circle cx="32" cy="24" r="16" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray="75.4 100.5" transform="rotate(-90 32 24)" />
    <path d="M25.5 24.5l4.5 4.5 8.5-8.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Accounting: a T-account, debits left and credits right, balancing at the foot. */
export const TAccountGlyph: Glyph = () => (
  <Svg>
    <path d="M7 9h50M32 9v35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <g fill="currentColor" fillOpacity="0.45">
      <rect x="10" y="15" width="18" height="4" rx="2" />
      <rect x="14" y="23" width="14" height="4" rx="2" />
      <rect x="36" y="15" width="12" height="4" rx="2" />
      <rect x="36" y="23" width="18" height="4" rx="2" />
    </g>
    <rect x="10" y="35" width="18" height="4" rx="2" fill="currentColor" />
    <rect x="36" y="35" width="18" height="4" rx="2" fill="currentColor" />
  </Svg>
);

/** Procurement: requisition, then order, then goods received. */
export const OrderFlowGlyph: Glyph = () => (
  <Svg>
    <path d="M17 24h8M39 24h8" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="2 2" />
    <rect x="3" y="17" width="14" height="14" rx="3.5" fill="currentColor" fillOpacity="0.3" />
    <rect x="25" y="17" width="14" height="14" rx="3.5" fill="currentColor" fillOpacity="0.6" />
    <rect x="47" y="17" width="14" height="14" rx="3.5" fill="currentColor" />
    <path d="M50.5 24.2l2.5 2.5 4.5-4.5" className="stroke-surface" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

/** Expenses & budgets: a receipt beside a budget gauge that is 70% used. */
export const ReceiptBudgetGlyph: Glyph = () => (
  <Svg>
    <path d="M8 4h22v38l-3.7-3-3.6 3-3.7-3-3.7 3-3.6-3L8 42z" fill="currentColor" fillOpacity="0.18" />
    <g fill="currentColor">
      <rect x="12" y="10" width="14" height="2.5" rx="1.25" />
      <rect x="12" y="16" width="10" height="2.5" rx="1.25" fillOpacity="0.5" />
      <rect x="12" y="22" width="12" height="2.5" rx="1.25" fillOpacity="0.5" />
      <rect x="12" y="29" width="9" height="4" rx="2" />
    </g>
    <rect x="44" y="6" width="9" height="36" rx="4.5" fill="currentColor" fillOpacity="0.18" />
    <rect x="44" y="17" width="9" height="25" rx="4.5" fill="currentColor" />
    <path d="M40 11h17" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="2 2" />
  </Svg>
);

/** Insights & reports: a rising trend with the latest point marked. */
export const TrendGlyph: Glyph = () => (
  <Svg>
    <path d="M4 16h56M4 30h56" stroke="currentColor" strokeOpacity="0.12" />
    <path d="M4 38L14 32L24 35L34 24L44 27L54 15L59 11L59 44L4 44Z" fill="currentColor" fillOpacity="0.15" />
    <path d="M4 38L14 32L24 35L34 24L44 27L54 15L59 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="59" cy="11" r="6" fill="currentColor" fillOpacity="0.2" />
    <circle cx="59" cy="11" r="3" fill="currentColor" />
  </Svg>
);

/** Payroll: a payslip with earnings, deductions and the net figure picked out. */
export const PayslipGlyph: Glyph = () => (
  <Svg>
    <rect x="14" y="3" width="36" height="42" rx="4" fill="currentColor" fillOpacity="0.15" />
    <g fill="currentColor">
      <rect x="19" y="9" width="16" height="3" rx="1.5" />
      <rect x="19" y="16" width="26" height="2.5" rx="1.25" fillOpacity="0.45" />
      <rect x="19" y="22" width="22" height="2.5" rx="1.25" fillOpacity="0.45" />
      <rect x="19" y="28" width="24" height="2.5" rx="1.25" fillOpacity="0.45" />
      <rect x="19" y="35" width="26" height="5" rx="2.5" />
    </g>
  </Svg>
);

/** Ask ErgonX: a question bubble answered by a second one. */
export const AskGlyph: Glyph = () => (
  <Svg>
    <path d="M6 8a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4H16l-6 5v-5a4 4 0 0 1-4-4z" fill="currentColor" fillOpacity="0.25" />
    <path d="M24 22a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4v5l-6-5H28a4 4 0 0 1-4-4z" fill="currentColor" />
    <path d="M31 27h18M31 32h12" className="stroke-surface" strokeWidth="2.5" strokeLinecap="round" />
  </Svg>
);
