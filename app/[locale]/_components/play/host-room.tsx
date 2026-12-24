"use client";

import { useState } from "react";
import { renderSVG } from "uqr";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore, useClientValue } from "@/lib/browser/store";
import { playStore } from "@/lib/browser/play-store";
import { withRoom } from "@/lib/domain/play/device";
import { optionLabels } from "@/lib/domain/play/questions";
import { DEFAULT_ROUND_SIZE, HOST_HEADER, ROOM_MAX_PLAYERS, ROUND_SIZES, type HostAction } from "@/lib/domain/play/room";
import type { RoomView } from "@/lib/domain/play/view";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { PRIMARY } from "../exercises/actions";
import type { SubjectOption } from "../../play/subjects";
import { SubjectPicker } from "./subject-picker";
import { PlayQuestion } from "./play-question";
import { Board } from "./board";
import { Podium } from "./podium";
import { Explanation } from "../exercises/explanation";
import { refusal, send } from "./api";
import { useMeaning } from "../shared/use-meaning";
import { secondsLeft, useRoom, useTick } from "./use-room";

const readOrigin = () => window.location.origin;

type HostProps = {
  t: Dictionary["play"];
  words: ExerciseWords;
  locale: Locale;
  options: readonly SubjectOption[];
  /** A room this browser already hosts, from `?code=` (a reload, a second tab). */
  resume: string | null;
  /** The subject to start on, from `?subject=` (a group's page); one of `options`, else everything. */
  initial?: string;
};

/**
 * Leading a live round: pick what, open the room, show the code, run it.
 *
 * The host need not be signed in. Opening a room returns a secret that only
 * this browser keeps (`heidi.play.v1`), and every button sends it; the code
 * goes into the address, so a reload comes back to the same room.
 */
export function HostRoom(props: HostProps) {
  return (
    <ExerciseWordsProvider {...props.words}>
      <Host {...props} />
    </ExerciseWordsProvider>
  );
}

function Host({ t, words, locale, options, resume, initial }: HostProps) {
  const device = useBrowserStore(playStore);
  const [code, setCode] = useState<string | null>(resume);
  const secret = code ? device?.rooms[code]?.host : undefined;

  if (!code || !secret) {
    return (
      <Setup
        t={t}
        options={options}
        initial={initial && options.some((o) => o.key === initial) ? initial : "all"}
        onOpen={(made) => {
          playStore.write(withRoom(playStore.read(), made.code, { host: made.hostSecret }, Date.now()));
          window.history.replaceState(null, "", `${href(locale, "play/host")}?code=${made.code}`);
          setCode(made.code);
        }}
      />
    );
  }
  return <Running t={t} words={words} locale={locale} code={code} secret={secret} options={options} onNew={() => setCode(null)} />;
}

function Setup({ t, options, initial, onOpen }: { t: Dictionary["play"]; options: readonly SubjectOption[]; initial: string; onOpen: (made: { code: string; hostSecret: string }) => void }) {
  const [subject, setSubject] = useState(initial);
  const [size, setSize] = useState<number>(DEFAULT_ROUND_SIZE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setBusy(true);
    setError(null);
    const sent = await send<{ code: string; hostSecret: string }>("/api/play/rooms", { subject, size });
    setBusy(false);
    if (sent.ok) onOpen(sent.body);
    else setError(refusal(t, sent.code));
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <SubjectPicker t={t} options={options} value={subject} onChange={setSubject} id="host-subject" />
      <fieldset className="flex min-w-0 flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium text-fg-secondary">{t.size}</legend>
        <div className="flex flex-wrap gap-2">
          {ROUND_SIZES.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={size === n}
              onClick={() => setSize(n)}
              className={`min-h-11 rounded-control border px-4 text-base ${size === n ? "border-action bg-action text-on-action" : "border-border-strong text-fg-primary hover:bg-surface-raised"}`}
            >
              {fill(t.sizeN, { n: String(n) })}
            </button>
          ))}
        </div>
      </fieldset>
      <button type="button" onClick={open} disabled={busy} className={`${PRIMARY} self-start`} data-host-open>
        {t.open}
      </button>
      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
    </div>
  );
}

function Running({
  t,
  words,
  locale,
  code,
  secret,
  options,
  onNew,
}: {
  t: Dictionary["play"];
  words: ExerciseWords;
  locale: Locale;
  code: string;
  secret: string;
  options: readonly SubjectOption[];
  onNew: () => void;
}) {
  const room = useRoom(code, { host: secret });
  const now = useTick(room.view?.phase === "question");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const origin = useClientValue(readOrigin, "");
  const joinUrl = `${origin}${href(locale, "play")}?code=${code}`;

  async function act(action: HostAction) {
    setBusy(true);
    setError(null);
    const sent = await send<{ ok: true }>(`/api/play/rooms/${code}/host`, { action }, { [HOST_HEADER]: secret });
    setBusy(false);
    // A double press answers `not-now`: the room already moved, which is what was wanted.
    if (!sent.ok && sent.code !== "not-now") setError(refusal(t, sent.code));
    room.refresh();
  }

  if (room.gone) {
    return (
      <div className="flex flex-col gap-4">
        <p className="mb-0 text-base text-fg-secondary">{t.errors.gone}</p>
        <button type="button" onClick={onNew} className={`${PRIMARY} self-start`}>
          {t.newRound}
        </button>
      </div>
    );
  }
  const view = room.view;
  if (!view) return <p className="text-base text-fg-muted">…</p>;
  const subject = options.find((o) => o.key === view.subject)?.label ?? t.everything;

  return (
    <div className="flex min-w-0 flex-col gap-6" data-host-phase={view.phase}>
      {view.phase === "lobby" && (
        <Lobby t={t} code={code} joinUrl={joinUrl} view={view} subject={subject} busy={busy} onStart={() => act("start")} />
      )}

      {(view.phase === "question" || view.phase === "reveal") && view.question && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="mb-0 font-mono text-caption tabular-nums text-fg-muted">
              {fill(t.questionOf, { n: String(view.q + 1), total: String(view.total) })} · {t.code} {code}
            </p>
            {view.phase === "question" && (
              <p className="mb-0 font-heading text-2xl font-semibold tabular-nums text-fg-primary" aria-live="off">
                {fill(t.secondsLeft, { s: String(secondsLeft(room.deadline, now)) })}
              </p>
            )}
          </div>

          <PlayQuestion key={`${view.q}-${view.phase}`} item={view.question} inert />

          {view.phase === "question" ? (
            <div className="flex flex-wrap items-center gap-4">
              <p className="mb-0 text-base text-fg-secondary" data-host-answered>
                {fill(t.answered, { n: String(room.answered ?? 0), total: String(view.players) })}
              </p>
              <button type="button" onClick={() => act("reveal")} disabled={busy} className={PRIMARY}>
                {t.revealNow}
              </button>
            </div>
          ) : (
            <>
              <Counts t={t} view={view} words={words} />
              {/* The why on the shared screen: the moment the room talks about the answer. */}
              <Explanation item={view.question} />
              {view.board && view.board.length > 0 && (
                <Board t={t} lines={view.board.map((b) => ({ rank: b.rank, nickname: b.nickname, value: String(b.score) }))} valueLabel={t.colPoints} />
              )}
              <button type="button" onClick={() => act("next")} disabled={busy} className={`${PRIMARY} self-start`} data-host-next>
                {view.q + 1 < view.total ? t.next : t.toPodium}
              </button>
            </>
          )}
        </>
      )}

      {view.phase === "podium" && (
        <>
          <Podium t={t} board={view.board ?? []} />
          <button type="button" onClick={onNew} className={`${PRIMARY} self-start`}>
            {t.newRound}
          </button>
        </>
      )}

      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
      {room.offline && <p className="mb-0 text-sm text-fg-muted">{t.errors.network}</p>}
    </div>
  );
}

function Lobby({
  t,
  code,
  joinUrl,
  view,
  subject,
  busy,
  onStart,
}: {
  t: Dictionary["play"];
  code: string;
  joinUrl: string;
  view: RoomView;
  subject: string;
  busy: boolean;
  onStart: () => void;
}) {
  const names = view.names ?? [];
  return (
    <>
      <div className="flex min-w-0 flex-wrap items-center gap-6">
        {joinUrl.startsWith("http") && (
          <div
            role="img"
            aria-label={t.qrAlt}
            className="h-44 w-44 shrink-0 rounded-control border border-border-subtle bg-white p-2 [&_svg]:h-full [&_svg]:w-full"
            dangerouslySetInnerHTML={{ __html: renderSVG(joinUrl, { border: 1, ecc: "M" }) }}
          />
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <p className="mb-0 text-sm text-fg-secondary">{t.joinAt}</p>
          <p className="mb-0 wrap-anywhere font-mono text-base text-fg-primary">{joinUrl.replace(/^https?:\/\//, "").replace(/\?.*$/, "")}</p>
          <p className="mb-0 mt-2 text-sm text-fg-secondary">{t.withCode}</p>
          <p className="mb-0 font-mono text-5xl font-semibold tracking-[0.12em] text-fg-primary" data-room-code>
            {code}
          </p>
        </div>
      </div>
      <p className="mb-0 text-base text-fg-secondary">
        {subject} · {fill(t.sizeN, { n: String(view.total) })}
      </p>
      <div className="flex min-w-0 flex-col gap-2">
        <p className="mb-0 text-sm font-medium text-fg-secondary" data-host-players={view.players}>
          {fill(t.players, { n: String(view.players), max: String(ROOM_MAX_PLAYERS) })}
        </p>
        {names.length === 0 ? (
          <p className="mb-0 text-base text-fg-muted">{t.waiting}</p>
        ) : (
          <ul className="flex min-w-0 flex-wrap gap-2">
            {names.map((name) => (
              <li key={name} className="min-w-0 max-w-full wrap-anywhere rounded-control bg-surface-raised px-3 py-1.5 text-base text-fg-primary">
                {name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="button" onClick={onStart} disabled={busy || view.players === 0} className={`${PRIMARY} self-start`} data-host-start>
        {t.startRound}
      </button>
    </>
  );
}

/** How many chose each answer, the right one marked: the host's screen after a question. */
function Counts({ t, view, words }: { t: Dictionary["play"]; view: RoomView; words: ExerciseWords }) {
  const { text: read } = useMeaning();
  if (!view.question || !view.counts) return null;
  const labels = optionLabels(view.question, { yes: words.t.verifyYes, no: words.t.verifyNo }, read);
  const most = Math.max(1, ...view.counts);
  return (
    <ul className="flex min-w-0 flex-col gap-2" aria-label={t.countsLabel} data-host-counts>
      {labels.map((label, i) => {
        const right = i === view.answer;
        const n = view.counts![i] ?? 0;
        return (
          <li key={`${i}-${label}`} className="flex min-w-0 flex-col gap-1">
            <div className="flex min-w-0 items-baseline justify-between gap-3">
              <span className={`min-w-0 wrap-anywhere text-base ${right ? "font-semibold text-fg-primary" : "text-fg-secondary"}`}>
                {right && <span aria-hidden="true">✓ </span>}
                {label}
                {right && <span className="sr-only"> ({t.right})</span>}
              </span>
              <span className="shrink-0 font-mono text-base tabular-nums text-fg-primary">{n}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-sunk" aria-hidden="true">
              <div className={`h-2 rounded-full ${right ? "bg-correct" : "bg-border-strong"}`} style={{ width: `${(n / most) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
