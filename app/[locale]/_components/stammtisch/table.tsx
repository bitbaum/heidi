"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import type { LineOut } from "@/lib/domain/stammtisch/service";
import { useDisplay } from "../course/use-display";
import { Composer } from "../chat/composer";
import { refusal, send } from "./api";
import { AssistButtons } from "./assist-buttons";
import { useTable } from "./use-table";

type Words = Dictionary["stammtisch"];

const PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-control bg-action px-5 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const LINK = "inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent";

const REASONS = ["insult", "sexual", "threat", "hate", "other"] as const;

type Suggestion = { original: string; zh: string; ticket: string };

/**
 * A table: who is here, what the table is filling together, what was said,
 * and the box to say something.
 *
 * WHAT HEIDI DID TO A LINE IS ALWAYS SAID, under the line: written by the
 * person, sent with her help, translated by her, or filtered by her. Nobody
 * reads words as somebody's own that the person did not write.
 */
export function Table({
  id,
  t,
  chatT,
  modelT,
  locale,
  titles,
  dialect,
  assist,
}: {
  id: string;
  t: Words;
  chatT: Dictionary["chat"];
  modelT: Dictionary["model"];
  locale: Locale;
  titles: Readonly<Record<string, string>>;
  /** The variety's existing name in the reader's language, for «fix my …» (`exchange/names.ts`). */
  dialect: string;
  /** Whether the writing buttons are shown: their route is the exchange's, and answers 404 while that is off. */
  assist: boolean;
}) {
  const router = useRouter();
  const display = useDisplay();
  const { view, lines, gone, offline, refresh, reset } = useTable(id);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; bad: boolean } | null>(null);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [copied, setCopied] = useState(false);
  const [reporting, setReporting] = useState<{ n: number; name: string } | null>(null);
  const [reported, setReported] = useState(false);
  const end = useRef<HTMLDivElement | null>(null);
  // The composer's own height, so the last line is scrolled to ABOVE it and the dock.
  const composerBox = useRef<HTMLDivElement | null>(null);
  const [composerH, setComposerH] = useState(96);

  // Somebody who opened a shared link has no seat yet: ask for one, once.
  const asked = useRef(false);
  useEffect(() => {
    if (!gone || asked.current) return;
    asked.current = true;
    void send<{ id: string }>(`/api/stammtisch/tables/${id}`, {}).then((got) => {
      if (got.ok) {
        asked.current = false;
        reset();
      } else {
        setJoinError(got.code === "adult" || got.code === "sign-in" || got.code === "suspended" || got.code === "full" ? refusal(t, got.code) : t.goneTitle);
      }
    });
  }, [gone, id, reset, t]);

  const last = lines.length ? lines[lines.length - 1]!.seq : 0;
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [last, suggestion, composerH]);

  const ready = view !== null;
  useEffect(() => {
    const box = composerBox.current;
    if (!box) return;
    const measure = () => setComposerH(Math.ceil(box.getBoundingClientRect().height));
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, [ready]);

  if (joinError) {
    return (
      <div className="max-w-measure" data-stammtisch-gone>
        <p className="mb-0 font-heading text-xl font-semibold text-fg-primary">{joinError}</p>
        <Link href={href(locale, "stammtisch")} className={`${PRIMARY} mt-4`}>{t.toLobby}</Link>
      </div>
    );
  }
  if (!view) return <p role="status" className="text-fg-secondary">{t.loading}</p>;

  const nameOf = (line: LineOut): string => (line.from === "heidi" ? t.heidi : line.mine ? t.you : (view.people.find((p) => p.n === line.from)?.name ?? t.someone));
  const others = view.people.filter((p) => !p.me);
  const topic = view.topic ? (view.topic.kind === "scene" ? (titles[view.topic.id] ?? view.topic.id) : view.topic.text) : null;
  const reached = view.meter >= view.goal;

  async function say(text: string, extra: { ticket?: string; asIs?: boolean } = {}) {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    const got = await send<{ kind: "sent"; nudge: boolean; goal: boolean } | { kind: "suggest"; zh: string; ticket: string }>(`/api/stammtisch/tables/${id}/say`, { text, ...extra });
    setBusy(false);
    if (!got.ok) {
      // A muted sender is told how long; the server sends the time with the code.
      setNotice({ text: refusal(t, got.code, { mutedMs: got.mutedMs }), bad: true });
      if (got.code === "gone") refresh();
      return;
    }
    if (got.body.kind === "suggest") {
      setSuggestion({ original: text, zh: got.body.zh, ticket: got.body.ticket });
      return;
    }
    setSuggestion(null);
    setDraft("");
    if (got.body.nudge) setNotice({ text: t.nudge, bad: false });
    refresh();
  }

  async function filters(to: { mouth?: boolean; ears?: boolean }) {
    const got = await send(`/api/stammtisch/tables/${id}/filters`, to);
    if (got.ok) reset();
    else setNotice({ text: refusal(t, got.code), bad: true });
  }

  async function leave(to: string) {
    await fetch(`/api/stammtisch/tables/${id}`, { method: "DELETE" }).catch(() => undefined);
    router.push(to);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${href(locale, `stammtisch/${id}`)}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-5" data-stammtisch-table style={{ "--st-composer": `${composerH}px` } as CSSProperties}>
      <header className="flex flex-col gap-3">
        {topic && <h2 className="mb-0 font-heading text-2xl font-semibold text-fg-primary wrap-anywhere">{fill(t.topicIs, { topic })}</h2>}
        <ul aria-label={t.people} className="m-0 flex list-none flex-wrap gap-2 p-0" data-stammtisch-people>
          {view.people.map((p) => (
            <li key={p.n} className={`inline-flex min-h-9 max-w-full items-center gap-2 rounded-full border px-3 text-sm ${p.me ? "border-accent bg-accent-tint" : "border-border-subtle"} ${p.here ? "text-fg-primary" : "text-fg-muted"}`}>
              <span className="min-w-0 truncate">{p.name}</span>
              {p.me && <span className="text-fg-secondary">({t.you})</span>}
              {!p.here && <span>· {t.away}</span>}
            </li>
          ))}
          {view.heidi && <li className="inline-flex min-h-9 items-center rounded-full border border-border-subtle px-3 text-sm text-fg-primary">{t.heidi}</li>}
        </ul>
        {others.length === 0 && <p className="mb-0 text-base text-fg-secondary">{view.heidi ? t.heidiHere : t.alone}</p>}

        {/* The table's shared goal: everybody's lines in Zurich German fill one bar. */}
        <div data-stammtisch-meter>
          <p className={`mb-1 text-sm font-medium ${reached ? "text-accent" : "text-fg-primary"}`} role={reached ? "status" : undefined}>
            {reached ? t.goalReached : fill(t.meter, { n: String(view.meter), goal: String(view.goal) })}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-surface-sunk" role="progressbar" aria-valuemin={0} aria-valuemax={view.goal} aria-valuenow={Math.min(view.meter, view.goal)} aria-label={fill(t.meter, { n: String(view.meter), goal: String(view.goal) })}>
            <div className="h-full rounded-full bg-accent transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${Math.min(100, (view.meter / Math.max(1, view.goal)) * 100)}%` }} />
          </div>
          <p className="mb-0 mt-1 text-sm text-fg-secondary">
            {fill(t.score, { points: String(view.me.points), own: String(view.me.own), helped: String(view.me.helped) })} · {fill(t.today, { n: String(view.me.left) })}
          </p>
        </div>
      </header>

      <ol className="m-0 flex list-none flex-col gap-3 p-0" aria-live="polite" data-stammtisch-lines>
        {lines.length === 0 && <li className="text-base text-fg-secondary">{t.empty}</li>}
        {lines.map((line) => (
          <li key={line.seq} className={`flex min-w-0 max-w-[85%] flex-col ${line.mine ? "items-end self-end" : "items-start self-start"}`} data-mark={line.mark}>
            <span className="text-sm text-fg-muted">{nameOf(line)}</span>
            {line.text === null ? (
              <span className="rounded-control border border-dashed border-border-strong px-3 py-2 text-sm italic text-fg-secondary wrap-anywhere">{t.filteredEmpty}</span>
            ) : (
              <span lang={line.mark === "plain" || line.mark === "filtered" ? undefined : display.tag} className={`rounded-control px-3 py-2 text-base leading-relaxed wrap-anywhere ${line.mine ? "bg-action text-on-action" : "bg-surface-raised text-fg-primary"}`}>
                {line.text}
              </span>
            )}
            {line.mark !== "plain" && line.from !== "heidi" && <span className="text-xs text-fg-muted">{t.marks[line.mark]}</span>}
            {line.mine && line.mark === "filtered" && <span className="text-xs text-fg-muted wrap-anywhere">{t.filteredMine}</span>}
            {line.sentAs && <span lang={display.tag} className="max-w-full text-sm text-fg-secondary wrap-anywhere">{fill(t.sentAs, { text: line.sentAs })}</span>}
          </li>
        ))}
      </ol>
      {/* Where the newest line is scrolled to: its margin is the composer and the dock, so nothing covers it. */}
      <div ref={end} aria-hidden data-stammtisch-end className="-mt-5 h-px scroll-mb-[calc(var(--st-composer)+var(--dock-room)+1rem)]" />

      {suggestion && (
        <section aria-labelledby="st-suggest" className="rounded-control border border-accent bg-accent-tint p-4" data-stammtisch-suggest>
          <h3 id="st-suggest" className="mb-1 text-sm font-medium text-fg-secondary">{t.suggestTitle}</h3>
          <p lang={display.tag} className="mb-0 font-heading text-xl font-semibold text-fg-primary wrap-anywhere">{suggestion.zh}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={PRIMARY} disabled={busy} onClick={() => say(suggestion.zh, { ticket: suggestion.ticket })}>{t.suggestSend}</button>
            <button
              type="button"
              className={QUIET}
              disabled={busy}
              onClick={() => {
                setDraft(suggestion.zh);
                setSuggestion(null);
              }}
            >
              {t.suggestEdit}
            </button>
            <button type="button" className={QUIET} disabled={busy} onClick={() => say(suggestion.original, { asIs: true })}>{t.suggestOwn}</button>
          </div>
        </section>
      )}

      {notice && <p role={notice.bad ? "alert" : "status"} className={`mb-0 text-base ${notice.bad ? "font-medium text-danger" : "text-fg-secondary"}`}>{notice.text}</p>}
      {offline && <p role="status" className="mb-0 text-sm text-fg-muted">{t.offline}</p>}

      {view.starters.length > 0 && !suggestion && (
        <div data-stammtisch-starters>
          <p className="kicker mb-1">{t.starters}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {view.starters.map((line) => (
              <li key={line} className="min-w-0">
                <button type="button" lang={display.tag} className="min-h-11 max-w-full rounded-control border border-border-subtle px-3 py-2 text-left text-sm text-fg-primary hover:border-border-strong wrap-anywhere" onClick={() => setDraft(line)}>
                  {line}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.unfiltered && (
        <fieldset className="m-0 min-w-0 rounded-control border border-border-subtle p-4" data-stammtisch-filters>
          <legend className="px-1 text-sm font-medium text-fg-secondary">{t.filtersTitle}</legend>
          <Switch on={view.me.mouth} label={t.mouth} hint={t.mouthHint} onChange={(mouth) => filters({ mouth })} />
          <Switch on={view.me.ears} label={t.ears} hint={t.earsHint} onChange={(ears) => filters({ ears })} />
        </fieldset>
      )}

      {/* In the flow, above the dock: sticky at the dock's edge, never under it. */}
      <div ref={composerBox} data-stammtisch-composer className="sticky bottom-[var(--dock-room)] z-10 -mx-1 flex min-w-0 flex-col gap-2 bg-surface-page px-1">
        {assist && <AssistButtons t={t.assist} dialect={dialect} draft={draft} onDraft={setDraft} context={{ table: id }} canReply={lines.length > 0 && !lines[lines.length - 1]!.mine} plansHref={href(locale, "plans")} />}
        <Composer value={draft} onChange={setDraft} onSend={(text) => void say(text)} busy={busy} t={chatT} modelT={modelT} placeholder={t.placeholder} locale={locale} />
      </div>

      <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border-subtle pt-3">
        <button type="button" className={LINK} onClick={copy}>{copied ? t.invited : t.invite}</button>
        {others.map((p) => (
          <button key={p.n} type="button" className={LINK} onClick={() => { setReported(false); setReporting({ n: p.n, name: p.name }); }}>
            {fill(t.reportTitle, { name: p.name })}
          </button>
        ))}
        <button type="button" className={LINK} onClick={() => leave(href(locale, "stammtisch"))}>{reached ? t.newTable : t.leave}</button>
      </footer>

      {reported && <p role="status" className="mb-0 text-base text-fg-secondary">{t.reported}</p>}
      {reporting && (
        <Report
          t={t}
          who={reporting}
          onCancel={() => setReporting(null)}
          onSend={async (reason, block) => {
            const got = await send(`/api/stammtisch/tables/${id}/report`, { seat: reporting.n, reason, block });
            setReporting(null);
            if (got.ok) setReported(true);
            else setNotice({ text: refusal(t, got.code), bad: true });
            refresh();
          }}
        />
      )}
    </div>
  );
}

function Switch({ on, label, hint, onChange }: { on: boolean; label: string; hint: string; onChange: (next: boolean) => void }) {
  return (
    <div className="py-2">
      <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left font-medium text-fg-primary">
        <span className="min-w-0">{label}</span>
        <span aria-hidden className={`relative inline-block h-6 w-11 shrink-0 rounded-full ${on ? "bg-accent" : "bg-surface-sunk"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface-page shadow transition-[left] motion-reduce:transition-none ${on ? "left-[1.375rem]" : "left-0.5"}`} />
        </span>
      </button>
      {!on && <p className="mb-0 text-sm leading-relaxed text-fg-secondary">{hint}</p>}
    </div>
  );
}

function Report({ t, who, onSend, onCancel }: { t: Words; who: { name: string }; onSend: (reason: string, block: boolean) => void; onCancel: () => void }) {
  const [reason, setReason] = useState<(typeof REASONS)[number]>("insult");
  const [block, setBlock] = useState(true);
  return (
    <form
      className="rounded-control border border-border-strong bg-surface-raised p-4"
      data-stammtisch-report
      onSubmit={(e) => {
        e.preventDefault();
        onSend(reason, block);
      }}
    >
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 font-heading text-lg font-semibold text-fg-primary wrap-anywhere">{fill(t.reportTitle, { name: who.name })}</legend>
        {REASONS.map((r) => (
          <label key={r} className="flex min-h-11 items-center gap-3 text-fg-primary">
            <input type="radio" name="reason" className="h-5 w-5" checked={reason === r} onChange={() => setReason(r)} />
            {t.reportReasons[r]}
          </label>
        ))}
      </fieldset>
      <label className="mt-2 flex min-h-11 items-center gap-3 text-fg-primary">
        <input type="checkbox" className="h-5 w-5" checked={block} onChange={(e) => setBlock(e.target.checked)} />
        {t.reportBlock}
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="submit" className={PRIMARY}>{t.reportSend}</button>
        <button type="button" className={QUIET} onClick={onCancel}>{t.reportCancel}</button>
      </div>
    </form>
  );
}
