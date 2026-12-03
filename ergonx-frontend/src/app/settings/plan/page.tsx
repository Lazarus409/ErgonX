"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock3, Gem, Lock, Sparkles, UsersRound } from "lucide-react";

import { useAuth } from "@/components/guards/AuthProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ErrorState from "@/components/ui/ErrorState";
import LoadingState from "@/components/ui/LoadingState";
import PageHeader from "@/components/ui/PageHeader";
import { getApiErrorMessage, institutionsApi } from "@/lib/api";
import { cx } from "@/lib/cx";
import { formatDate } from "@/lib/format";
import { MODULE_LABELS, PLANS, effectivePrice, formatPrice, planByCode, planRank, type PlanInfo } from "@/lib/plans";
import { useApiResource } from "@/lib/useApiResource";

const TIER_GRADIENT: Record<PlanInfo["code"], string> = {
  STARTER: "from-[#38bdf8] to-[#2563eb]",
  GROWTH: "from-[#6366f1] to-[#d946ef]",
  ENTERPRISE: "from-[#2dd4bf] to-[#059669]",
};

/** Settings › Plan: what the organisation is on, seats used, and asking for an upgrade. */
export default function PlanSettingsPage() {
  const { user } = useAuth();
  const load = useCallback(() => institutionsApi.getInstitutionPlan(), []);
  const { data, loading, error, reload } = useApiResource(load);
  const [confirming, setConfirming] = useState<PlanInfo | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const canRequest = Boolean(user?.permissions.includes("*") || user?.permissions.includes("settings.modules.manage"));

  const requestUpgrade = async (plan: PlanInfo) => {
    setSubmitting(true);
    setActionError(null);
    try {
      await institutionsApi.requestPlanUpgrade(plan.code);
      reload();
    } catch (caught) {
      setActionError(getApiErrorMessage(caught));
    } finally {
      setSubmitting(false);
      setConfirming(null);
    }
  };

  if (loading) return <LoadingState variant="dashboard" />;
  if (error || !data) return <ErrorState message={error ?? "The plan could not be loaded."} onRetry={reload} />;

  const current = data.current;
  const currentInfo = planByCode(current.code) ?? PLANS[0];
  const pending = data.pending_request ? planByCode(data.pending_request.plan) : undefined;
  const limit = current.max_employees;
  const used = current.employee_count;
  const usage = limit ? Math.min(100, (used / limit) * 100) : 0;
  const nearLimit = limit !== null && used >= limit * 0.9;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Plan" icon={Gem} accent="settings" />
      {actionError && <ErrorState variant="inline" title="Upgrade could not be requested" message={actionError} />}

      <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0b192c,#0d2456_55%,#312e81)] p-6 text-white shadow-elevation-2 sm:p-8">
        <div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#818cf8]/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#22d3ee]/20 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-end">
          <div>
            <p className="text-caption font-semibold uppercase tracking-[0.14em] text-white/60">Current plan</p>
            <h2 className="mt-2 flex items-center gap-3 text-4xl font-bold tracking-[-0.03em]">
              <span className={cx("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br", TIER_GRADIENT[currentInfo.code])} aria-hidden="true"><Gem className="h-5 w-5" /></span>
              {current.name}
            </h2>
            <ul className="mt-5 flex flex-wrap gap-2">
              {current.modules.map((code) => (
                <li key={code} className="rounded-full bg-white/10 px-3 py-1 text-caption font-semibold ring-1 ring-inset ring-white/15">{MODULE_LABELS[code] ?? code}</li>
              ))}
            </ul>
            {current.updated_at && <p className="mt-4 text-caption text-white/50">Since {formatDate(current.updated_at)}</p>}
          </div>
          <div className="rounded-xl bg-white/10 p-5 ring-1 ring-inset ring-white/15 backdrop-blur">
            <p className="flex items-center gap-2 text-sm font-semibold text-white/80"><UsersRound className="h-4 w-4" aria-hidden="true" />Employees</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {used}<span className="text-base font-medium text-white/60"> / {limit ?? "unlimited"}</span>
            </p>
            {limit !== null && (
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/15" role="meter" aria-label="Employee seats used" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used}>
                <div className={cx("h-full rounded-full", nearLimit ? "bg-[#fbbf24]" : "bg-[linear-gradient(90deg,#22d3ee,#818cf8)]")} style={{ width: `${usage}%` }} />
              </div>
            )}
            {nearLimit && <p className="mt-2 text-caption font-semibold text-[#fcd34d]">{used >= (limit ?? 0) ? "Seat limit reached" : "Close to your seat limit"}</p>}
          </div>
        </div>
      </section>

      {pending && data.pending_request && (
        <div className="flex items-center gap-3 rounded-xl border border-info/30 bg-info-soft px-4 py-3 text-sm text-info-ink" role="status">
          <Clock3 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Upgrade to {pending.name} requested on {formatDate(data.pending_request.requested_at)}. The ErgonX team will be in touch.
        </div>
      )}

      <section aria-label="Plans" className="grid gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.code === current.code;
          const isHigher = planRank(plan.code) > planRank(current.code);
          const price = effectivePrice(plan, "monthly");
          return (
            <article
              key={plan.code}
              className={cx(
                "relative flex flex-col rounded-2xl border bg-surface p-6 shadow-elevation-1",
                isCurrent ? "border-primary ring-2 ring-primary/20" : "border-line",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-xl font-bold text-ink-strong">
                  <span className={cx("h-2.5 w-2.5 rounded-full bg-gradient-to-br", TIER_GRADIENT[plan.code])} aria-hidden="true" />{plan.name}
                </h3>
                {isCurrent ? <Badge tone="brand" size="sm">Current plan</Badge> : plan.popular ? <Badge tone="violet" size="sm" icon={Sparkles}>Most popular</Badge> : null}
              </div>
              <p className="mt-4 text-2xl font-bold text-ink-strong tabular-nums">
                {price === null ? "Custom" : formatPrice(price)}
                {price !== null && <span className="text-support font-medium text-ink-muted"> / employee / month</span>}
              </p>
              <p className="text-caption text-ink-muted">{plan.maxEmployees === null ? "Unlimited employees" : `Up to ${plan.maxEmployees} employees`}</p>
              <ul className="mt-5 flex-1 space-y-2">
                {Object.keys(MODULE_LABELS).map((code) => {
                  const included = plan.modules.includes(code);
                  return (
                    <li key={code} className={cx("flex items-center gap-2 text-support", included ? "text-ink" : "text-ink-subtle")}>
                      {included ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
                      {MODULE_LABELS[code]}
                      <span className="sr-only">{included ? "included" : "not included"}</span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6">
                {isCurrent ? (
                  <p className="text-center text-support font-semibold text-primary-ink">You are on this plan</p>
                ) : isHigher && canRequest ? (
                  <Button
                    className="w-full"
                    variant={plan.popular ? "primary" : "secondary"}
                    disabled={pending?.code === plan.code}
                    onClick={() => setConfirming(plan)}
                  >
                    {pending?.code === plan.code ? "Requested" : `Upgrade to ${plan.name}`}<ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : isHigher ? (
                  <p className="text-center text-caption text-ink-muted">Ask your administrator to upgrade</p>
                ) : null}
              </div>
            </article>
          );
        })}
      </section>

      <p className="text-center text-caption text-ink-muted">
        Compare plans in full on the <Link href="/pricing" className="font-semibold text-primary-ink hover:underline">pricing page</Link>.
      </p>

      <ConfirmDialog
        open={confirming !== null}
        title={`Request the ${confirming?.name ?? ""} plan?`}
        description="The ErgonX team receives your request and confirms the change and pricing with you. New modules unlock once the plan is switched."
        confirmLabel="Send request"
        tone="neutral"
        loading={submitting}
        onConfirm={() => { if (confirming) void requestUpgrade(confirming); }}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
