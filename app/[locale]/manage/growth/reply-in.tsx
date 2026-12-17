"use client";

import { useActionState, useRef, useState } from "react";
import type { CrmWords } from "@/lib/i18n/dictionaries/crm";
import { replyAction } from "./reply-action";
import { REPLY_IDLE, type ReplyState } from "./states";

const FIELD = "block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const MARKS = ["meeting", "replied", "snoozed", "closed", "keep"] as const;

/**
 * An answer, pasted as it came, becomes one confirmed step
 * (`domain/growth/replies.ts`): who it is from, what it says with the
 * sentence it says it in, the step that usually follows, and a draft of the
 * answer to send from the owner's own mail app, so it lands in the same
 * thread. Nothing is written until "confirm".
 */
export function ReplyIn({ words, locale, primary, button }: { words: CrmWords; locale: string; primary: string; button: string }) {
  const [state, act, pending] = useActionState<ReplyState, FormData>(replyAction, REPLY_IDLE);
  const r = words.reply;
  return (
    <section aria-labelledby="reply-title" className="rounded-control bg-surface-card p-4 shadow-card sm:p-5" data-reply-in>
      <h3 id="reply-title" className="m-0 font-heading text-lg font-semibold text-fg-primary">
        {r.title}
      </h3>
      <p className="mb-0 mt-1 text-sm leading-relaxed text-fg-secondary">{r.lead}</p>
      <form action={act} className="mt-4 grid gap-3">
        <input type="hidden" name="locale" value={locale} />
        {state.status === "read" ? (
          <Proposal key={JSON.stringify(state).length + state.subject} state={state} words={words} primary={primary} button={button} pending={pending} />
        ) : state.status === "saved" ? (
          <div role="status" className="grid gap-3">
            <p className="m-0 font-medium text-fg-primary">✓ {r.saved.replace("{org}", state.organisation).replace("{mark}", r.marks[state.mark])}</p>
            <button name="do" value="reset" className={`${button} justify-self-start`}>
              {r.another}
            </button>
          </div>
        ) : (
          <>
            <label className="sr-only" htmlFor="reply-text">
              {r.title}
            </label>
            <textarea
              id="reply-text"
              name="text"
              rows={5}
              required
              placeholder={r.placeholder}
              className="block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base text-fg-primary"
            />
            <button name="do" value="read" disabled={pending} className={`${primary} justify-self-start disabled:opacity-60`}>
              {pending ? r.reading : r.read}
            </button>
            <p className="m-0 text-xs leading-relaxed text-fg-muted">{r.cost}</p>
            {state.status === "error" ? (
              <p role="alert" className="m-0 text-sm font-medium text-danger">
                {r.errors[state.why]}
              </p>
            ) : null}
          </>
        )}
      </form>
    </section>
  );
}

function Proposal({ state, words, primary, button, pending }: { state: Extract<ReplyState, { status: "read" }>; words: CrmWords; primary: string; button: string; pending: boolean }) {
  const r = words.reply;
  const [mark, setMark] = useState(state.mark);
  const [copied, setCopied] = useState(false);
  const draft = useRef<HTMLTextAreaElement>(null);
  const mailto = () => {
    const body = draft.current?.value ?? state.draft ?? "";
    return `mailto:${encodeURIComponent(state.to ?? "")}?subject=${encodeURIComponent(state.subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <div className="grid gap-5" role="status">
      <input type="hidden" name="outcome" value={state.outcome ?? ""} />
      <input type="hidden" name="quote" value={state.quote ?? ""} />

      <label className="block min-w-0 text-sm text-fg-secondary">
        {r.from}
        <select name="id" defaultValue={state.candidates[0]?.id} className={`${FIELD} mt-1`}>
          {state.candidates.map((c) => (
            <option key={c.id} value={c.id}>
              {c.organisation}
            </option>
          ))}
        </select>
        {!state.sure ? <span className="mt-1 block text-xs text-fg-muted">{r.guessed}</span> : null}
      </label>

      <div className="min-w-0">
        <p className="kicker m-0">{r.says}</p>
        {state.outcome ? (
          <>
            <p className="mb-0 mt-1 font-medium text-fg-primary">{r.outcomes[state.outcome]}</p>
            {state.quote ? <blockquote className="mx-0 mb-0 mt-2 border-l-2 border-border-strong pl-3 text-sm italic leading-relaxed text-fg-secondary wrap-anywhere">{state.quote}</blockquote> : null}
          </>
        ) : (
          <p className="mb-0 mt-1 text-sm text-fg-secondary">{r.unsure}</p>
        )}
      </div>

      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="kicker m-0 p-0">{r.next}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {MARKS.map((m) => (
            <label
              key={m}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-control border border-border-subtle px-3 text-sm font-medium text-fg-primary hover:border-border-strong has-[:checked]:border-fg-primary has-[:checked]:bg-surface-raised has-[:checked]:font-semibold has-[:checked]:ring-1 has-[:checked]:ring-fg-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-link"
            >
              <input type="radio" name="mark" value={m} checked={mark === m} onChange={() => setMark(m)} className="sr-only" />
              {mark === m ? <span aria-hidden="true">✓</span> : null}
              {r.marks[m]}
            </label>
          ))}
        </div>
        {mark === "snoozed" ? (
          <label className="mt-3 block max-w-xs text-sm text-fg-secondary">
            {r.until}
            <input type="date" name="until" defaultValue={state.until ?? ""} className={`${FIELD} mt-1`} />
          </label>
        ) : null}
      </fieldset>

      <div className="flex flex-wrap gap-2">
        <button name="do" value="confirm" disabled={pending} className={`${primary} disabled:opacity-60`}>
          {r.confirm}
        </button>
        <button name="do" value="reset" formNoValidate className={button}>
          {r.discard}
        </button>
      </div>

      <div className="min-w-0 border-t border-border-subtle pt-4">
        <p className="kicker m-0">{r.answer}</p>
        {state.draft ? (
          <>
            <label className="sr-only" htmlFor="reply-draft">
              {r.answer}
            </label>
            <textarea
              id="reply-draft"
              ref={draft}
              rows={8}
              defaultValue={state.draft}
              className="mt-2 block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base text-fg-primary"
            />
            {state.draft.includes("[") ? <p className="mb-0 mt-1 text-xs text-fg-muted">{r.brackets}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={button}
                onClick={() => {
                  window.location.href = mailto();
                }}
              >
                {r.open}
              </button>
              <button
                type="button"
                className={button}
                onClick={async () => {
                  await navigator.clipboard.writeText(draft.current?.value ?? state.draft ?? "").catch(() => undefined);
                  setCopied(true);
                }}
              >
                {copied ? `✓ ${r.copied}` : r.copy}
              </button>
            </div>
          </>
        ) : (
          <p className="mb-0 mt-1 text-sm text-fg-secondary">{r.noAnswer}</p>
        )}
      </div>
    </div>
  );
}
