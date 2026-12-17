"use client";

import { useActionState } from "react";
import type { CrmWords } from "@/lib/i18n/dictionaries/crm";
import { phoneLabel } from "@/lib/kits/crm/model";
import { IDLE, type QuickState } from "../states";
import { quickAction } from "./quick-action";

const FIELD = "block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";

/**
 * The market's one box: paste a name, a website, a signature, a job ad or
 * rows from a table, press add. What was found is listed with the words it
 * came from; the next step (the first mail) is one tap away. The lifted
 * card is the screen's one thing to do (`globals.css`, DEPTH).
 */
export function QuickAdd({
  words,
  segments,
  locale,
  primary,
  button,
  lifted = true,
}: {
  words: CrmWords;
  segments: { id: string; label: string }[];
  locale: string;
  primary: string;
  button: string;
  /** Off where something else on the screen is the next thing to do. */
  lifted?: boolean;
}) {
  const [state, act, pending] = useActionState<QuickState, FormData>(quickAction, IDLE);
  const q = words.quick;
  return (
    <section aria-labelledby="quick-title" className={`rounded-control bg-surface-card p-4 sm:p-5 ${lifted ? "shadow-lift" : "shadow-card"}`} data-quick-add>
      <h3 id="quick-title" className="m-0 font-heading text-lg font-semibold text-fg-primary">
        {q.title}
      </h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{q.lead}</p>
      <form action={act} className="mt-4 grid gap-3">
        <input type="hidden" name="locale" value={locale} />
        <label className="sr-only" htmlFor="quick-text">
          {q.title}
        </label>
        <textarea
          id="quick-text"
          name="text"
          rows={4}
          required
          placeholder={q.placeholder}
          key={state.status === "added" || state.status === "imported" ? `done-${JSON.stringify(state).length}` : "open"}
          className="block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base text-fg-primary"
        />
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <label className="sr-only" htmlFor="quick-segment">
            {words.segment}
          </label>
          <select id="quick-segment" name="segment" defaultValue={segments[0]?.id} className={FIELD} aria-label={words.segment}>
            {segments.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button name="do" value="add" disabled={pending} className={`${state.status === "added" ? button : primary} justify-center disabled:opacity-60`}>
            {pending ? q.adding : q.add}
          </button>
        </div>
        <p className="m-0 text-xs leading-relaxed text-fg-muted">{q.cost}</p>

        {state.status === "error" ? (
          <p role="alert" className="m-0 text-sm font-medium text-danger">
            {q.errors[state.why]}
          </p>
        ) : null}

        {state.status === "added" ? (
          <div role="status" className="grid gap-3 border-t border-border-subtle pt-3">
            <p className="m-0 font-medium text-fg-primary">✓ {(state.existed ? q.existed : q.added).replace("{name}", state.name)}</p>
            <dl className="m-0 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
              {state.facts.map((f, i) => (
                <div key={`${f.field}-${i}`} className="contents">
                  <dt className="text-fg-muted">{q.facts[f.field]}</dt>
                  <dd className="m-0 min-w-0 break-words text-fg-primary">
                    {f.field === "phone" ? phoneLabel(f.value) : f.value}
                    {f.quote && f.quote.trim() !== f.value.trim() ? <span className="block text-xs text-fg-secondary">“{f.quote}”</span> : null}
                  </dd>
                </div>
              ))}
            </dl>
            <a href={state.href} className={`${primary} justify-self-start`}>
              {q.write} →
            </a>
          </div>
        ) : null}

        {state.status === "rows" ? (
          <div role="status" className="grid gap-2 border-t border-border-subtle pt-3">
            <p className="m-0 text-sm text-fg-primary">
              {q.rows.replace("{n}", String(state.rows.length - 1)).replace("{added}", String(state.added)).replace("{changed}", String(state.changed))}
            </p>
            <input type="hidden" name="rows" value={JSON.stringify(state.rows)} />
            <button name="do" value="rows" disabled={pending} className={`${primary} justify-self-start`}>
              {q.rowsAdd}
            </button>
          </div>
        ) : null}

        {state.status === "imported" ? (
          <p role="status" className="m-0 border-t border-border-subtle pt-3 font-medium text-fg-primary">
            ✓ {q.imported.replace("{added}", String(state.added))}
          </p>
        ) : null}
      </form>
    </section>
  );
}
