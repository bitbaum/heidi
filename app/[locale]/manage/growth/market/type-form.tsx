"use client";

import { useActionState } from "react";
import type { SalesWords } from "@/lib/i18n/dictionaries/sales";
import { ORG_IDLE, type TypeState } from "../states";
import { typeAction } from "./type-action";

const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const AREA = "mt-1 block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base leading-relaxed text-fg-primary";
const LABEL = "block min-w-0 text-sm text-fg-secondary";

/**
 * A new customer type: a name and two sentences, a draft of its words from
 * a free model, checked and edited by the owner, then saved. The draft's
 * fields are the ones every mail and call script is written from
 * (`kits/crm/segments.ts`, `Profile`).
 */
export function TypeForm({ words, type, locale, primary, button }: { words: SalesWords["add"]; type: SalesWords["type"]; locale: string; primary: string; button: string }) {
  const [state, act, pending] = useActionState<TypeState, FormData>(typeAction, ORG_IDLE);
  const draft = state.status === "draft" ? state : null;
  const kept = state.status === "draft" || state.status === "error" ? state : null;
  return (
    <section aria-labelledby="type-title" className="rounded-control bg-surface-card p-4 shadow-card sm:p-5" data-new-type>
      <h3 id="type-title" className="m-0 font-heading text-lg font-semibold text-fg-primary">
        {words.title}
      </h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{words.lead}</p>
      {state.status === "saved" ? (
        <p role="status" className="mb-0 mt-4 font-medium text-fg-primary">
          ✓ {words.saved}{" "}
          <a href={`?segment=${encodeURIComponent(state.id)}`} className="text-link underline underline-offset-4">
            {state.name} →
          </a>
        </p>
      ) : (
        <form action={act} className="mt-4 grid gap-3" key={draft ? "draft" : "open"}>
          <input type="hidden" name="locale" value={locale} />
          <label className={LABEL}>
            {words.name}
            <input name="name" required maxLength={80} defaultValue={kept?.name ?? ""} autoComplete="off" className={FIELD} />
          </label>
          <label className={LABEL}>
            {words.about}
            <textarea name="about" rows={3} maxLength={800} defaultValue={kept?.about ?? ""} placeholder={words.aboutHint} className={AREA} />
          </label>
          <button name="do" value="draft" disabled={pending} className={`${draft ? button : primary} justify-self-start disabled:opacity-60`}>
            ✦ {pending ? words.drafting : words.draft}
          </button>
          <p className="m-0 text-xs leading-relaxed text-fg-muted">{words.cost}</p>
          {state.status === "error" ? (
            <p role="alert" className="m-0 text-sm font-medium text-danger">
              {words.errors[state.why]}
            </p>
          ) : null}
          {draft ? (
            <div className="grid gap-3 border-t border-border-subtle pt-3">
              <p className="m-0 text-sm font-medium text-fg-primary">{words.check}</p>
              <label className={LABEL}>
                {type.fields.audience}
                <input name="audience" defaultValue={draft.audience} className={FIELD} />
              </label>
              <label className={LABEL}>
                {type.fields.roles}
                <textarea name="roles" rows={3} defaultValue={draft.roles} className={AREA} />
              </label>
              {(["pain", "promise", "offer"] as const).map((f) => (
                <label key={f} className={LABEL}>
                  {type.fields[f]}
                  <textarea name={f} rows={2} defaultValue={draft[f]} className={AREA} />
                </label>
              ))}
              <label className={LABEL}>
                {type.fields.avoid}
                <textarea name="avoid" rows={3} defaultValue={draft.avoid} className={AREA} />
              </label>
              <label className={LABEL}>
                {type.fields.proof}
                <input name="proof" type="url" inputMode="url" placeholder="https://" className={FIELD} />
              </label>
              <button name="do" value="save" disabled={pending} className={`${primary} justify-self-start disabled:opacity-60`}>
                {words.save}
              </button>
            </div>
          ) : null}
        </form>
      )}
    </section>
  );
}
