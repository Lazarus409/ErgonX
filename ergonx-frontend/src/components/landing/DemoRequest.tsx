"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { CheckCircle2, Lock } from "lucide-react";

import Alert from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Dialog } from "@/components/ui/Overlay";
import { authApi, getApiErrorMessage, isApiRequestError } from "@/lib/api";
import type { DemoEmployeeCount, DemoInterest } from "@/lib/api/auth";
import { cx } from "@/lib/cx";
import { Accent } from "./shared";

/*
 * "Request demo": a short form in a dialog, separate from requesting an
 * invitation. It asks who is asking and what they want to see, then hands the
 * request to the ErgonX team in the platform console. Opens from the landing
 * page's buttons, or straight away when the page is visited at /#demo.
 */

// Every country with a two-letter code, by name; Ghana (the default) first.
const NOT_COUNTRIES = new Set(["EU", "EZ", "UN", "QO", "XA", "XB", "ZZ"]);
function countryList(): Array<[string, string]> {
  let names: Intl.DisplayNames;
  try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch { return [["GH", "Ghana"]]; }
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const all: Array<[string, string]> = [];
  for (const a of letters) for (const b of letters) {
    const code = a + b;
    const name = NOT_COUNTRIES.has(code) ? undefined : names.of(code);
    if (name && name !== code && !name.startsWith("Unknown")) all.push([code, name]);
  }
  all.sort((x, y) => x[1].localeCompare(y[1]));
  return [["GH", "Ghana"], ...all.filter(([code]) => code !== "GH")];
}
const COUNTRIES = countryList();
const COUNTS: DemoEmployeeCount[] = ["1-24", "25-75", "76-150", "151-300", "301-500", "501+"];
const INTERESTS: Array<[DemoInterest, string]> = [
  ["PEOPLE", "People & HR records"], ["LEAVE_ATTENDANCE", "Leave & attendance"], ["PAYROLL", "Payroll"], ["ACCOUNTING", "Accounting"],
  ["PROCUREMENT", "Procurement"], ["RECRUITMENT", "Recruitment"], ["PERFORMANCE", "Performance & training"], ["ASSISTANT", "Ask ErgonX"],
];

type Form = {
  first_name: string; last_name: string; email: string; job_title: string; organization_name: string; phone: string;
  employee_count: string; country_code: string; interests: DemoInterest[]; message: string; website: string;
};
type Name = keyof Form;
const EMPTY: Form = { first_name: "", last_name: "", email: "", job_title: "", organization_name: "", phone: "", employee_count: "", country_code: "GH", interests: [], message: "", website: "" };
const REQUIRED: Array<[Name, string]> = [
  ["first_name", "Enter your first name."], ["last_name", "Enter your last name."], ["email", "Enter your work email."], ["job_title", "Enter your job title."],
  ["organization_name", "Enter your organisation's name."], ["phone", "Enter a phone number."], ["employee_count", "Choose how many people work there."],
];

type Preset = (interests: DemoInterest[]) => void;

export function DemoRequestDialog({ open, onClose, presetRef }: { open: boolean; onClose: () => void; presetRef?: RefObject<Preset | null> }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<{ name: string; email: string } | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  // The form scrolls inside the dialog; bring a submit error into view.
  useEffect(() => {
    if (formError) errorRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [formError]);

  const update = <K extends Name>(name: K, value: Form[K]) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };
  // Lets the page tick modules before opening (from the hero tiles or a module card).
  useEffect(() => {
    if (!presetRef) return;
    presetRef.current = (interests) => setForm((current) => ({ ...current, interests: [...new Set([...current.interests, ...interests])] }));
    return () => { presetRef.current = null; };
  }, [presetRef]);

  const toggleInterest = (value: DemoInterest) =>
    update("interests", form.interests.includes(value) ? form.interests.filter((item) => item !== value) : [...form.interests, value]);

  const close = () => {
    if (submitting) return;
    onClose();
    // Start fresh next time once a request has gone through.
    if (sent) { setSent(null); setForm(EMPTY); }
    setFormError(null);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<Name, string>> = {};
    for (const [name, message] of REQUIRED) if (!String(form[name]).trim()) next[name] = message;
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    setErrors(next);
    if (Object.keys(next).length) {
      setFormError(null);
      // Take the visitor to the first field that needs attention.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[role="dialog"] [aria-invalid="true"]')?.focus());
      return;
    }

    setSubmitting(true); setFormError(null);
    try {
      await authApi.submitDemoRequest({
        first_name: form.first_name.trim(), last_name: form.last_name.trim(), email: form.email.trim(), job_title: form.job_title.trim(),
        organization_name: form.organization_name.trim(), phone: form.phone.trim(), employee_count: form.employee_count as DemoEmployeeCount,
        country_code: form.country_code, interests: form.interests, message: form.message.trim(), website: form.website,
      });
      setSent({ name: form.first_name.trim(), email: form.email.trim() });
    } catch (caught) {
      if (isApiRequestError(caught) && caught.status === 429) {
        setFormError("Too many requests from this network. Please try again in an hour.");
      } else if (isApiRequestError(caught) && caught.fieldErrors) {
        const server: Partial<Record<Name, string>> = {};
        for (const name of Object.keys(EMPTY) as Name[]) { const message = caught.fieldError(name); if (message) server[name] = message; }
        setErrors(server);
        setFormError(Object.keys(server).length ? "Please correct the highlighted fields." : getApiErrorMessage(caught));
      } else {
        setFormError(getApiErrorMessage(caught));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <Dialog open={open} onClose={close} title="Demo request received" size="md">
        <div className="pb-2" role="status">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success" aria-hidden="true"><CheckCircle2 className="h-6 w-6" /></span>
          <p className="mt-4 text-base text-ink-strong">Thanks, {sent.name}. Someone from ErgonX will contact you at <span className="font-semibold">{sent.email}</span> to agree a time.</p>
          <ol className="mt-5 space-y-3">
            {[
              "We get in touch to agree a time that suits you.",
              "A live walkthrough with your questions, built around the modules you chose.",
              "When you're ready, choose a plan and request an invitation to set up your organisation.",
            ].map((step, index) => (
              <li key={step} className="flex gap-3 text-support text-ink-muted">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-caption font-bold text-primary-ink">{index + 1}</span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex justify-end"><Button variant="strong" onClick={close}>Done</Button></div>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={close} heading="showcase" title={<>See ErgonX <Accent>in action</Accent></>} description="Just complete the form below." size="lg">
      <form onSubmit={submit} noValidate className="pb-2">
        <div ref={errorRef} className="scroll-mt-4">{formError && <Alert tone="danger" title="Request not sent" className="mb-5">{formError}</Alert>}</div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" required error={errors.first_name}><Input value={form.first_name} maxLength={80} autoComplete="given-name" onChange={(e) => update("first_name", e.target.value)} /></Field>
          <Field label="Last name" required error={errors.last_name}><Input value={form.last_name} maxLength={80} autoComplete="family-name" onChange={(e) => update("last_name", e.target.value)} /></Field>
          <Field label="Work email" required error={errors.email} className="sm:col-span-2"><Input type="email" value={form.email} autoComplete="email" onChange={(e) => update("email", e.target.value)} placeholder="name@organisation.com" /></Field>
          <Field label="Job title" required error={errors.job_title}><Input value={form.job_title} maxLength={120} autoComplete="organization-title" onChange={(e) => update("job_title", e.target.value)} /></Field>
          <Field label="Organisation name" required error={errors.organization_name}><Input value={form.organization_name} maxLength={200} autoComplete="organization" onChange={(e) => update("organization_name", e.target.value)} /></Field>
          <Field label="Phone number" required error={errors.phone}><Input type="tel" value={form.phone} maxLength={40} autoComplete="tel" onChange={(e) => update("phone", e.target.value)} placeholder="+233 20 123 4567" /></Field>
          <Field label="Number of employees" required error={errors.employee_count}>
            <Select value={form.employee_count} onChange={(e) => update("employee_count", e.target.value)}>
              <option value="">Select…</option>
              {COUNTS.map((count) => <option key={count} value={count}>{count.replace("-", "–")}</option>)}
            </Select>
          </Field>
          <Field label="Country" required error={errors.country_code} className="sm:col-span-2">
            <Select value={form.country_code} onChange={(e) => update("country_code", e.target.value)}>
              {COUNTRIES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </Select>
          </Field>
        </div>

        <fieldset className="mt-5">
          <legend className="text-support font-semibold text-ink-strong">What would you like to see? <span className="font-normal text-ink-subtle">(optional)</span></legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTERESTS.map(([value, label]) => {
              const on = form.interests.includes(value);
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(value)}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-caption font-semibold transition-colors",
                    on ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink-strong",
                  )}
                >
                  {on && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}{label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <Field label="Anything we should know?" optional className="mt-5"><Textarea rows={3} maxLength={2000} value={form.message} onChange={(e) => update("message", e.target.value)} /></Field>

        {/* Honeypot: hidden from people, filled in by bots. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} /></label>
        </div>

        <p className="mt-5 flex gap-2 text-caption leading-relaxed text-ink-muted">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          We use these details only to arrange your demo, and handle them under Ghana&apos;s Data Protection Act, 2012.
        </p>
        <Button type="submit" variant="strong" size="lg" block loading={submitting} loadingLabel="Sending…" className="mt-4">Request my demo</Button>
      </form>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */
/* One dialog for the whole page; any button can open it, with modules ticked */
/* -------------------------------------------------------------------------- */

type OpenDemo = (interests?: DemoInterest[]) => void;
const DemoContext = createContext<OpenDemo | null>(null);

/** Hosts the single Request demo dialog; also opens it on arrival at /#demo. */
export function DemoRequestProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const presetRef = useRef<Preset | null>(null);

  useEffect(() => {
    const fromHash = () => { if (window.location.hash === "#demo") setOpen(true); };
    // Deferred so the first render matches the server's.
    const id = window.setTimeout(fromHash, 0);
    window.addEventListener("hashchange", fromHash);
    return () => { window.clearTimeout(id); window.removeEventListener("hashchange", fromHash); };
  }, []);

  const openDemo = useCallback<OpenDemo>((interests) => {
    if (interests?.length) presetRef.current?.(interests);
    setOpen(true);
  }, []);

  const close = () => {
    setOpen(false);
    if (window.location.hash === "#demo") history.replaceState(null, "", window.location.pathname + window.location.search);
  };

  const value = useMemo(() => openDemo, [openDemo]);
  return (
    <DemoContext.Provider value={value}>
      {children}
      <DemoRequestDialog open={open} onClose={close} presetRef={presetRef} />
    </DemoContext.Provider>
  );
}

export function useDemoRequest(): OpenDemo {
  const open = useContext(DemoContext);
  if (!open) throw new Error("useDemoRequest must be used inside DemoRequestProvider.");
  return open;
}

/** A button that opens the Request demo dialog, optionally with modules already ticked. */
export function DemoRequestButton({ className, children, interests }: { className?: string; children: ReactNode; interests?: DemoInterest[] }) {
  const openDemo = useDemoRequest();
  return <button type="button" onClick={() => openDemo(interests)} className={className}>{children}</button>;
}
