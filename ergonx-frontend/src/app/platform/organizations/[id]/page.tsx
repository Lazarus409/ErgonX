"use client";

import Link from "next/link";
import { ArrowLeft, Ban, Building2, Download, Gem, History, KeyRound, LayoutGrid, LogOut, MailCheck, PlayCircle, ShieldCheck, UsersRound } from "lucide-react";
import { saveBlob } from "@/lib/api/policies";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";

import { countryName, formatDate, formatDateTime, formatRelative, onboardingLabel } from "@/components/platform/format";
import Alert from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar, SummaryList } from "@/components/ui/Card";
import { PlatformCard, SectionTitle, StatTile, platformCard, platformTable } from "@/components/platform/ui";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import ErrorState from "@/components/ui/ErrorState";
import { Field, Textarea } from "@/components/ui/Field";
import LoadingState from "@/components/ui/LoadingState";
import { Dialog } from "@/components/ui/Overlay";
import { getApiErrorMessage, platformApi } from "@/lib/api";
import { auditActionLabel, type PlatformInstitutionDetail } from "@/lib/api/platform";
import { MODULE_LABELS, PLANS, planByCode, planRank } from "@/lib/plans";
import { cx } from "@/lib/cx";
import { useApiResource } from "@/lib/useApiResource";

type Administrator = PlatformInstitutionDetail["administrators"][number];

export default function PlatformOrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const load = useCallback(() => platformApi.getInstitution(id), [id]);
  const { data: loaded, loading, error, reload } = useApiResource(load);
  const [updated, setUpdated] = useState<PlatformInstitutionDetail | null>(null);
  const [suspending, setSuspending] = useState(false);
  const [reactivating, setReactivating] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutReason, setSignOutReason] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [planChoice, setPlanChoice] = useState<string | null>(null);

  const data = updated?.id === loaded?.id && updated ? updated : loaded;

  const suspend = async () => {
    setBusy(true);
    setActionError(null);
    try {
      setUpdated(await platformApi.suspendInstitution(id, reason.trim()));
      setSuspending(false);
      setReason("");
    } catch (caught) {
      setActionError(getApiErrorMessage(caught));
    } finally {
      setBusy(false);
    }
  };

  const reactivate = async () => {
    setBusy(true);
    setActionError(null);
    try {
      setUpdated(await platformApi.reactivateInstitution(id));
    } catch (caught) {
      setActionError(getApiErrorMessage(caught));
    } finally {
      setBusy(false);
      setReactivating(false);
    }
  };

  const signOutEveryone = async () => {
    setBusy(true); setActionError(null);
    try {
      const result = await platformApi.signOutInstitution(id, signOutReason.trim());
      setNotice(`Signed out ${result.people} ${result.people === 1 ? "person" : "people"} (${result.revoked} session${result.revoked === 1 ? "" : "s"}).`);
      setSigningOut(false); setSignOutReason("");
    } catch (caught) { setActionError(getApiErrorMessage(caught)); }
    finally { setBusy(false); }
  };
  const changePlan = async () => {
    if (!planChoice) return;
    setBusy(true); setActionError(null);
    try {
      const result = await platformApi.changeInstitutionPlan(id, planChoice);
      setUpdated(result);
      setNotice(`${result.name} is now on the ${planByCode(planChoice)?.name ?? planChoice} plan.`);
      setPlanChoice(null);
    } catch (caught) { setActionError(getApiErrorMessage(caught)); }
    finally { setBusy(false); }
  };
  const exportData = async () => {
    setExporting(true); setActionError(null);
    try { await saveBlob(await platformApi.exportInstitution(id), `ergonx-${(loaded?.code ?? "organisation").toLowerCase()}-export.zip`); }
    catch (caught) { setActionError(getApiErrorMessage(caught)); }
    finally { setExporting(false); }
  };
  if (loading && !data) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Could not load this organization."} onRetry={reload} />;

  const enabledModules = data.modules.filter((module) => module.enabled);
  const members = data.members_by_status;
  const pendingPlan = data.pending_plan_request ? planByCode(data.pending_plan_request.plan) : undefined;
  const chosen = planByCode(planChoice);
  const downgradeLoses = chosen ? enabledModules.filter((module) => !chosen.modules.includes(module.code)) : [];
  const chosenTooSmall = chosen?.maxEmployees != null && data.plan_summary.employee_count > chosen.maxEmployees;

  return (
    <>
      <Link href="/platform/organizations" className="inline-flex items-center gap-2 text-sm font-semibold text-ink-muted hover:text-ink-strong"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All organizations</Link>
      <section className={`${platformCard} flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7`}>
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={data.name} size="lg" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-primary-ink">Organization</p>
            <h1 className="mt-1 flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight text-ink-strong">{data.name}{data.is_active ? <Badge tone="success">Active</Badge> : <Badge tone="danger">Suspended</Badge>}</h1>
            <p className="mt-1 text-sm text-ink-muted">{data.code} · {countryName(data.country_code)} · joined {formatDate(data.created_at)}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" leadingIcon={<Download className="h-4 w-4" />} loading={exporting} loadingLabel="Preparing…" onClick={() => void exportData()}>Export data</Button>
          <Button variant="secondary" leadingIcon={<LogOut className="h-4 w-4" />} onClick={() => { setActionError(null); setSigningOut(true); }}>Sign out everyone</Button>
          {data.is_active
            ? <Button variant="danger" leadingIcon={<Ban className="h-4 w-4" />} onClick={() => { setActionError(null); setSuspending(true); }}>Suspend organization</Button>
            : <Button leadingIcon={<PlayCircle className="h-4 w-4" />} onClick={() => { setActionError(null); setReactivating(true); }}>Reactivate</Button>}
        </div>
      </section>

      {actionError && !suspending && !signingOut && <Alert tone="danger" title="That didn't work">{actionError}</Alert>}
      {notice && <Alert tone="success" onDismiss={() => setNotice(null)}>{notice}</Alert>}
      {!data.is_active && (
        <Alert tone="danger" title={`Suspended ${formatDateTime(data.suspended_at)}`}>
          <p>Nobody in this organization can sign in or use ErgonX until it is reactivated. Their data is kept.</p>
          {data.suspension_reason && <p className="mt-1"><span className="font-semibold">Reason:</span> {data.suspension_reason}</p>}
        </Alert>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Organization summary">
        <StatTile label="Active users" value={data.member_count} icon={UsersRound} tone="sky" hint={members.INVITED ? `${members.INVITED} invited` : undefined} />
        <StatTile label="Employees" value={data.employee_count} icon={Building2} tone="violet" />
        <StatTile label="Setup" value={onboardingLabel[data.onboarding_status] ?? data.onboarding_status} icon={LayoutGrid} tone="amber" />
        <StatTile label="Last sign-in" value={formatRelative(data.last_sign_in_at)} icon={History} tone="emerald" />
      </section>

      {pendingPlan && data.pending_plan_request && (
        <Alert tone="info" title={`Asked for the ${pendingPlan.name} plan`}>
          <p>Requested {formatDateTime(data.pending_plan_request.requested_at)}. Choose {pendingPlan.name} below once it is agreed.</p>
        </Alert>
      )}

      <PlatformCard eyebrow="Billing" title="Plan" icon={Gem} description={`${data.plan_summary.employee_count} of ${data.plan_summary.max_employees ?? "unlimited"} employee seats used.`}>
        <div className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Plan">
          {PLANS.map((plan) => {
            const current = plan.code === data.plan;
            return (
              <button
                key={plan.code}
                type="button"
                role="radio"
                aria-checked={current}
                disabled={current || busy}
                onClick={() => { setActionError(null); setPlanChoice(plan.code); }}
                className={cx(
                  "rounded-xl border p-4 text-left transition-colors",
                  current ? "border-primary bg-primary-soft" : "border-line hover:border-primary/50 hover:bg-surface-hover",
                  pendingPlan?.code === plan.code && !current && "border-info",
                )}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink-strong">{plan.name}</span>
                  {current ? <Badge size="sm" tone="brand">Current</Badge> : pendingPlan?.code === plan.code ? <Badge size="sm" tone="info">Requested</Badge> : null}
                </span>
                <span className="mt-1 block text-caption text-ink-muted">{plan.maxEmployees === null ? "Unlimited employees" : `Up to ${plan.maxEmployees} employees`} · {plan.modules.length} modules</span>
              </button>
            );
          })}
        </div>
      </PlatformCard>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <PlatformCard eyebrow="Profile" title="Organization details" icon={Building2}>
          <SummaryList items={[
            { label: "Type", value: data.institution_type.charAt(0) + data.institution_type.slice(1).toLowerCase() },
            { label: "Contact email", value: data.email || "—" },
            { label: "Phone", value: data.phone || "—" },
            { label: "Time zone", value: data.timezone },
            { label: "Currency", value: data.default_currency },
            { label: "Users by status", value: `${members.ACTIVE} active · ${members.INVITED} invited · ${members.SUSPENDED} suspended · ${members.INACTIVE} inactive` },
          ]} />
        </PlatformCard>
        <PlatformCard eyebrow="Configuration" title="Modules" description={`${enabledModules.length} of ${data.modules.length} switched on by the organization.`} icon={LayoutGrid}>
          <ul className="flex flex-wrap gap-2">
            {data.modules.map((module) => (
              <li key={module.code}><Badge tone={module.enabled ? "brand" : "neutral"}>{module.name}{module.enabled ? "" : " · off"}</Badge></li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line-soft pt-4">
            <h3 className="flex items-center gap-2 text-support font-semibold text-ink-strong"><MailCheck className="h-4 w-4 text-ink-muted" aria-hidden="true" />How they joined</h3>
            {data.origin_invitation ? (
              <p className="mt-1 text-support text-ink-muted">
                Invited as <span className="font-semibold text-ink-strong">{data.origin_invitation.email}</span> by {data.origin_invitation.invited_by_email ?? "a platform administrator"} on {formatDate(data.origin_invitation.created_at)}; accepted {formatDate(data.origin_invitation.accepted_at)}.
              </p>
            ) : (
              <p className="mt-1 text-support text-ink-muted">No platform invitation on record. The organization was created before invitations were tracked, or by a data import.</p>
            )}
          </div>
        </PlatformCard>
      </div>

      <DataTable<Administrator>
        className={platformTable}
        caption="Institution Admins"
        rows={data.administrators}
        rowKey={(admin) => admin.email}
        minWidth={640}
        toolbar={<SectionTitle eyebrow="Access" title="Institution Admins" />}
        empty={{ title: "No administrators", description: "This organization has no active Institution Admin. Its users cannot change settings or invite anyone.", icon: ShieldCheck }}
        columns={[
          { key: "name", header: "Name", cell: (admin) => <span><span className="block font-semibold text-ink-strong">{admin.name}</span><span className="block text-caption text-ink-muted">{admin.email}</span></span> },
          { key: "status", header: "Status", cell: (admin) => <Badge size="sm" tone={admin.status === "ACTIVE" ? "success" : admin.status === "INVITED" ? "info" : "warning"}>{admin.status.charAt(0) + admin.status.slice(1).toLowerCase()}</Badge> },
          { key: "mfa", header: "Two-step sign-in", cell: (admin) => admin.mfa_enabled ? <Badge size="sm" tone="success" icon={KeyRound}>On</Badge> : <Badge size="sm" tone="warning">Off</Badge> },
          { key: "login", header: "Last sign-in", cell: (admin) => formatRelative(admin.last_login) },
        ]}
      />

      <PlatformCard eyebrow="Activity" title="Platform activity" icon={History} actions={<Link className="text-support font-semibold text-primary-ink hover:underline" href={`/platform/audit?institution=${data.id}`}>View all</Link>}>
        {data.recent_events.length === 0 ? (
          <p className="text-support text-ink-muted">No platform actions recorded yet.</p>
        ) : (
          <ol className="divide-y divide-line-soft">
            {data.recent_events.map((event) => (
              <li key={event.id} className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between">
                <span>
                  <span className="font-semibold text-ink-strong">{auditActionLabel(event.action)}</span>
                  {typeof event.metadata.reason === "string" && event.metadata.reason && <span className="text-ink-muted"> — {event.metadata.reason}</span>}
                </span>
                <span className="text-caption text-ink-muted">{event.actor_email ?? "System"} · {formatDateTime(event.created_at)}</span>
              </li>
            ))}
          </ol>
        )}
      </PlatformCard>

      <Dialog
        open={suspending}
        onClose={() => { if (!busy) setSuspending(false); }}
        dismissible={!busy}
        size="sm"
        title={`Suspend ${data.name}?`}
        description="Everyone in this organization loses access to ErgonX immediately, until you reactivate it. No data is deleted."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSuspending(false)} disabled={busy}>Cancel</Button>
            <Button variant="danger" onClick={() => void suspend()} loading={busy} loadingLabel="Suspending…" disabled={!reason.trim()}>Suspend organization</Button>
          </>
        }
      >
        {actionError && <Alert tone="danger" className="mb-4">{actionError}</Alert>}
        <Field label="Reason" helper="Recorded in the platform audit log and shown on this page.">
          <Textarea required rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. Subscription unpaid since August" maxLength={1000} />
        </Field>
      </Dialog>

      <Dialog
        open={signingOut}
        onClose={() => { if (!busy) setSigningOut(false); }}
        dismissible={!busy}
        size="sm"
        title={`Sign out everyone in ${data.name}?`}
        description="Every member's signed-in sessions end now, on every device. They can sign in again with their passwords. Use this when accounts may be compromised."
        footer={
          <>
            <Button variant="secondary" onClick={() => setSigningOut(false)} disabled={busy}>Cancel</Button>
            <Button variant="danger" onClick={() => void signOutEveryone()} loading={busy} loadingLabel="Signing out…" disabled={!signOutReason.trim()}>Sign out everyone</Button>
          </>
        }
      >
        {actionError && <Alert tone="danger" className="mb-4">{actionError}</Alert>}
        <Field label="Reason" helper="Recorded in the platform audit log.">
          <Textarea required rows={3} value={signOutReason} onChange={(event) => setSignOutReason(event.target.value)} placeholder="e.g. Suspected leak of an administrator password" maxLength={1000} />
        </Field>
      </Dialog>

      <ConfirmDialog
        open={chosen !== undefined}
        loading={busy}
        tone={downgradeLoses.length || chosenTooSmall ? "warning" : "neutral"}
        title={`Move ${data.name} to ${chosen?.name ?? ""}?`}
        description={
          planRank(planChoice) > planRank(data.plan)
            ? `The ${chosen?.name ?? ""} modules become available for the organization to switch on.`
            : "The organization keeps its data, but loses what the smaller plan does not include."
        }
        consequence={[
          downgradeLoses.length ? `Switched off now: ${downgradeLoses.map((module) => MODULE_LABELS[module.code] ?? module.name).join(", ")}.` : "",
          chosenTooSmall ? `They have ${data.plan_summary.employee_count} employees, over this plan's ${chosen?.maxEmployees}; existing employees stay, but no more can be added.` : "",
        ].filter(Boolean).join(" ") || undefined}
        confirmLabel="Change plan"
        onConfirm={() => void changePlan()}
        onCancel={() => setPlanChoice(null)}
      />

      <ConfirmDialog
        open={reactivating}
        loading={busy}
        title={`Reactivate ${data.name}?`}
        description="Its users can sign in again straight away."
        confirmLabel="Reactivate"
        onConfirm={() => void reactivate()}
        onCancel={() => setReactivating(false)}
      />
    </>
  );
}
