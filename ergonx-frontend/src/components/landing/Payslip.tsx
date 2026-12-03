import { ArrowRight, Banknote, BookOpenCheck, Building2, Landmark, Smartphone, Users } from "lucide-react";

import { AdaptiveLogo } from "@/components/brand/Logo";
import { cx } from "@/lib/cx";
import { Accent, Eyebrow, sectionTitle, type Icon } from "./shared";

/*
 * A Ghanaian payslip taken apart: every line says where it came from or where
 * it goes. Rates follow the shipped Ghana localisation (SSNIT 5.5% employee,
 * 13% employer, Tier 1 / Tier 2 split; resident PAYE; bank and MoMo bulk-pay
 * files). The employee and amounts are sample data.
 */

type Line = { label: string; note?: string; amount: string; kind: "earning" | "deduction" | "net"; to: { icon: Icon; text: string; tone: string } };

const LINES: Line[] = [
  { label: "Basic salary", amount: "4,200.00", kind: "earning", to: { icon: Users, text: "From the salary structure", tone: "text-mod-hr bg-mod-hr-soft" } },
  { label: "Transport allowance", amount: "300.00", kind: "earning", to: { icon: Users, text: "From compensation", tone: "text-mod-hr bg-mod-hr-soft" } },
  { label: "SSNIT", note: "5.5% of basic", amount: "−231.00", kind: "deduction", to: { icon: Building2, text: "Pension schedule · Tier 1 and Tier 2", tone: "text-mod-leave bg-mod-leave-soft" } },
  { label: "PAYE", note: "Resident rates", amount: "−665.75", kind: "deduction", to: { icon: Landmark, text: "PAYE schedule for the GRA return", tone: "text-mod-audit bg-mod-audit-soft" } },
  { label: "Net pay", amount: "3,603.25", kind: "net", to: { icon: Smartphone, text: "Bank or MoMo bulk-pay file", tone: "text-mod-payroll bg-mod-payroll-soft" } },
];

export default function Payslip() {
  return (
    <section aria-labelledby="payslip-title" className="relative overflow-hidden bg-surface-muted/60 py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="max-w-2xl">
          <Eyebrow>Ghana payroll, built in</Eyebrow>
          <h2 id="payslip-title" className={sectionTitle}>
            Every cedi on the payslip <Accent>knows where it goes.</Accent>
          </h2>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:items-start">
          <figure aria-label="Sample October 2026 payslip with the destination of each line" className="overflow-hidden rounded-[24px] border border-line bg-surface shadow-[0_30px_60px_-40px_rgb(15_23_42/0.45)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-4 sm:px-7">
              <AdaptiveLogo height={22} />
              <p className="text-caption font-semibold uppercase tracking-[0.14em] text-ink-muted">Payslip · October 2026</p>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-1 border-b border-line-soft bg-surface-muted/50 px-5 py-3 text-caption text-ink-muted sm:px-7">
              <span><span className="font-semibold text-ink-strong">Issah Mohammed</span> · AE-0187</span>
              <span>Tanker driver · Tema depot</span>
              <span>SSNIT no. on file</span>
            </div>

            <ol className="divide-y divide-line-soft px-5 sm:px-7">
              {LINES.map(({ label, note, amount, kind, to }) => {
                const Glyph = to.icon;
                return (
                  <li key={label} className={cx("grid items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[minmax(0,13rem)_auto_minmax(0,1fr)]", kind === "net" && "-mx-5 bg-primary-soft/50 px-5 sm:-mx-7 sm:px-7")}>
                    <div className="flex items-baseline justify-between gap-4 sm:contents">
                      <p className="min-w-0">
                        <span className={cx("block text-sm", kind === "net" ? "font-bold text-ink-strong" : "font-semibold text-ink-strong")}>{label}</span>
                        {note && <span className="block text-caption text-ink-subtle">{note}</span>}
                      </p>
                      <p className={cx("text-right font-display tabular-nums", kind === "net" ? "text-xl font-bold text-ink-strong" : "text-base font-semibold", kind === "deduction" ? "text-ink-muted" : "text-ink-strong")}>
                        <span className="mr-1 text-caption font-semibold text-ink-subtle">GH₵</span>{amount}
                      </p>
                    </div>
                    <p className="flex min-w-0 items-center gap-2 sm:justify-end">
                      <span aria-hidden="true" className="hidden h-px flex-1 border-t border-dashed border-line-strong sm:block" />
                      <ArrowRight className="hidden h-3.5 w-3.5 shrink-0 text-ink-subtle sm:block" aria-hidden="true" />
                      <span className={cx("inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold", to.tone)}>
                        <Glyph className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{to.text}</span>
                      </span>
                    </p>
                  </li>
                );
              })}
            </ol>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line-soft px-5 py-4 text-caption text-ink-muted sm:px-7">
              <span>Employer SSNIT 13% · <span className="font-semibold text-ink-strong">GH₵ 546.00</span></span>
              <span>Tier 1 · <span className="font-semibold text-ink-strong">GH₵ 567.00</span></span>
              <span>Tier 2 · <span className="font-semibold text-ink-strong">GH₵ 210.00</span></span>
              <span className="ml-auto text-ink-subtle">Sample figures</span>
            </div>
          </figure>

          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {[
              [BookOpenCheck, "Posts itself", "The approved run becomes a balanced journal: salaries, PAYE payable, SSNIT payable and net pay."],
              [Banknote, "Pays out", "Bank transfer and MoMo bulk-pay files, one row per employee paid that way."],
              [Landmark, "Files the returns", "Pension and PAYE schedules from the finalised run, never from today's salaries."],
            ].map(([Glyph, title, body]) => {
              const G = Glyph as Icon;
              return (
                <li key={title as string} className="rounded-[20px] border border-line bg-surface p-5">
                  <G className="h-5 w-5 text-primary" aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold text-ink-strong">{title as string}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{body as string}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
