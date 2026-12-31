"use client";

import { useActionState } from "react";
import type { AdminLang } from "@/lib/i18n/admin-lang";
import { explainWords } from "@/lib/i18n/dictionaries/metrics";
import { explainAction, type ExplainState } from "./explain-action";

const PRIMARY = "inline-flex min-h-11 items-center rounded-control bg-action px-5 text-sm font-semibold text-on-action hover:opacity-90 disabled:opacity-60";

/** The button and what came back: a checked explanation, or the facts alone with why. */
export function ExplainMonth({ locale, lang }: { locale: string; lang: AdminLang }) {
  // Looked up here: some of these words are functions, which a server page cannot hand to the browser.
  const words = explainWords(lang);
  const [state, action, pending] = useActionState<ExplainState, FormData>(explainAction, { result: null, error: false });
  const result = state.result;
  return (
    <section className="rounded border border-border-subtle p-4" aria-live="polite">
      <form action={action} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="locale" value={locale} />
        <button className={PRIMARY} disabled={pending}>
          {pending ? words.working : words.button}
        </button>
        <span className="text-sm text-fg-secondary">{words.cost}</span>
      </form>
      {state.error ? (
        <p role="alert" className="mb-0 mt-3 text-sm text-danger">
          {words.error}
        </p>
      ) : null}
      {result ? (
        <div className={`mt-4 grid gap-3 ${pending ? "opacity-60" : ""}`}>
          {result.status === "checked" ? (
            <>
              <div className="whitespace-pre-wrap leading-relaxed text-fg-primary">{result.text}</div>
              <p className="m-0 text-xs text-fg-secondary">✓ {words.checked(result.model)}</p>
            </>
          ) : (
            <p className="m-0 text-fg-primary">{words.factsOnly}</p>
          )}
          {result.rejected.length ? (
            <ul className="m-0 pl-5 text-xs text-fg-secondary">
              {result.rejected.map((r, i) => (
                <li key={i}>{r.model === null ? words.failed : words.rejected(r.model, r.numbers.join(", ") || "–")}</li>
              ))}
            </ul>
          ) : null}
          <details open={result.status !== "checked"}>
            <summary className="cursor-pointer text-sm text-fg-secondary">{words.facts}</summary>
            <ul className="mb-0 mt-2 pl-5 text-sm text-fg-primary">
              {result.briefing.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </details>
        </div>
      ) : null}
    </section>
  );
}
