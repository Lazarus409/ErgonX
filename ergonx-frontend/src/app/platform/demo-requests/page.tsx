"use client";

import { useCallback, useMemo, useState } from "react";
import { Check, Mail, Presentation, X } from "lucide-react";

import { SectionTitle, platformTable } from "@/components/platform/ui";
import Alert from "@/components/ui/Alert";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { authApi, getApiErrorMessage } from "@/lib/api";
import type { DemoInterest, DemoRequest } from "@/lib/api/auth";
import { formatDateTime } from "@/lib/format";
import { useApiResource } from "@/lib/useApiResource";

type Filter = "OPEN" | "ALL";

const STATUS_TONE: Record<DemoRequest["status"], BadgeTone> = { NEW: "warning", CONTACTED: "info", CLOSED: "neutral" };
const STATUS_LABEL: Record<DemoRequest["status"], string> = { NEW: "New", CONTACTED: "Contacted", CLOSED: "Closed" };
const INTEREST_LABEL: Record<DemoInterest, string> = {
  PEOPLE: "People & HR", LEAVE_ATTENDANCE: "Leave & attendance", PAYROLL: "Payroll", ACCOUNTING: "Accounting",
  PROCUREMENT: "Procurement", RECRUITMENT: "Recruitment", PERFORMANCE: "Performance & training", ASSISTANT: "Ask ErgonX",
};

function countryName(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** Demo requests from the landing page. Asking for a demo never creates an invitation. */
export default function DemoRequestsPage() {
  const load = useCallback(() => authApi.listDemoRequests(), []);
  const { data, loading, error, reload } = useApiResource(load);
  const [filter, setFilter] = useState<Filter>("OPEN");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const open = useMemo(() => (data ?? []).filter((item) => item.status !== "CLOSED"), [data]);
  const fresh = open.filter((item) => item.status === "NEW").length;
  const rows = data ? (filter === "OPEN" ? open : data) : undefined;

  const setStatus = async (item: DemoRequest, status: DemoRequest["status"]) => {
    setBusyId(item.id);
    setActionError(null);
    try {
      await authApi.setDemoRequestStatus(item.id, status);
      reload();
    } catch (caught) {
      setActionError(getApiErrorMessage(caught));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      {actionError && <Alert tone="danger" title="Could not update the request" className="mb-4">{actionError}</Alert>}
      <DataTable<DemoRequest>
        className={platformTable}
        caption="Demo requests"
        rows={rows}
        loading={loading && !data}
        error={error}
        onRetry={reload}
        rowKey={(item) => item.id}
        minWidth={960}
        toolbar={
          <SectionTitle
            eyebrow="Landing page"
            title={<span className="flex items-center gap-2">Demo requests{fresh > 0 && <Badge size="sm" tone="warning">{fresh} new</Badge>}</span>}
            meta={<SegmentedControl<Filter> label="Filter demo requests" value={filter} onChange={setFilter} options={[{ value: "OPEN", label: "Open" }, { value: "ALL", label: "All" }]} />}
          />
        }
        empty={{ title: filter === "OPEN" ? "No open demo requests" : "No demo requests yet", description: "Requests from the landing page's Request demo form appear here.", icon: Presentation }}
        columns={[
          {
            key: "organization",
            header: "Organisation",
            sortValue: (item) => item.organization_name,
            cell: (item) => (
              <span className="block max-w-xs">
                <span className="block font-semibold text-ink-strong">{item.organization_name}</span>
                <span className="block text-caption text-ink-muted">{countryName(item.country_code)} · {item.employee_count.replace("-", "–")} employees</span>
                {item.interests.length > 0 && (
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {item.interests.map((interest) => <Badge key={interest} size="sm" tone="neutral">{INTEREST_LABEL[interest] ?? interest}</Badge>)}
                  </span>
                )}
                {item.message && <span className="mt-1 line-clamp-2 block text-caption text-ink-muted" title={item.message}>“{item.message}”</span>}
              </span>
            ),
          },
          {
            key: "contact",
            header: "Contact",
            sortValue: (item) => `${item.first_name} ${item.last_name}`,
            cell: (item) => (
              <span className="flex items-center gap-3">
                <Avatar name={`${item.first_name} ${item.last_name}`} size="sm" />
                <span className="min-w-0">
                  <span className="block font-semibold text-ink-strong">{item.first_name} {item.last_name}<span className="font-normal text-ink-muted"> · {item.job_title}</span></span>
                  <a href={`mailto:${item.email}`} className="block text-caption text-primary-ink hover:underline">{item.email}</a>
                  <a href={`tel:${item.phone.replace(/\s+/g, "")}`} className="block text-caption text-ink-muted hover:underline">{item.phone}</a>
                </span>
              </span>
            ),
          },
          { key: "received", header: "Received", hideBelow: "lg", sortValue: (item) => item.created_at, cell: (item) => formatDateTime(item.created_at) },
          {
            key: "status",
            header: "Status",
            cell: (item) => (
              <span>
                <Badge size="sm" tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</Badge>
                {item.handled_by_email && <span className="mt-1 block text-caption text-ink-muted">by {item.handled_by_email}</span>}
              </span>
            ),
          },
          {
            key: "actions",
            header: <span className="sr-only">Actions</span>,
            cell: (item) => (
              <span className="flex justify-end gap-2">
                {item.status === "NEW" && (
                  <Button size="sm" leadingIcon={<Mail className="h-4 w-4" />} loading={busyId === item.id} onClick={() => void setStatus(item, "CONTACTED")}>Mark contacted</Button>
                )}
                {item.status !== "CLOSED" ? (
                  <Button size="sm" variant="secondary" leadingIcon={<Check className="h-4 w-4" />} disabled={busyId === item.id} onClick={() => void setStatus(item, "CLOSED")}>Close</Button>
                ) : (
                  <Button size="sm" variant="secondary" leadingIcon={<X className="h-4 w-4" />} disabled={busyId === item.id} onClick={() => void setStatus(item, "NEW")}>Reopen</Button>
                )}
              </span>
            ),
          },
        ]}
      />
    </>
  );
}
