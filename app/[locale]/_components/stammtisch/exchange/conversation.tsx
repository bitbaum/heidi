"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { ConversationView, PrivateLine } from "@/lib/domain/exchange/service";
import { Composer } from "../../chat/composer";
import { send } from "../api";
import { AssistButtons } from "../assist-buttons";
import { ReportBox } from "./report-box";

type Words = Dictionary["stammtisch"];

/** How often an open conversation asks for new lines. */
const POLL_MS = 4_000;
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

/**
 * One private conversation: the lines, the safety tip, the box (with the
 * microphone, like every box: chatkit's Composer), the two writing buttons,
 * and report/block. Text only: v1 takes no files and no pictures.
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

  async function say(text: string) {
    if (!text.trim()) return;
    setBusy(true);
    setError(null);
    const got = await send<{ seq: number }>(`/api/stammtisch/exchange/conversations/${id}`, { text });
    setBusy(false);
    if (got.ok) {
      setDraft("");
      void refresh();
    } else setError((x.errors as Record<string, string>)[got.code === "too-long" ? "tooLong" : got.code] ?? x.errors.network);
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
        <AssistButtons t={t.assist} dialect={dialect} draft={draft} onDraft={setDraft} context={{ conversation: id }} />
        <Composer value={draft} onChange={setDraft} onSend={(text) => void say(text)} busy={busy} t={chatT} modelT={modelT} placeholder={x.placeholder} locale={locale} />
        {error && <p role="alert" className="mb-0 text-sm font-medium text-danger">{error}</p>}
      </div>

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
