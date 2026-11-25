"use client";

import { useId, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { CONFIRMED_PARAM, EMAIL_MAX, INTEREST_ROUTE, PLANNED_LANGUAGES, REGION_MAX, type PlannedLanguageId } from "@/lib/config/languages";

const FIELD = "min-h-12 w-full rounded-control border border-border-subtle bg-surface-card px-3 text-base text-fg-primary focus:border-border-strong";
const LABEL = "mb-1.5 block text-sm font-medium text-fg-primary";

/** The address does not change under a mounted form, so there is nothing to subscribe to. */
const noSubscription = () => () => undefined;

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done"; language: PlannedLanguageId; confirm: boolean } | { kind: "error"; message: string };

/**
 * "Tell me when this language is ready."
 *
 * Three fields and a consent that is not pre-ticked. What is stored and why is
 * said in the consent line itself and linked to the privacy page; the route
 * (`/api/languages/interest`) refuses a request without it.
 *
 * DOUBLE OPT-IN where the deployment can send mail: the form then says a
 * mail with a link is on its way, and a visit back from that link says the
 * wish is confirmed. Without mail it says no mail will come, rather than
 * letting somebody wait for one. See `lib/domain/languages/interest.ts`.
 */
export function NotifyForm({
  t,
  names,
  locale,
  initial,
  privacyHref,
}: {
  t: Dictionary["languages"]["form"];
  /** Each planned language in the reader's own language, by id. */
  names: Record<PlannedLanguageId, string>;
  locale: Locale;
  initial: PlannedLanguageId;
  privacyHref: string;
}) {
  const id = useId();
  const [language, setLanguage] = useState<PlannedLanguageId>(initial);
  const [email, setEmail] = useState("");
  const [region, setRegion] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<State>({ kind: "idle" });
  // Read from the address without a state of its own: null on the server and
  // on every ordinary visit.
  const returned = useSyncExternalStore(
    noSubscription,
    () => new URLSearchParams(window.location.search).get(CONFIRMED_PARAM),
    () => null,
  );

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!consent) return setState({ kind: "error", message: t.errorConsent });
    setState({ kind: "sending" });
    try {
      const response = await fetch(INTEREST_ROUTE, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, language, region, locale, consent: true }),
      });
      if (response.ok) {
        // `confirm` says a mail with a link is on its way; without mail the wish is kept as typed.
        const body = (await response.json().catch(() => null)) as { confirm?: unknown } | null;
        return setState({ kind: "done", language, confirm: body?.confirm === true });
      }
      // By status, never by the server's words: the form can only send a
      // wrong address (400) — the language and the consent are constrained here.
      const message = response.status === 429 ? t.errorMany : response.status === 400 ? t.errorEmail : t.errorLater;
      setState({ kind: "error", message });
    } catch {
      setState({ kind: "error", message: t.errorLater });
    }
  }

  // Back from the link in the confirmation mail (`/api/languages/confirm`).
  if (state.kind === "idle" && returned) {
    return (
      <p role="status" className="card mb-0 p-5 text-base leading-relaxed text-fg-primary">
        {returned === "ok" && <span aria-hidden="true">✓ </span>}
        {returned === "ok" ? t.confirmed : t.confirmExpired}
      </p>
    );
  }

  if (state.kind === "done") {
    return (
      <p role="status" className="card mb-0 p-5 text-base leading-relaxed text-fg-primary">
        <span aria-hidden="true">✓ </span>
        {fill(state.confirm ? t.doneConfirm : t.done, { language: names[state.language] })}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="card flex flex-col gap-5 p-5 sm:p-6">
      <div>
        <label htmlFor={`${id}-language`} className={LABEL}>
          {t.language}
        </label>
        <select id={`${id}-language`} value={language} onChange={(e) => setLanguage(e.target.value as PlannedLanguageId)} className={FIELD}>
          {PLANNED_LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {names[l.id]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-email`} className={LABEL}>
          {t.email}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          maxLength={EMAIL_MAX}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={FIELD}
        />
      </div>
      <div>
        <label htmlFor={`${id}-region`} className={LABEL}>
          {t.region}
        </label>
        <input
          id={`${id}-region`}
          type="text"
          autoComplete="address-level1"
          maxLength={REGION_MAX}
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          aria-describedby={`${id}-region-hint`}
          className={FIELD}
        />
        <p id={`${id}-region-hint`} className="mb-0 mt-1.5 text-sm text-fg-muted">
          {t.regionHint}
        </p>
      </div>
      <label className="flex min-h-11 items-start gap-3 text-sm leading-relaxed text-fg-secondary">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-action)]"
        />
        <span className="min-w-0">
          {t.consent}{" "}
          <Link href={privacyHref} className="text-link underline underline-offset-4 hover:text-accent">
            {t.privacy}
          </Link>
        </span>
      </label>
      {state.kind === "error" && (
        <p role="alert" className="mb-0 text-sm font-medium text-danger">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={state.kind === "sending"}
        className="flex min-h-14 items-center justify-between rounded-control bg-action px-6 text-lg font-semibold text-on-action hover:opacity-90 disabled:opacity-60"
      >
        {t.submit}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
