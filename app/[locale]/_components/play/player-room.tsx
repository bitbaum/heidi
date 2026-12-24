"use client";

import { useState } from "react";
import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";
import { fill } from "@/lib/i18n/fill";
import { useBrowserStore } from "@/lib/browser/store";
import { playStore } from "@/lib/browser/play-store";
import { withNickname, withRoom } from "@/lib/domain/play/device";
import { cleanNickname } from "@/lib/domain/play/nickname";
import { optionLabels } from "@/lib/domain/play/questions";
import { PLAYER_HEADER, isRoomCode } from "@/lib/domain/play/room";
import { ExerciseWordsProvider, type ExerciseWords } from "../exercises/words";
import { PRIMARY } from "../exercises/actions";
import { NicknameField } from "./nickname-field";
import { PlayQuestion } from "./play-question";
import { Board } from "./board";
import { PlayerSafety, useHiddenNames } from "./player-safety";
import { Podium } from "./podium";
import { Explanation } from "../exercises/explanation";
import { refusal, send } from "./api";
import { useMeaning } from "../shared/use-meaning";
import { secondsLeft, useRoom, useTick } from "./use-room";

type PlayerProps = {
  t: Dictionary["play"];
  words: ExerciseWords;
  micT: Dictionary["chat"];
  locale: Locale;
  /** From `?code=`: the QR code and the link carry it, so nobody types it. */
  initialCode: string | null;
  signedInAs: string | null;
  /** What each subject is called, for the lobby line. */
  subjects: Record<string, string>;
};

/**
 * Playing in somebody's live round, on a phone: a code and a name, then each
 * question as it opens, the answer and the board after it, the podium at the
 * end. The browser keeps the player's secret (`heidi.play.v1`), so a reload or
 * a phone that locked comes back into the same round.
 */
export function PlayerRoom(props: PlayerProps) {
  return (
    <ExerciseWordsProvider {...props.words}>
      <Player {...props} />
    </ExerciseWordsProvider>
  );
}

function Player(props: PlayerProps) {
  const { initialCode, locale } = props;
  const device = useBrowserStore(playStore);
  const [left, setLeft] = useState(false);
  const code = isRoomCode(initialCode) && !left ? initialCode : null;
  const [joined, setJoined] = useState<string | null>(null);
  const active = joined ?? code;
  const token = active ? device?.rooms[active]?.token : undefined;

  if (active && token) {
    return (
      <Playing
        {...props}
        code={active}
        token={token}
        onLeave={() => {
          setJoined(null);
          setLeft(true);
          window.history.replaceState(null, "", href(locale, "play"));
        }}
      />
    );
  }
  return (
    <Join
      {...props}
      code={code ?? ""}
      onJoined={(c) => {
        window.history.replaceState(null, "", `${href(locale, "play")}?code=${c}`);
        setJoined(c);
      }}
    />
  );
}

function Join({ t, micT, locale, code: initial, signedInAs, onJoined }: PlayerProps & { code: string; onJoined: (code: string) => void }) {
  const device = useBrowserStore(playStore);
  const [code, setCode] = useState(initial);
  const [typed, setTyped] = useState<string | null>(null);
  const nickname = typed ?? device?.nickname ?? "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join() {
    const digits = code.replace(/\D/g, "");
    if (!isRoomCode(digits)) return setError(t.errors.code);
    const name = signedInAs ?? cleanNickname(nickname);
    if (!name) return setError(t.errors.nickname);
    setBusy(true);
    setError(null);
    const sent = await send<{ token: string; nickname: string }>(`/api/play/rooms/${digits}/join`, { nickname: name });
    setBusy(false);
    if (!sent.ok) return setError(refusal(t, sent.code));
    let next = withRoom(playStore.read(), digits, { token: sent.body.token }, Date.now());
    if (!signedInAs) next = withNickname(next, name);
    playStore.write(next);
    onJoined(digits);
  }

  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void join();
      }}
      data-play-join
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor="play-code" className="text-sm font-medium text-fg-secondary">
          {t.code}
        </label>
        <input
          id="play-code"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9 ]*"
          maxLength={7}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="min-h-12 w-44 rounded-control border border-border-strong bg-surface-page px-3 font-mono text-2xl tracking-[0.12em] text-fg-primary"
        />
        <p className="mb-0 text-caption text-fg-muted">{t.codeHint}</p>
      </div>
      <NicknameField t={t} micT={micT} locale={locale} value={nickname} onChange={setTyped} signedInAs={signedInAs} />
      <button type="submit" disabled={busy} className={`${PRIMARY} self-start`}>
        {t.join}
      </button>
      {error && (
        <p role="alert" className="mb-0 text-sm text-incorrect-ink">
          {error}
        </p>
      )}
    </form>
  );
}

function Playing({ t, words, locale, code, token, subjects, onLeave }: PlayerProps & { code: string; token: string; onLeave: () => void }) {
  const room = useRoom(code, { token });
  const view = room.view;
  const now = useTick(view?.phase === "question");
  /** Which question this phone answered, so «sent» shows at once, before the next poll. */
  const [sentFor, setSentFor] = useState<number | null>(null);
  const [late, setLate] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(q: number, index: number) {
    if (index < 0) return;
    setSentFor(q);
    setError(null);
    const sent = await send<{ counted: boolean }>(`/api/play/rooms/${code}/answer`, { q, choice: index }, { [PLAYER_HEADER]: token });
    if (!sent.ok) {
      if (sent.code === "closed") setLate(q);
      else {
        setSentFor(null);
        setError(refusal(t, sent.code));
      }
    }
    room.refresh();
  }

  const { text: read } = useMeaning();
  if (room.gone) {
    return (
      <div className="flex flex-col gap-4">
        <p className="mb-0 text-base text-fg-secondary">{t.errors.gone}</p>
        <button type="button" onClick={onLeave} className={`${PRIMARY} self-start`}>
          {t.joinAnother}
        </button>
      </div>
    );
  }
  if (!view) return <p className="text-base text-fg-muted">…</p>;
  const me = view.me;
  const yesNo = { yes: words.t.verifyYes, no: words.t.verifyNo };

  return (
    <div className="flex min-w-0 flex-col gap-5" data-player-phase={view.phase}>
      {me && (
        <p className="mb-0 flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm text-fg-secondary">
          <span className="min-w-0 wrap-anywhere font-medium text-fg-primary">{me.nickname}</span>
          <span className="font-mono tabular-nums">{fill(t.standing, { rank: String(me.rank), score: String(me.score) })}</span>
        </p>
      )}

      {view.phase === "lobby" && (
        <div className="flex flex-col gap-2">
          <p className="mb-0 font-heading text-2xl font-semibold text-fg-primary">{t.inLobby}</p>
          <p className="mb-0 text-base text-fg-secondary">
            {subjects[view.subject] ?? t.everything} · {fill(t.sizeN, { n: String(view.total) })} · {fill(t.inRoom, { n: String(view.players) })}
          </p>
        </div>
      )}

      {view.phase === "question" && view.question && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <p className="mb-0 font-mono text-caption tabular-nums text-fg-muted">{fill(t.questionOf, { n: String(view.q + 1), total: String(view.total) })}</p>
            <p className="mb-0 font-heading text-xl font-semibold tabular-nums text-fg-primary">{fill(t.secondsLeft, { s: String(secondsLeft(room.deadline, now)) })}</p>
          </div>
          {late === view.q ? (
            <p className="mb-0 text-lg text-fg-secondary">{t.tooLate}</p>
          ) : me?.answered || sentFor === view.q ? (
            <p className="mb-0 text-lg text-fg-secondary" data-player-sent>
              {t.sent}
            </p>
          ) : secondsLeft(room.deadline, now) === 0 ? (
            <p className="mb-0 text-lg text-fg-secondary">{t.tooLate}</p>
          ) : (
            <PlayQuestion key={view.q} item={view.question} onChoose={(index) => void choose(view.q, index)} />
          )}
        </>
      )}

      {view.phase === "reveal" && view.question && (
        <>
          <p className="mb-0 font-mono text-caption tabular-nums text-fg-muted">{fill(t.questionOf, { n: String(view.q + 1), total: String(view.total) })}</p>
          <div className="flex flex-col gap-1" data-player-verdict={me?.right ? "right" : "wrong"}>
            <p className={`mb-0 font-heading text-3xl font-semibold ${me?.right ? "text-correct" : "text-incorrect-ink"}`}>
              {me?.right ? t.right : me?.answered ? t.wrong : t.noAnswer}
            </p>
            {me?.right && <p className="mb-0 font-mono text-lg tabular-nums text-fg-primary">{fill(t.plusPoints, { n: String(me.points ?? 0) })}</p>}
            {view.answer !== undefined && (
              <p className="mb-0 wrap-anywhere text-base text-fg-secondary">{fill(t.rightAnswer, { answer: optionLabels(view.question, yesNo, read)[view.answer] ?? "" })}</p>
            )}
          </div>
          {/* Why: the same explanation as in practice, on every phone, before the board. */}
          <Explanation item={view.question} missed={!me?.right} />
          {view.board && view.board.length > 0 && code && (
            <>
              <RoomBoard t={t} code={code} board={view.board} mine={me?.nickname} />
              <PlayerSafety t={t.safety} kind="room" id={code} names={view.board.map((b) => b.nickname).filter((n) => n !== me?.nickname)} />
            </>
          )}
          <p className="mb-0 text-sm text-fg-muted">{t.waitNext}</p>
        </>
      )}

      {view.phase === "podium" && (
        <>
          <Podium t={t} board={view.board ?? []} mine={me?.nickname} />
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <button type="button" onClick={onLeave} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {t.joinAnother}
            </button>
            <Link href={href(locale, "practice")} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
              {t.practiseOn}
            </Link>
          </div>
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

/** The room's board after a question, without the names this reader hid on this device. */
function RoomBoard({ t, code, board, mine }: { t: Dictionary["play"]; code: string; board: readonly { rank: number; nickname: string; score: number }[]; mine?: string }) {
  const hidden = useHiddenNames(`room:${code}`);
  return (
    <Board
      t={t}
      lines={board.filter((b) => b.nickname === mine || !hidden(b.nickname)).map((b) => ({ rank: b.rank, nickname: b.nickname, value: String(b.score), mine: b.nickname === mine }))}
      valueLabel={t.colPoints}
    />
  );
}
