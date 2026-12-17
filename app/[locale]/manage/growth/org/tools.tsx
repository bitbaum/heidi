"use client";

import { useActionState } from "react";
import type { FillWords } from "@/lib/i18n/dictionaries/portal-fill";
import type { SalesWords } from "@/lib/i18n/dictionaries/sales";
import { phoneLabel } from "@/lib/kits/crm/model";
import { FillFromText } from "../../fill-from-text";
import { ORG_IDLE, type CallState, type MailState, type PeopleState, type ScriptState, type WebsiteState } from "../states";
import { addPersonAction, callAction, findPeopleAction, findWebsiteAction, mailAction, saveWebsiteAction, scriptAction } from "./actions";

/**
 * The workbench's AI tools, one per job: find the website, find the people,
 * write the call script, log the call, write the first mail. Each says
 * what it costs and what is checked before its button; each works without
 * JavaScript as a plain form, and shows what it found with the words it
 * found it in.
 */

type W = SalesWords["org"];
/** Which organisation, and the screen's language: sent with every form. */
export type Who = { id: string; locale: string; lang: "de" | "en" };
type Styles = { primary: string; button: string };

const FIELD = "mt-1 block min-h-11 w-full min-w-0 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary";
const LABEL = "block min-w-0 text-sm text-fg-secondary";
const COST = "m-0 text-xs leading-relaxed text-fg-muted";
const LINK = "text-link underline underline-offset-4";

function Hidden({ who }: { who: Who }) {
  return (
    <>
      <input type="hidden" name="key" value={who.id} />
      <input type="hidden" name="locale" value={who.locale} />
      <input type="hidden" name="lang" value={who.lang} />
    </>
  );
}

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

// ---------------------------------------------------------------- website

export function WebsiteFinder({ who, words, primary, button, next }: { who: Who; words: W; next: boolean } & Styles) {
  const [state, act, pending] = useActionState<WebsiteState, FormData>(findWebsiteAction, ORG_IDLE);
  return (
    <div className="grid gap-3" data-find-website>
      <form action={act} className="grid gap-2">
        <Hidden who={who} />
        <button disabled={pending} className={`${next ? primary : button} justify-self-start disabled:opacity-60`}>
          ✦ {pending ? words.finding : words.find}
        </button>
        <p className={COST}>{words.findCost}</p>
      </form>
      {state.status === "found" ? (
        <div role="status" className="grid gap-1 border-l-2 border-link pl-3 text-sm">
          <p className="m-0 font-medium text-fg-primary">
            ✓ {words.found}:{" "}
            <a href={state.website} rel="noreferrer" target="_blank" className={LINK}>
              {host(state.website)}
            </a>
          </p>
          <p className="m-0 text-fg-secondary">
            {words.onPage}: “{state.quote}” (
            <a href={state.page} rel="noreferrer" target="_blank" className="underline">
              {host(state.page)}
            </a>
            )
          </p>
        </div>
      ) : null}
      {state.status === "error" ? (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {words.websiteErrors[state.why]}
        </p>
      ) : null}
      <details open={state.status === "error" && state.why !== "denied"}>
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">{words.byHand}</summary>
        <form action={saveWebsiteAction} className="mt-1 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
          <Hidden who={who} />
          <label className={LABEL}>
            {words.website}
            <input name="website" type="url" inputMode="url" required placeholder="https://" className={FIELD} />
          </label>
          <button className={button}>{words.saveWebsite}</button>
        </form>
      </details>
    </div>
  );
}

// ---------------------------------------------------------------- people

/** A proposal or a general address, added with the page it was read on. */
function Take({ who, words, person, button, known }: { who: Who; words: W; person: { name?: string; role: string; email?: string; phone?: string; quote?: string; page: string }; known: boolean } & Pick<Styles, "button">) {
  if (known) return <span className="text-sm font-medium text-fg-secondary">✓ {words.taken}</span>;
  return (
    <form action={addPersonAction}>
      <Hidden who={who} />
      {Object.entries({ name: person.name, role: person.role, email: person.email, phone: person.phone, quote: person.quote, source: person.page }).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <button className={button}>{words.take}</button>
    </form>
  );
}

export function PeopleFinder({ who, words, primary, button, next, known }: { who: Who; words: W; next: boolean; known: string[] } & Styles) {
  const [state, act, pending] = useActionState<PeopleState, FormData>(findPeopleAction, ORG_IDLE);
  const has = (v?: string) => !!v && known.includes(v.toLowerCase());
  return (
    <div className="grid gap-3" data-find-people>
      <form action={act} className="grid gap-2">
        <Hidden who={who} />
        <button disabled={pending} className={`${next ? primary : button} justify-self-start disabled:opacity-60`}>
          ✦ {pending ? words.findingPeople : words.findPeople}
        </button>
        <p className={COST}>{words.peopleCost}</p>
      </form>
      {state.status === "error" ? (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {words.peopleErrors[state.why]}
        </p>
      ) : null}
      {state.status === "found" ? (
        <div role="status" className="grid gap-3">
          <p className="kicker m-0">
            {words.proposals} · {state.people.length}
          </p>
          {state.people.length === 0 ? <p className="m-0 text-sm text-fg-secondary">{words.noProposals}</p> : null}
          <ul className="m-0 flex list-none flex-col divide-y divide-border-subtle border-y border-border-subtle p-0">
            {state.people.map((p) => (
              <li key={`${p.name}-${p.role}`} className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3 text-sm">
                <div className="min-w-0 flex-1 wrap-anywhere">
                  <p className="m-0 font-medium text-fg-primary">
                    {p.name}
                    <span className="font-normal text-fg-secondary">, {p.role}</span>
                  </p>
                  {p.email ? <p className="m-0 text-fg-secondary">{p.email}</p> : null}
                  {p.phone ? <p className="m-0 text-fg-secondary">{phoneLabel(p.phone)}</p> : null}
                  <p className="m-0 text-caption text-fg-muted">
                    “{p.quote}” ·{" "}
                    <a href={p.page} rel="noreferrer" target="_blank" className="underline">
                      {host(p.page)}
                    </a>
                  </p>
                </div>
                <Take who={who} words={words} person={p} button={button} known={has(p.name) || has(p.email)} />
              </li>
            ))}
          </ul>
          {state.emails.length > 0 ? (
            <>
              <p className="kicker m-0">{words.general}</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
                {state.emails.map((email) => (
                  <li key={email} className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                    <a href={`mailto:${email}`} className={`${LINK} wrap-anywhere`}>
                      {email}
                    </a>
                    <Take who={who} words={words} person={{ role: words.general, email, page: `https://${email.split("@")[1]}/` }} button={button} known={has(email)} />
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------- the call

export function CallScriptTool({ who, words, button }: { who: Who; words: W } & Pick<Styles, "button">) {
  const [state, act, pending] = useActionState<ScriptState, FormData>(scriptAction, ORG_IDLE);
  const part = "m-0 font-mono text-caption uppercase tracking-caps text-fg-muted";
  return (
    <div className="grid gap-3" data-call-script>
      <form action={act} className="grid gap-2">
        <Hidden who={who} />
        <button disabled={pending} className={`${button} justify-self-start disabled:opacity-60`}>
          ✦ {pending ? words.writing : words.script}
        </button>
        <p className={COST}>{words.scriptCost}</p>
      </form>
      {state.status === "error" ? (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {words.mailErrors[state.why]}
        </p>
      ) : null}
      {state.status === "done" ? (
        <div role="status" className="grid gap-4 rounded-control border border-border-subtle bg-surface-raised p-4 text-sm leading-relaxed text-fg-primary">
          {state.plain ? <p className="m-0 text-fg-secondary">{words.plain}</p> : null}
          <div>
            <p className={part}>{words.parts.opening}</p>
            <p className="m-0 mt-1">{state.script.opening}</p>
          </div>
          {state.script.askFor ? (
            <div>
              <p className={part}>{words.parts.askFor}</p>
              <p className="m-0 mt-1">{state.script.askFor}</p>
            </div>
          ) : null}
          <div>
            <p className={part}>{words.parts.questions}</p>
            <ol className="m-0 mt-1 pl-5">
              {state.script.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ol>
          </div>
          <div>
            <p className={part}>{words.parts.objections}</p>
            <dl className="m-0 mt-1 grid gap-2">
              {state.script.objections.map((o) => (
                <div key={o.they}>
                  <dt className="text-fg-secondary">
                    {words.they}: “{o.they}”
                  </dt>
                  <dd className="m-0">
                    {words.you}: {o.you}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <p className={part}>{words.parts.close}</p>
            <p className="m-0 mt-1 font-medium">{state.script.close}</p>
          </div>
          <div>
            <p className={part}>{words.parts.voicemail}</p>
            <p className="m-0 mt-1">{state.script.voicemail}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function CallLog({ who, words, fill, primary }: { who: Who; words: W; fill: FillWords } & Pick<Styles, "primary">) {
  const [state, act, pending] = useActionState<CallState, FormData>(callAction, ORG_IDLE);
  const outcomes = Object.entries(words.outcomes) as [keyof W["outcomes"], string][];
  return (
    <form action={act} key={state.status === "logged" ? state.at : "open"} className="grid gap-4" data-call-log>
      <Hidden who={who} />
      <FillFromText form="call" words={fill} />
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-sm text-fg-secondary">{words.outcome}</legend>
        <div className="flex flex-wrap gap-2">
          {outcomes.map(([id, label]) => (
            <label
              key={id}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-control border border-border-subtle px-3 text-sm font-medium text-fg-primary has-[:checked]:border-fg-primary has-[:checked]:bg-fg-primary has-[:checked]:text-surface-page has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
            >
              <input type="radio" name="outcome" value={id} required className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <label className={LABEL}>
          {words.note}
          <input name="note" maxLength={300} autoComplete="off" className={FIELD} />
        </label>
        <label className={LABEL}>
          {words.until}
          <input name="until" type="date" className={FIELD} />
        </label>
      </div>
      <details>
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">+ {words.newPerson}</summary>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(["name", "role", "email", "phone"] as const).map((f) => (
            <label key={f} className={LABEL}>
              {words.person[f]}
              <input name={f} type={f === "email" ? "email" : f === "phone" ? "tel" : "text"} maxLength={120} autoComplete="off" className={FIELD} />
            </label>
          ))}
        </div>
      </details>
      <button disabled={pending} className={`${primary} justify-self-start disabled:opacity-60`}>
        {words.logSave}
      </button>
      {state.status === "logged" ? (
        <p role="status" className="m-0 font-medium text-fg-primary">
          ✓ {words.logged}
        </p>
      ) : null}
      {state.status === "error" ? (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {words.logErrors[state.why]}
        </p>
      ) : null}
    </form>
  );
}

// ---------------------------------------------------------------- the mail

export function MailWriter({ who, words, primary, button }: { who: Who; words: W } & Styles) {
  const [state, act, pending] = useActionState<MailState, FormData>(mailAction, ORG_IDLE);
  if (state.status === "sent") {
    return (
      <p role="status" className="m-0 font-medium text-fg-primary" data-mail-sent>
        ✓ {words.sent.replace("{to}", state.to)}
      </p>
    );
  }
  return (
    <form action={act} className="grid gap-3" data-mail-writer>
      <Hidden who={who} />
      <button name="do" value="write" disabled={pending} className={`${state.status === "draft" ? button : primary} justify-self-start disabled:opacity-60`}>
        ✦ {pending ? words.writing : words.write}
      </button>
      <p className={COST}>{words.mailCost}</p>
      {state.status === "error" ? (
        <p role="alert" className="m-0 text-sm font-medium text-danger">
          {words.mailErrors[state.why]}
        </p>
      ) : null}
      {state.status === "draft" ? (
        <div key={`${state.subject}-${state.body.length}`} className="grid gap-3 border-t border-border-subtle pt-3">
          {state.template ? <p className="m-0 text-sm text-fg-secondary">{words.template}</p> : null}
          {state.failed ? (
            <p role="alert" className="m-0 text-sm font-medium text-danger">
              {words.sendFailed}
            </p>
          ) : null}
          <label className={LABEL}>
            {words.to}
            <input name="to" type="email" autoComplete="off" defaultValue={state.to} className={FIELD} />
          </label>
          <label className={LABEL}>
            {words.subject}
            <input name="subject" defaultValue={state.subject} className={FIELD} />
          </label>
          <label className={LABEL}>
            {words.body}
            <textarea name="body" rows={12} defaultValue={state.body} className="mt-1 block w-full min-w-0 resize-y rounded-control border border-border-strong bg-surface-page p-3 text-base leading-relaxed text-fg-primary" />
          </label>
          <button name="do" value="send" disabled={pending} className={`${primary} justify-self-start disabled:opacity-60`}>
            {pending ? words.sending : words.send}
          </button>
        </div>
      ) : null}
    </form>
  );
}
