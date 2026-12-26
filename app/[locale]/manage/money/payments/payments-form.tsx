"use client";

import { useId, useState } from "react";
import type { PlainView, SecretView } from "@/lib/pay/settings";
import type { Step } from "@/lib/pay/stripe-setup";
import type { OperatorWords } from "@/lib/i18n/dictionaries/operator";

/**
 * The «Zahlungen» form: prices, the sales switch, the two Stripe secrets, and
 * «Stripe einrichten». It talks to `/api/owner/pay-settings` and
 * `/api/owner/stripe-setup`; a secret never comes back from either, only
 * whether it is set, its last four characters and test or live.
 */

export type PriceGroup = { tier: string; title: string; fields: { name: string; label: string; kind: "price" | "months"; /** What is charged while nothing is set. */ unset?: string }[] };
type View = { plain: PlainView[]; secrets: SecretView[] };
type Words = OperatorWords["pay"];

const SALES = "HEIDI_SALES_ENABLED";
const INPUT =
  "min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const BUTTON =
  "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const QUIET =
  "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-5 font-medium text-fg-primary hover:border-fg-primary disabled:opacity-60";

/** What the field holds to begin with: only what was saved here. An environment value is the placeholder, so saving does not copy it. */
const savedValues = (view: View) =>
  Object.fromEntries(view.plain.filter((p) => p.name !== SALES).map((p) => [p.name, p.source === "saved" ? p.value : ""]));

function Badge({ children, tone }: { children: React.ReactNode; tone: "test" | "live" | "bad" | "plain" }) {
  const look =
    tone === "test" ? "border-accent text-fg-primary" : tone === "live" ? "border-ok text-fg-primary" : tone === "bad" ? "border-danger text-danger" : "border-border-subtle text-fg-secondary";
  return <span className={`inline-flex items-center rounded-control border px-2 py-0.5 text-xs font-medium ${look}`}>{children}</span>;
}

export function PaymentsForm({ initial, groups, words: w }: { initial: View; groups: PriceGroup[]; words: Words }) {
  const id = useId();
  const [view, setView] = useState<View>(initial);
  const [values, setValues] = useState<Record<string, string>>(() => savedValues(initial));
  const [sales, setSales] = useState(() => initial.plain.find((p) => p.name === SALES)?.value === "1");
  const [secrets, setSecrets] = useState<Record<string, string>>({});
  const [remove, setRemove] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "saved" | "failed">("idle");
  const [setup, setSetup] = useState<{ state: "idle" | "busy" | "done" | "no-key" | "failed"; steps: Step[] }>({ state: "idle", steps: [] });

  const plain = (name: string) => view.plain.find((p) => p.name === name);
  const source = (s: "saved" | "env" | "none") => (s === "saved" ? w.fromSaved : s === "env" ? w.fromEnv : null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (state === "busy") return;
    setState("busy");
    setErrors({});
    try {
      const response = await fetch("/api/owner/pay-settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ values: { ...values, [SALES]: sales ? "1" : "0", ...secrets }, clear: remove }),
      });
      const body = (await response.json().catch(() => null)) as { view?: View; fields?: Record<string, string> } | null;
      if (response.ok && body?.view) {
        setView(body.view);
        setValues(savedValues(body.view));
        setSecrets({});
        setRemove([]);
        setState("saved");
      } else {
        if (body?.fields) setErrors(body.fields);
        setState("failed");
      }
    } catch {
      setState("failed");
    }
  }

  async function runSetup() {
    if (setup.state === "busy") return;
    setSetup({ state: "busy", steps: [] });
    try {
      const response = await fetch("/api/owner/stripe-setup", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
      const body = (await response.json().catch(() => null)) as { steps?: Step[]; error?: string } | null;
      if (response.ok && body?.steps) {
        setSetup({ state: "done", steps: body.steps });
        // The webhook secret it stored shows as set now.
        const next = await fetch("/api/owner/pay-settings").then((r) => (r.ok ? (r.json() as Promise<View>) : null)).catch(() => null);
        if (next) setView(next);
      } else setSetup({ state: body?.error === "no-key" ? "no-key" : "failed", steps: [] });
    } catch {
      setSetup({ state: "failed", steps: [] });
    }
  }

  const key = view.secrets.find((s) => s.name === "STRIPE_SECRET_KEY");

  return (
    <div className="mt-6 flex min-w-0 flex-col gap-8">
      <form onSubmit={save} className="flex min-w-0 flex-col gap-8" data-pay-form="">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 font-heading text-lg font-semibold text-fg-primary">{w.sales}</legend>
          <label className="flex min-h-11 items-center gap-3 text-fg-primary">
            <input type="checkbox" name={SALES} checked={sales} onChange={(e) => setSales(e.target.checked)} className="h-5 w-5" />
            <span>{w.salesOn}</span>
          </label>
          <p className="m-0 text-sm leading-relaxed text-fg-secondary">{w.salesHint}</p>
          {plain(SALES)?.source === "env" && <p className="m-0 mt-1 text-sm text-fg-muted">{w.fromEnv}</p>}
        </fieldset>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 font-heading text-lg font-semibold text-fg-primary">{w.pricesTitle}</legend>
          <p className="m-0 mb-4 text-sm leading-relaxed text-fg-secondary">{w.pricesHint}</p>
          <div className="grid-cols-safe grid gap-6 sm:grid-cols-2">
            {groups.map((group) => (
              <div key={group.tier} className="flex min-w-0 flex-col gap-3" data-pay-tier={group.tier}>
                <h3 className="m-0 font-semibold text-fg-primary">{group.title}</h3>
                {group.fields.map((field) => {
                  const p = plain(field.name);
                  const fieldId = `${id}-${field.name}`;
                  return (
                    <div key={field.name} className="flex min-w-0 flex-col gap-1">
                      <label htmlFor={fieldId} className="text-sm font-medium text-fg-primary">
                        {field.label}
                      </label>
                      <input
                        id={fieldId}
                        name={field.name}
                        inputMode={field.kind === "months" ? "numeric" : "decimal"}
                        autoComplete="off"
                        value={values[field.name] ?? ""}
                        placeholder={p?.source === "env" ? p.value : (field.unset ?? "")}
                        aria-invalid={errors[field.name] ? true : undefined}
                        onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                        className={INPUT}
                      />
                      {p?.source === "env" && <span className="text-xs text-fg-muted">{w.fromEnv}</span>}
                      {errors[field.name] && (
                        <span role="alert" className="text-sm text-danger">
                          {w.invalid[errors[field.name]!] ?? w.invalid.unknown}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-2 font-heading text-lg font-semibold text-fg-primary">{w.keysTitle}</legend>
          <p className="m-0 mb-4 text-sm leading-relaxed text-fg-secondary">{w.keysHint}</p>
          <div className="flex min-w-0 flex-col gap-5">
            {view.secrets.map((secret) => {
              const fieldId = `${id}-${secret.name}`;
              const removing = remove.includes(secret.name);
              return (
                <div key={secret.name} className="flex min-w-0 flex-col gap-1" data-pay-secret={secret.name} data-set={secret.set ? "yes" : "no"}>
                  <label htmlFor={fieldId} className="text-sm font-medium text-fg-primary">
                    {secret.name === "STRIPE_SECRET_KEY" ? w.secretKey : w.webhookSecret}
                  </label>
                  <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-fg-secondary">
                    <span>{secret.set ? `${w.set}${secret.last4 ? `, ${w.endsIn.replace("{last4}", secret.last4)}` : ""}` : w.notSet}</span>
                    {secret.mode && <Badge tone={secret.mode}>{secret.mode === "test" ? w.test : w.live}</Badge>}
                    {source(secret.source) && <Badge tone="plain">{source(secret.source)}</Badge>}
                  </p>
                  <input
                    id={fieldId}
                    name={secret.name}
                    type="password"
                    autoComplete="off"
                    spellCheck={false}
                    value={secrets[secret.name] ?? ""}
                    disabled={removing}
                    aria-invalid={errors[secret.name] ? true : undefined}
                    onChange={(e) => setSecrets((s) => ({ ...s, [secret.name]: e.target.value }))}
                    className={INPUT}
                  />
                  {secret.name === "STRIPE_WEBHOOK_SECRET" && <span className="text-xs text-fg-muted">{w.webhookHint}</span>}
                  {secret.source === "saved" && (
                    <label className="flex min-h-11 items-center gap-3 text-sm text-fg-primary">
                      <input
                        type="checkbox"
                        checked={removing}
                        onChange={(e) => setRemove((r) => (e.target.checked ? [...r, secret.name] : r.filter((n) => n !== secret.name)))}
                        className="h-5 w-5"
                      />
                      <span>{w.remove}</span>
                    </label>
                  )}
                  {errors[secret.name] && (
                    <span role="alert" className="text-sm text-danger">
                      {w.invalid[errors[secret.name]!] ?? w.invalid.unknown}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button type="submit" disabled={state === "busy"} aria-busy={state === "busy"} className={BUTTON}>
            {state === "busy" ? w.saving : w.save}
          </button>
          {state === "saved" && (
            <p role="status" className="m-0 text-sm text-fg-primary">
              {w.saved}
            </p>
          )}
          {state === "failed" && (
            <p role="alert" className="m-0 text-sm text-danger">
              {w.failed}
            </p>
          )}
        </div>
      </form>

      <section className="min-w-0 border-t border-border-subtle pt-6" data-pay-setup={setup.state}>
        <h3 className="m-0 font-heading text-lg font-semibold text-fg-primary">{w.setupTitle}</h3>
        <p className="m-0 mt-2 text-sm leading-relaxed text-fg-secondary">{w.setupLead}</p>
        <button type="button" onClick={runSetup} disabled={setup.state === "busy" || !key?.set} aria-busy={setup.state === "busy"} className={`${QUIET} mt-4`}>
          {setup.state === "busy" ? w.setupBusy : w.setupButton}
        </button>
        {(!key?.set || setup.state === "no-key") && <p className="m-0 mt-2 text-sm text-fg-secondary">{w.setupNoKey}</p>}
        {setup.state === "failed" && (
          <p role="alert" className="m-0 mt-2 text-sm text-danger">
            {w.setupFailed}
          </p>
        )}
        {setup.steps.length > 0 && (
          <ul role="status" className="m-0 mt-4 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {setup.steps.map((step) => (
              <li key={step.id} className="flex min-w-0 flex-col gap-1 py-3" data-step={step.id} data-state={step.state}>
                <span className="flex flex-wrap items-center gap-2 font-medium text-fg-primary">
                  {w.steps[step.id] ?? step.id}
                  <Badge tone={step.state === "failed" ? "bad" : "plain"}>{w.states[step.state] ?? step.state}</Badge>
                </span>
                {/* Stripe's own message when it failed: text nobody on this side wrote. */}
                {step.detail && <span className="wrap-anywhere text-sm text-fg-secondary">{step.detail}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
