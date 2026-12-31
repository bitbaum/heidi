"use client";

import { useActionState } from "react";
import type { AdminLang } from "@/lib/i18n/admin-lang";
import { sharingWords } from "@/lib/i18n/dictionaries/metrics-board";
import { shareAction, type ShareState } from "./share-action";

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-60";
const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const CHOICE = "flex min-h-11 cursor-pointer items-start gap-3 rounded-control border border-border-subtle px-3 py-2 has-[:checked]:border-fg-primary";

/** The form, and the key it made, shown once with the request that uses it. */
export function ShareForm({ locale, lang, lenses, endpoint }: { locale: string; lang: AdminLang; lenses: { id: string; title: string; reader: string }[]; endpoint: string }) {
  // Looked up here: some of these words are functions, which a server page cannot hand to the browser.
  const words = sharingWords(lang);
  const [state, action, pending] = useActionState<ShareState, FormData>(shareAction, { key: null, error: false });
  return (
    <div className="grid gap-6">
      <form action={action} className="grid gap-5">
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm text-fg-secondary">
          {words.who}
          <input name="label" maxLength={80} autoComplete="off" required className={FIELD} aria-describedby="who-hint" />
          <span id="who-hint" className="mt-1 block text-xs">
            {words.whoHint}
          </span>
        </label>
        <fieldset className="m-0 grid gap-2 border-0 p-0">
          <legend className="mb-1 text-sm text-fg-secondary">{words.sees}</legend>
          {lenses.map((l, i) => (
            <label key={l.id} className={CHOICE}>
              <input type="radio" name="lens" value={l.id} defaultChecked={i === 0} className="mt-1" required />
              <span>
                <span className="block font-medium text-fg-primary">{l.title}</span>
                <span className="block text-sm text-fg-secondary">{l.reader}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset className="m-0 flex flex-wrap gap-2 border-0 p-0">
          <legend className="mb-1 text-sm text-fg-secondary">{words.lasts}</legend>
          {(["30", "90", "365", "never"] as const).map((d) => (
            <label key={d} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border-subtle px-3 has-[:checked]:border-fg-primary">
              <input type="radio" name="days" value={d} defaultChecked={d === "90"} />
              {d === "never" ? words.never : words.days(Number(d))}
            </label>
          ))}
        </fieldset>
        <div>
          <button className={PRIMARY} disabled={pending}>
            {pending ? words.making : words.make}
          </button>
        </div>
      </form>
      <div aria-live="polite">
        {state.error ? (
          <p role="alert" className="m-0 text-sm text-danger">
            {words.error}
          </p>
        ) : null}
        {state.key ? (
          <section className="grid gap-3 rounded border border-fg-primary p-4">
            <h4 className="m-0 text-base font-semibold text-fg-primary">{words.madeTitle}</h4>
            <p className="m-0 text-sm text-fg-secondary">{words.madeLead}</p>
            <code className="block select-all break-all rounded-control bg-surface-sunk p-3 font-mono text-sm text-fg-primary">{state.key}</code>
            <p className="m-0 text-sm text-fg-secondary">{words.tryIt}</p>
            <pre className="m-0 overflow-x-auto whitespace-pre-wrap break-all rounded-control bg-surface-sunk p-3 font-mono text-xs text-fg-primary">{`curl -H "Authorization: Bearer ${state.key}" ${endpoint}`}</pre>
          </section>
        ) : null}
      </div>
    </div>
  );
}
