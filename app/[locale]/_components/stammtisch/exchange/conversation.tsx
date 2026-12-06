"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { ConversationView, PrivateLine } from "@/lib/domain/exchange/service";
import type { ToneOption } from "@/lib/domain/exchange/tone";
import { Composer } from "../../chat/composer";
import { ModalSheet } from "../../shared/modal-sheet";
import { AssistButtons } from "../assist-buttons";
import { ReportBox } from "./report-box";

type Words = Dictionary["stammtisch"];

/** How often an open conversation asks for new lines. */
const POLL_MS = 4_000;
const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";

/** What the send route answers (`conversations/[id]/route.ts`): stored, rude as written (pick one), or a refusal code. */
type Answer = { status: "sent" } | { status: "nicer"; original: string; options: ToneOption[] } | { status: "refused"; code: string };

async function post(id: string, body: { text: string; pick?: string; edited?: boolean }): Promise<Answer> {
  try {
    const response = await fetch(`/api/stammtisch/exchange/conversations/${id}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const parsed = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (response.ok && parsed?.status === "nicer" && Array.isArray(parsed.options)) return { status: "nicer", original: String(parsed.original ?? body.text), options: parsed.options as ToneOption[] };
    if (response.ok) return { status: "sent" };
    if (response.status === 429) return { status: "refused", code: "tooMany" };
    const code = typeof parsed?.error === "string" ? parsed.error : "network";
    return { status: "refused", code: code === "held" ? (parsed?.code === "cap" ? "heldCap" : "heldUnchecked") : code === "too-long" ? "tooLong" : code };
  } catch {
    return { status: "refused", code: "network" };
  }
}

const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

/**
 * One private conversation: the lines, the safety tip, the box (with the
 * microphone, like every box: chatkit's Composer), the two writing buttons,
 * and report/block. Text only: v1 takes no files and no pictures.
 *
 * SENDING IS A GATE (`exchange/tone.ts`). While a line is being read, the box
 * and Send are disabled: there is no moment in which a second tap can go out.
 * A line that is rude as written is not sent: its author sees it beside
 * Heidi's kind versions in a sheet and sends one of those, or goes back and
 * changes the line. There is no button that sends the original. A line that
 * could not be read stays in the box with one calm sentence.
 */
export function Conversation({ id, t, chatT, modelT, locale, dialect }: { id: string; t: Words; chatT: Dictionary["chat"]; modelT: Dictionary["model"]; locale: Locale; dialect: string }) {
  const x = t.exchange;
  const [view, setView] = useState<Omit<ConversationView, "lines"> | null>(null);
  const [lines, setLines] = useState<PrivateLine[]>([]);
  const [gone, setGone] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  /** Heidi is writing into the box (a writing button): Send waits for her. */
  const [assisting, setAssisting] = useState(false);
  /** The writer's own line and the kind versions to pick from. */
  const [choice, setChoice] = useState<{ original: string; options: ToneOption[] } | null>(null);
  /** The next line sent was written again after the options were shown: a code for the log, nothing else. */
  const edited = useRef(false);
  const last = useRef(0);
  const end = useRef<HTMLDivElement | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/stammtisch/exchange/conversations/${id}?after=${last.current}`, { cache: "no-store" });
      if (response.status === 404) return setGone(true);
      if (!response.ok) return;
      const got = (await response.json()) as ConversationView;
      setView({ id: got.id, other: got.other, last: got.last, early: got.early });
      if (got.lines.length) {
        last.current = got.lines[got.lines.length - 1]!.seq;
        setLines((before) => [...before, ...got.lines.filter((l) => !before.some((b) => b.seq === l.seq))]);
      }
    } catch {
      // Offline for a moment: the next poll tries again.
    }
  }, [id]);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const loop = async () => {
      await refresh();
      if (!stopped) timer = setTimeout(loop, POLL_MS);
    };
    void loop();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [refresh]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines.length]);

  async function deliver(body: { text: string; pick?: string }) {
    if (busy || !body.text.trim()) return;
    setBusy(true);
    setError(null);
    const got = await post(id, { ...body, ...(edited.current && !body.pick ? { edited: true } : {}) });
    setBusy(false);
    if (got.status === "sent") {
      edited.current = false;
      setChoice(null);
      setDraft("");
      void refresh();
    } else if (got.status === "nicer") {
      setChoice({ original: got.original, options: got.options });
    } else {
      setChoice(null);
      setError((x.errors as Record<string, string>)[got.code] ?? x.errors.network);
    }
  }

  const back = (
    <Link href={href(locale, "stammtisch/exchange")} className={LINK}>
      {x.back}
    </Link>
  );
  if (gone) {
    return (
      <div className="flex flex-col gap-3">
        <p className="mb-0 text-fg-primary">{x.errors.gone}</p>
        {back}
      </div>
    );
  }
  if (!view) return <p role="status" className="text-fg-secondary">…</p>;

  return (
    <div className="flex min-w-0 max-w-2xl flex-col gap-4" data-exchange-conversation>
      {back}
      <p className="mb-0 flex min-w-0 items-center gap-3 font-heading text-xl font-semibold text-fg-primary">
        <span aria-hidden="true" className="text-3xl">{view.other.avatar}</span>
        <span className="min-w-0 wrap-anywhere">{view.other.handle}{view.other.city ? ` · ${view.other.city}` : ""}</span>
      </p>
      {view.early && <p className="mb-0 rounded-control border border-border-subtle bg-surface-raised p-3 text-sm leading-relaxed text-fg-secondary" data-exchange-early>{x.early}</p>}

      <ol className="m-0 flex min-w-0 list-none flex-col gap-3 p-0" aria-live="polite">
        {lines.length === 0 && <li className="text-fg-secondary">{x.empty}</li>}
        {lines.map((l) => (
          <li key={l.seq} className={`flex min-w-0 flex-col gap-1 ${l.mine ? "items-end" : "items-start"}`}>
            <p className={`mb-0 max-w-[85%] rounded-control px-3 py-2 text-base leading-relaxed wrap-anywhere ${l.mine ? "bg-accent-tint text-fg-primary" : "bg-surface-raised text-fg-primary"}`}>{l.text}</p>
            {l.nicer && <p className="mb-0 max-w-[85%] text-xs text-fg-muted" data-exchange-nicer>{x.nicer}</p>}
            {l.flags.length > 0 && !l.mine && <p className="mb-0 max-w-[85%] text-xs font-medium text-danger" data-exchange-flagged>{x.flagged}</p>}
          </li>
        ))}
      </ol>
      <div ref={end} />

      <div className="sticky bottom-[var(--dock-room)] z-10 -mx-1 flex min-w-0 flex-col gap-2 bg-surface-page px-1 pb-1">
        <AssistButtons t={t.assist} dialect={dialect} draft={draft} onDraft={setDraft} context={{ conversation: id }} canReply={lines.length > 0 && !lines[lines.length - 1]!.mine} plansHref={href(locale, "plans")} onBusy={setAssisting} />
        <Composer value={draft} onChange={setDraft} onSend={(text) => void deliver({ text })} busy={busy} disabled={busy || assisting} t={chatT} modelT={modelT} placeholder={x.placeholder} locale={locale} />
        {busy && <p role="status" className="mb-0 text-sm text-fg-secondary" data-exchange-checking>{x.tone.checking}</p>}
        {error && <p role="alert" className="mb-0 text-sm font-medium text-danger">{error}</p>}
      </div>

      {choice && (
        <ModalSheet
          title={x.tone.title}
          closeLabel={x.tone.change}
          onClose={() => {
            edited.current = true;
            setChoice(null);
          }}
        >
          <div className="flex min-w-0 flex-col gap-4" data-exchange-tone>
            <p className="mb-0 leading-relaxed text-fg-secondary">{x.tone.lead}</p>
            <div className="flex min-w-0 flex-col gap-1">
              <p className="mb-0 text-sm font-medium text-fg-muted">{x.tone.yours}</p>
              <p className="mb-0 rounded-control border border-border-subtle px-3 py-2 leading-relaxed text-fg-secondary wrap-anywhere" data-exchange-tone-original>{choice.original}</p>
            </div>
            <ul className="m-0 flex min-w-0 list-none flex-col gap-3 p-0">
              {choice.options.map((option, i) => (
                <li key={option.text} className="flex min-w-0 flex-col gap-2 rounded-control bg-accent-tint p-3">
                  <p className="mb-0 text-sm font-medium text-fg-muted">{i === 0 ? x.tone.playful : x.tone.calm}</p>
                  <p className="mb-0 text-base leading-relaxed text-fg-primary wrap-anywhere">{option.text}</p>
                  <button type="button" className={PRIMARY} disabled={busy} onClick={() => void deliver({ text: option.text, pick: option.ticket })}>
                    {x.tone.sendThis}
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className={QUIET}
              disabled={busy}
              onClick={() => {
                edited.current = true;
                setChoice(null);
              }}
            >
              {x.tone.change}
            </button>
          </div>
        </ModalSheet>
      )}

      {reported && <p role="status" className="mb-0 text-fg-secondary">{x.reported}</p>}
      {reporting ? (
        <ReportBox
          t={x}
          name={view.other.handle}
          profile={view.other.publicId}
          conversation={id}
          onCancel={() => setReporting(false)}
          onDone={() => {
            setReporting(false);
            setReported(true);
          }}
        />
      ) : (
        <button type="button" className={`${LINK} self-start`} onClick={() => setReporting(true)}>{fill(x.report, { name: view.other.handle })}</button>
      )}
    </div>
  );
}
