"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { fill } from "@/lib/i18n/fill";
import { href } from "@/lib/i18n/routes";
import { duo, duoMissed, duoOver, duoScore, personsTurn, startDuo, type DuoMode, type DuoState, type DuoTurn } from "@/lib/domain/play/duo";
import type { Voice } from "@/lib/domain/review/recordings";
import type { Role } from "@/lib/situations/pack";
import { useDisplay } from "../course/use-display";
import { useCourse } from "../course/course-provider";
import { PRIMARY, QUIET, SECONDARY } from "../exercises/actions";
import { optionClass } from "../exercises/chrome";
import { SessionLink } from "../session/links";
import { useSpeech } from "../voice/use-speech";
import { playFile, useAudioIndex } from "../voice/listen-line";
import { audioFor } from "@/lib/voice/audio-files";
import { useVoiceSettings } from "../voice/use-voice-settings";
import { readAloud } from "@/lib/voice/read-aloud";
import { Meaning } from "../shared/meaning";
import { voicesOfScene } from "./heard-question";

type VoiceT = Pick<Dictionary["situationRun"]["turnLoop"], "voicePerson" | "voiceMachine" | "voiceNone">;

/**
 * The cooperative dialogue game (G02), drawn: the rules are
 * `lib/domain/play/duo.ts`. Two people at one screen take the two sides of
 * the activity's exchange and share one score; alone, the course plays the
 * other side from its own lines, heard where a person has recorded them and
 * otherwise read out in Standard German by a labelled machine voice.
 */
export function DuoGame({
  locale,
  scene,
  turns,
  seats,
  t,
  voiceT,
}: {
  locale: Locale;
  scene: string;
  turns: readonly DuoTurn[];
  /** The activity's role name for each side of the scene, in the reader's explanation language. */
  seats: Readonly<Record<Role, string>>;
  t: Dictionary["learning"]["duo"];
  voiceT: VoiceT;
}) {
  const [mode, setMode] = useState<DuoMode | null>(null);
  const [choice, setChoice] = useState<DuoMode>("pair");

  if (!mode) {
    return (
      <form
        className="flex min-w-0 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          setMode(choice);
        }}
        data-duo-setup
      >
        <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 text-sm font-medium text-fg-secondary">{t.how}</legend>
          {(["pair", "solo"] as const).map((m) => (
            <label key={m} className="flex min-h-11 min-w-0 items-start gap-3 text-base text-fg-primary">
              <input type="radio" name="duo-mode" value={m} checked={choice === m} onChange={() => setChoice(m)} className="mt-1 size-5 shrink-0 accent-fg-primary" />
              <span className="min-w-0">
                {m === "pair" ? t.pair : t.solo}
                <span className="block text-sm text-fg-secondary">{m === "pair" ? fill(t.pairNote, { a: seats.other, b: seats.learner }) : fill(t.soloNote, { role: seats.learner, other: seats.other })}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className={`${PRIMARY} self-start`} data-duo-start>
          {t.start}
        </button>
      </form>
    );
  }
  return <Game key={mode} locale={locale} scene={scene} turns={turns} seats={seats} t={t} voiceT={voiceT} mode={mode} onAgain={() => setMode(null)} />;
}

function Game({
  locale,
  scene,
  turns,
  seats,
  t,
  voiceT,
  mode,
  onAgain,
}: Omit<Parameters<typeof DuoGame>[0], never> & { mode: DuoMode; onAgain: () => void }) {
  const [state, send] = useReducer(duo, undefined, () => startDuo(turns, mode));

  if (duoOver(state)) return <Done state={state} locale={locale} scene={scene} t={t} onAgain={onAgain} />;

  const turn = state.turns[state.at]!;
  const before = state.turns[state.at - 1];
  const handOver = mode === "pair" && before !== undefined && before.seat !== turn.seat;
  return (
    <section aria-live="polite" className="flex min-w-0 flex-col gap-4" data-duo-turn={state.at} data-duo-seat={turn.seat}>
      <p className="mb-0 font-mono text-caption tabular-nums text-fg-muted">{fill(t.turnOf, { n: String(state.at + 1), total: String(state.turns.length) })}</p>
      {personsTurn(state) ? (
        <PersonTurn state={state} turn={turn} seats={seats} t={t} handOver={handOver} send={send} />
      ) : (
        <CourseTurn key={state.at} turn={turn} scene={scene} who={seats[turn.seat]} t={t} voiceT={voiceT} onNext={() => send({ kind: "next" })} />
      )}
    </section>
  );
}

function PersonTurn({
  state,
  turn,
  seats,
  t,
  handOver,
  send,
}: {
  state: DuoState;
  turn: DuoTurn;
  seats: Readonly<Record<Role, string>>;
  t: Dictionary["learning"]["duo"];
  handOver: boolean;
  send: (event: Parameters<typeof duo>[1]) => void;
}) {
  const display = useDisplay();
  return (
    <>
      {handOver && (
        <p className="mb-0 text-base font-medium text-fg-primary" data-duo-handover>
          {fill(t.handOver, { role: seats[turn.seat] })}
        </p>
      )}
      <p className="kicker mb-0">{fill(t.whose, { role: seats[turn.seat] })}</p>
      <p className="mb-0 text-sm font-medium text-fg-secondary">{t.say}</p>
      <p lang={display.bridgeTag} className="mb-0 wrap-anywhere font-heading text-2xl font-semibold leading-snug tracking-display text-fg-primary">
        «<Meaning text={turn.bridge} />»
      </p>
      {state.hinted && (
        <p lang={display.tag} className="mb-0 wrap-anywhere text-base text-dialect" data-duo-hint>
          «{turn.options[turn.answer]}»
        </p>
      )}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {turn.options.map((option, index) => {
          const ruledOut = state.wrong.includes(index);
          return (
            <li key={`${index}:${option}`} className="min-w-0">
              <button
                type="button"
                lang={display.tag}
                disabled={ruledOut}
                onClick={() => send({ kind: "pick", index })}
                className={`${optionClass(index, ruledOut ? index : null, ruledOut ? -1 : index, true)} w-full`}
                data-duo-option={index}
              >
                {option}
              </button>
            </li>
          );
        })}
      </ul>
      {state.wrong.length > 0 && (
        <p role="status" className="mb-0 text-sm text-incorrect-ink">
          {t.notThat}
        </p>
      )}
      {!state.hinted && (
        <button type="button" onClick={() => send({ kind: "hint" })} className={`${QUIET} self-start`} data-duo-hint-button>
          {t.hint}
        </button>
      )}
    </>
  );
}

/** The other side, played by the course: its line, heard where it can be, then «next». */
function CourseTurn({ turn, scene, who, t, voiceT, onNext }: { turn: DuoTurn; scene: string; who: string; t: Dictionary["learning"]["duo"]; voiceT: VoiceT; onNext: () => void }) {
  const display = useDisplay();
  const course = useCourse().id;
  useAudioIndex(course);
  const voice = useVoiceSettings();
  const speech = useSpeech(voice.settings.rate);
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const player = useRef<HTMLAudioElement | null>(null);
  const line = turn.options[turn.answer]!;

  useEffect(() => {
    let live = true;
    void voicesOfScene(scene, course).then((all) => {
      if (live) setVoices(all.filter((v) => v.line === turn.line));
    });
    return () => {
      live = false;
      player.current?.pause();
    };
  }, [scene, turn.line, course]);

  // What the machine voice may read for this turn: the line, its meaning, or nothing (`readAloud`).
  const reading = readAloud({ target: line, bridge: turn.bridge }, display.voice);
  // Its pre-generated file where there is one (`audio-files.ts`): then the device needs no voice of its own.
  const file = reading ? audioFor(course, reading.text) : null;
  const by = voices === null ? null : voices.length > 0 ? "person" : reading && (file || speech.supported) ? "machine" : "none";

  function play() {
    player.current?.pause();
    speech.stop();
    if (by === "person" && voices?.[0]) {
      const audio = new Audio(`/api/review/recording/${voices[0].id}`);
      player.current = audio;
      void audio.play().catch(() => undefined);
    } else if (by === "machine" && reading) {
      if (file) player.current = playFile(file, voice.settings.rate, (played) => !played && speech.speak(reading.text));
      else speech.speak(reading.text);
    }
  }

  return (
    <>
      <p className="kicker mb-0">{fill(t.partner, { role: who })}</p>
      <p lang={display.tag} className="mb-0 wrap-anywhere font-heading text-2xl font-semibold leading-snug tracking-display text-dialect">
        «{line}»
      </p>
      <p lang={display.bridgeTag} className="mb-0 wrap-anywhere text-base text-fg-secondary">
        <Meaning text={turn.bridge} />
      </p>
      {by !== null && (
        <p className="mb-0 text-caption text-fg-muted" data-duo-voice={by}>
          {by === "person" ? voiceT.voicePerson : by === "machine" ? voiceT.voiceMachine : voiceT.voiceNone}
        </p>
      )}
      <div className="flex min-w-0 flex-wrap gap-3">
        {by !== null && by !== "none" && (
          <button type="button" onClick={play} className={SECONDARY}>
            {t.play}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            player.current?.pause();
            speech.stop();
            onNext();
          }}
          className={PRIMARY}
          data-duo-next
        >
          {t.next}
        </button>
      </div>
    </>
  );
}

function Done({ state, locale, scene, t, onAgain }: { state: DuoState; locale: Locale; scene: string; t: Dictionary["learning"]["duo"]; onAgain: () => void }) {
  const display = useDisplay();
  const { clean, taken } = duoScore(state);
  const missed = duoMissed(state);
  return (
    <div className="flex min-w-0 flex-col gap-6" data-duo-done>
      <p className="mb-0 font-heading text-3xl font-semibold tracking-display text-fg-primary" data-duo-score={`${clean}/${taken}`}>
        {fill(state.mode === "pair" ? t.donePair : t.doneSolo, { clean: String(clean), taken: String(taken) })}
      </p>
      <section aria-labelledby="duo-missed" className="flex min-w-0 flex-col gap-3">
        <h2 id="duo-missed" className="mb-0 font-heading text-xl font-semibold text-fg-primary">
          {t.missedTitle}
        </h2>
        {missed.length === 0 ? (
          <p className="mb-0 text-base text-fg-secondary">{t.allClean}</p>
        ) : (
          <ol className="m-0 flex list-none flex-col gap-3 p-0">
            {missed.map((turn) => (
              <li key={turn.line} className="min-w-0 border-b border-border-subtle pb-3" data-duo-missed={turn.line}>
                <span lang={display.tag} className="block wrap-anywhere text-base text-fg-primary">
                  «{turn.options[turn.answer]}»
                </span>
                <span lang={display.bridgeTag} className="block wrap-anywhere text-sm text-fg-secondary">
                  <Meaning text={turn.bridge} />
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {/* Practise alone, with feedback after every answer: the situation's own sitting, and its guided run. */}
        <SessionLink locale={locale} scope={{ kind: "scene", id: scene }} className={`${PRIMARY} inline-flex items-center justify-center`}>
          {t.practise}
        </SessionLink>
        <Link href={href(locale, `situations/${scene}/run`)} prefetch={false} className="inline-flex min-h-11 items-center text-link underline underline-offset-4 hover:text-accent">
          {t.run}
        </Link>
        <button type="button" onClick={onAgain} className={QUIET}>
          {t.again}
        </button>
      </div>
    </div>
  );
}
