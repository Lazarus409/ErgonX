"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpenCheck, CalendarDays, Clock, MapPin, Moon, PackageCheck, ShoppingCart, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";

import { cx } from "@/lib/cx";
import { MoreLink } from "./PublicChrome";
import { Accent, Eyebrow, sectionTitle, type Icon } from "./shared";

/*
 * "A day in ErgonX": a scroll-driven timeline. Whichever moment sits in the
 * middle of the viewport drives a sticky panel on the right, whose sky moves
 * from dawn to dusk. On phones each moment carries its own card inline.
 * People, places and figures are sample data.
 */

type Moment = {
  time: string;
  sky: string;
  skyIcon: Icon;
  module: string;
  icon: Icon;
  tone: string;
  title: string;
  body: string;
  card: { heading: string; rows: Array<[string, string]>; status: string };
};

export const MOMENTS: Moment[] = [
  {
    time: "07:52", sky: "from-[#fde68a] via-[#fbcfe8] to-[#bfdbfe]", skyIcon: Sunrise, module: "Attendance", icon: Clock, tone: "bg-mod-attendance-soft text-mod-attendance",
    title: "Issah clocks in at Tema depot", body: "Attendance starts the day. Lateness, overtime and shift patterns are worked out for HR without a spreadsheet.",
    card: { heading: "Clock-in recorded", rows: [["Employee", "Issah Mohammed"], ["Site", "Tema depot"], ["Shift", "Day · 08:00–17:00"]], status: "On time" },
  },
  {
    time: "09:30", sky: "from-[#bae6fd] via-[#dbeafe] to-[#e0e7ff]", skyIcon: Sun, module: "Leave", icon: CalendarDays, tone: "bg-mod-leave-soft text-mod-leave",
    title: "Nana asks for a week off", body: "Her balance is checked as she types. The request goes straight to her department head, not into someone's email.",
    card: { heading: "Annual leave request", rows: [["Dates", "15–19 December"], ["Days", "5 of 14 remaining"], ["Approver", "Efua Agyeman"]], status: "Waiting for Efua" },
  },
  {
    time: "11:15", sky: "from-[#93c5fd] via-[#bfdbfe] to-[#e0f2fe]", skyIcon: Sun, module: "Procurement", icon: ShoppingCart, tone: "bg-primary-soft text-primary",
    title: "Gifty needs new tanker tyres", body: "Her requisition is approved and becomes a purchase order to the supplier, with the budget checked on the way.",
    card: { heading: "PO-0042", rows: [["Supplier", "Coastal Tyres Ltd"], ["Items", "8 × 315/80 R22.5"], ["Total", "GH₵ 27,600"]], status: "Sent to supplier" },
  },
  {
    time: "13:40", sky: "from-[#7dd3fc] via-[#a5b4fc] to-[#c7d2fe]", skyIcon: Sun, module: "Ask ErgonX", icon: Sparkles, tone: "bg-mod-reports-soft text-mod-reports",
    title: "Ama asks about expiring certificates", body: "Instead of building a report, she asks. The answer only uses records her HR role can already see.",
    card: { heading: "Whose certificates expire this month?", rows: [["Answer", "5 people"], ["Most affected", "Tanker drivers, Tema"], ["Earliest", "28 November"]], status: "Read-only answer" },
  },
  {
    time: "15:20", sky: "from-[#fcd34d] via-[#fdba74] to-[#c4b5fd]", skyIcon: Sunset, module: "Procurement", icon: PackageCheck, tone: "bg-mod-accounting-soft text-mod-accounting",
    title: "The tyres arrive", body: "Stores records the goods received against PO-0042, and Finance turns the order into a bill in one step.",
    card: { heading: "Goods received · PO-0042", rows: [["Received", "8 of 8"], ["Store", "Main store, Tema"], ["Bill", "Created from order"]], status: "Received in full" },
  },
  {
    time: "17:05", sky: "from-[#6366f1] via-[#4338ca] to-[#1e1b4b]", skyIcon: Moon, module: "Payroll", icon: BookOpenCheck, tone: "bg-mod-payroll-soft text-mod-payroll",
    title: "Yaw approves October payroll", body: "Kojo prepared the run, so someone else must approve it. Once Yaw does, payslips go out and the journal posts itself.",
    card: { heading: "October 2026 payroll", rows: [["Employees", "248"], ["Net pay", "GH₵ 1.09M"], ["Prepared by", "Kojo Addo"]], status: "Approved & posted" },
  },
];

function MomentCard({ moment, large }: { moment: Moment; large?: boolean }) {
  const { icon: Glyph, card, module, tone } = moment;
  return (
    <div className={cx("rounded-2xl border border-line-soft bg-surface shadow-[0_30px_60px_-30px_rgb(15_23_42/0.45)]", large ? "p-6" : "p-4")}>
      <div className="flex items-center gap-3">
        <span className={cx("flex h-10 w-10 items-center justify-center rounded-xl", tone)}><Glyph className="h-5 w-5" aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="text-caption font-medium text-ink-muted">{module}</p>
          <p className="truncate text-sm font-bold text-ink-strong">{card.heading}</p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line-soft">
        {card.rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-2 text-sm">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-right font-semibold text-ink-strong">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-caption font-semibold text-success-ink">
        <span className="h-1.5 w-1.5 rounded-full bg-success" />{card.status}
      </p>
    </div>
  );
}

/** `standalone` drops the section heading, for the page that has its own. */
export default function DayStory({ standalone }: { standalone?: boolean }) {
  const [active, setActive] = useState(0);
  const items = useRef<Array<HTMLLIElement | null>>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const moment = MOMENTS[active];
  const SkyIcon = moment.skyIcon;
  const dusk = active === MOMENTS.length - 1;

  return (
    <section id="a-day" aria-labelledby={standalone ? undefined : "day-title"} aria-label={standalone ? "The day, moment by moment" : undefined} className={cx("scroll-mt-24 mx-auto max-w-6xl px-5", standalone ? "pb-20 pt-4" : "py-20")}>
      {!standalone && (
        <div className="text-center">
          <Eyebrow>A day in ErgonX</Eyebrow>
          <h2 id="day-title" className={sectionTitle}>
            From first clock-in to <Accent>payroll posted.</Accent>
          </h2>
          <MoreLink href="/a-day-in-ergonx" className="mt-5">Follow the whole day</MoreLink>
        </div>
      )}

      <div className="mt-16 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-20">
        <ol className="relative">
          <span aria-hidden="true" className="absolute bottom-6 left-[1.6rem] top-6 w-px bg-line" />
          {MOMENTS.map((m, i) => {
            const Glyph = m.icon;
            const on = i === active;
            return (
              <li key={m.time} ref={(node) => { items.current[i] = node; }} data-index={i} className="relative flex gap-5 pb-14 last:pb-0 lg:min-h-[15rem]">
                <span className={cx("relative z-10 flex h-[3.2rem] w-[3.2rem] shrink-0 items-center justify-center rounded-full border transition-all duration-500", on ? "border-transparent bg-cta-strong text-white shadow-[0_10px_30px_-8px_rgb(37_99_235/0.7)]" : "border-line bg-surface text-ink-subtle")}>
                  <Glyph className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className={cx("min-w-0 flex-1 pt-1 transition-opacity duration-500 lg:opacity-40", on && "lg:opacity-100")}>
                  <p className="font-display text-2xl font-bold leading-none tracking-tight tabular-nums text-primary">{m.time}</p>
                  <h3 className="mt-2 text-xl font-bold text-ink-strong">{m.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">{m.body}</p>
                  <div className="mt-5 max-w-sm lg:hidden"><MomentCard moment={m} /></div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="hidden lg:block">
          <div className="sticky top-24">
            <div aria-hidden="true" className={cx("relative overflow-hidden rounded-[28px] bg-gradient-to-br p-8 transition-[background] duration-700", moment.sky)}>
              {/* Sun or moon tracks the time of day across the panel. */}
              <span
                className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-white/50 backdrop-blur transition-all duration-700 ease-standard"
                style={{ left: `${8 + (active / (MOMENTS.length - 1)) * 74}%`, top: `${98 + Math.abs(active - 2.5) * 8}px` }}
              >
                <SkyIcon className={cx("h-7 w-7", dusk ? "text-white" : "text-warning")} />
              </span>
              <div className="relative flex items-center justify-between pb-28">
                <p className={cx("font-display text-6xl font-bold leading-none tracking-[-0.04em] tabular-nums transition-colors duration-700", dusk ? "text-white" : "text-brand-navy")}>{moment.time}</p>
                <p className={cx("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-caption font-semibold backdrop-blur", dusk ? "bg-white/15 text-white" : "bg-white/60 text-brand-navy")}>
                  <MapPin className="h-3.5 w-3.5" />Accra · Tema · Kumasi
                </p>
              </div>
              <div key={active} className="relative animate-[toast-in_500ms_var(--ease-standard)_both] motion-reduce:animate-none">
                <MomentCard moment={moment} large />
              </div>
            </div>
            <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
              {MOMENTS.map((m, i) => <span key={m.time} className={cx("h-1.5 rounded-full transition-all duration-300", i === active ? "w-6 bg-primary" : "w-1.5 bg-line-strong")} />)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
