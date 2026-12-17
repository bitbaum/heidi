"use client";

import { useEffect, useReducer, useRef } from "react";
import { usable } from "@bitbaum/speechkit";
import type { Dictionary } from "@/lib/i18n";
import type { SpeakStep as Step } from "@/lib/domain/situations/run";
import type { RunLine } from "@/lib/domain/situations/scene";
import { expectedLine, understood, type UnderstoodPlan } from "@/lib/domain/speaking/understood";
import { TURN_START, turn, turnLines } from "@/lib/domain/situations/turn-loop";
import { voicesOfLine } from "@/lib/domain/situations/hearing";
import { readAloud } from "@/lib/voice/read-aloud";
import { audioFor } from "@/lib/voice/audio-files";
import { useCourse } from "../../course/course-provider";
import { useDisplay } from "../../course/use-display";
import { Actions, PRIMARY, QUIET, SECONDARY } from "../../exercises/actions";
import { PROMPT_TEXT } from "../../exercises/chrome";
import { Meaning } from "../../shared/meaning";
import { useMeaning } from "../../shared/use-meaning";
import { useRecorder } from "../../speaking/use-recorder";
import { useSpeech } from "../../voice/use-speech";
import { playFile, useAudioIndex } from "../../voice/listen-line";
import { useVoiceSettings } from "../../voice/use-voice-settings";
import { useSceneVoices } from "../line-voices";

type T = Dictionary["situationRun"];

/**
 * One spoken turn with the other side of the scene (S08), after the learner
 * has said the line once on their own. The rules are
 * `lib/domain/situations/turn-loop.ts`; this draws the state and plays audio.
 *
 * WHAT IS HEARD. The other side's line in a PERSON's approved recording where
 * one exists (`useSceneVoices`); otherwise its German meaning read by the
 * device's or the server's voice (`lib/voice/speaker.ts` through `useSpeech`),
 * labelled as a machine reading Standard German — never a synthetic voice
 * over the dialect line, which no reviewed voice can say yet
 * (`lib/speech/synthetic-voices.ts`).
 *
 * WHAT IS SENT. The learner's take, once, to be written down for the meaning
 * check (`/api/transcribe`, as `UnderstoodCheck` does, by the same
 * `understoodPlan`: in the course's language and held to its line where the
 * recogniser writes it, else held to the meaning), and the screen says so
 * before the first take. Nothing is kept, and nothing is scored: a miss is
 * «I didn't catch that», the task stays, and the run records done or skipped.
 */
export function TurnLoop({ step, lines, plan, t, onDone }: { step: Step; lines: readonly RunLine[]; plan: UnderstoodPlan; t: T; onDone: (outcome: "done" | "skipped") => void }) {
  const display = useDisplay();
  const [state, send] = useReducer(turn, TURN_START);
  const { cue, reply } = turnLines(lines, step.line);
  const { text } = useMeaning();
  const recorder = useRecorder();
  const voice = useVoiceSettings();
  const speech = useSpeech(voice.settings.rate);
  const voices = useSceneVoices();
  const course = useCourse().id;
  useAudioIndex(course);
  const player = useRef<HTMLAudioElement | null>(null);
  /** A take cut off by «start over»: its recording is not checked, and a new one starts. */
  const discard = useRef(false);
  const tl = t.turnLoop;

  const recordingOf = (line: RunLine | null) => (line ? voicesOfLine(voices ?? [], line.index)[0] : undefined);
  // What the machine voice reads for a line nobody has recorded: never an English gloss (`readAloud`).
  // Its pre-generated file where there is one (`audio-files.ts`), so the device needs no voice of its own.
  const machineReading = (line: RunLine | null) => {
    const reading = line && !recordingOf(line) ? readAloud(line, display.voice) : null;
    const file = reading ? audioFor(course, reading.text) : null;
    return reading && (file || speech.supported) ? { ...reading, file } : null;
  };
  const machineReads = (line: RunLine | null) => machineReading(line) !== null;

  function silence() {
    player.current?.pause();
    player.current = null;
    speech.stop();
  }

  function play(line: RunLine | null) {
    silence();
    const recorded = recordingOf(line);
    const reading = machineReading(line);
    if (recorded) {
      const audio = new Audio(`/api/review/recording/${recorded.id}`);
      player.current = audio;
      const end = () => send({ kind: "ended" });
      audio.addEventListener("ended", end);
      audio.addEventListener("error", end);
      void audio.play().catch(end);
    } else if (reading?.file) {
      // A file that will not play: the device's voice reads it, where there is one.
      player.current = playFile(reading.file, voice.settings.rate, (played) => (played || !speech.supported ? send({ kind: "ended" }) : speech.speak(reading.text)));
    } else if (reading) {
      speech.speak(reading.text);
    } else {
      send({ kind: "ended" });
    }
  }

  // The machine voice ending is a state of `useSpeech`, not an event: read it as one.
  const wasSpeaking = useRef(false);
  useEffect(() => {
    if (speech.state === "speaking") wasSpeaking.current = true;
    else if (wasSpeaking.current || speech.state === "no-voice" || speech.state === "failed") {
      wasSpeaking.current = false;
      send({ kind: "ended" });
    }
  }, [speech.state]);

  // Play what the state asks for, once, when it starts asking.
  const playing = "playing" in state && state.playing;
  useEffect(() => {
    if (!playing) return;
    play(state.at === "reply" ? reply : cue);
    // Only on the edge into `playing`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, state.at]);

  // Silence on the way out.
  useEffect(() => () => silence(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // A take that ended: discarded and restarted, or checked for its meaning.
  useEffect(() => {
    if (state.at !== "recording") return;
    if (recorder.state === "error") return send({ kind: "taken", usable: false });
    if (recorder.state !== "done") return;
    if (discard.current) {
      discard.current = false;
      recorder.reset();
      void recorder.start();
      return;
    }
    const ok = recorder.delivery !== null && usable(recorder.delivery);
    send({ kind: "taken", usable: ok });
    if (!ok || !recorder.playbackUrl) return;
    const url = recorder.playbackUrl;
    void (async () => {
      try {
        const audio = await (await fetch(url)).blob();
        const body = new FormData();
        body.set("audio", audio);
        // The language the recogniser WRITES for this course: its own, or the one it translates into.
        body.set("language", plan.language);
        const response = await fetch("/api/transcribe", { method: "POST", body });
        const data = (await response.json()) as { text?: unknown };
        if (!response.ok || typeof data.text !== "string") return send({ kind: "failed" });
        send({ kind: "heard", text: data.text, verdict: understood(expectedLine(plan, step.task), data.text) });
      } catch {
        send({ kind: "failed" });
      }
    })();
    // On the recorder finishing, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recorder.state, state.at]);

  function speak() {
    silence();
    recorder.reset();
    send({ kind: state.at === "missed" ? "retry" : "record" });
    void recorder.start();
  }

  function interrupt() {
    silence();
    if (state.at === "recording") {
      discard.current = true;
      recorder.stop();
      send({ kind: "interrupt" });
      return;
    }
    recorder.reset();
    send({ kind: "interrupt" });
    void recorder.start();
  }

  function finish(kind: "next" | "skip") {
    silence();
    send({ kind });
    onDone(kind === "next" ? "done" : "skipped");
  }

  const heardLine = (line: RunLine, who: string) => (
    <div className="min-w-0">
      <p className="kicker mb-1">{who}</p>
      <p lang={display.tag} className="mb-0 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
        «{line.target}»
      </p>
      <p lang={display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-base text-fg-secondary">
        <Meaning text={line.bridge} />
      </p>
      <p className="mb-0 mt-1 text-caption text-fg-muted">{recordingOf(line) ? tl.voicePerson : machineReads(line) ? tl.voiceMachine : tl.voiceNone}</p>
    </div>
  );

  return (
    <div data-run-step="turn" data-turn={state.at}>
      <p className="kicker mb-0">{tl.title}</p>

      {cue && <div className="mt-4">{heardLine(cue, t.speakers.other)}</div>}

      <p className="mb-0 mt-6 font-heading text-lg font-semibold text-fg-primary">{t.turn.speakIn}</p>
      <p lang={display.bridgeTag} className={`${PROMPT_TEXT} mb-0 wrap-anywhere text-fg-primary`}>
        «{text(step.task.meaning)}»
      </p>

      {state.at === "prompt" && (
        <p className="mb-0 mt-4 max-w-measure text-sm leading-relaxed text-fg-muted">{plan.against === "line" ? t.turn.understoodNoteFaithful : t.turn.understoodNote}</p>
      )}
      {state.at === "recording" && (
        <p role="status" className="mb-0 mt-4 text-base text-fg-primary">
          {recorder.state === "recording" ? tl.recording : tl.starting}
        </p>
      )}
      {state.at === "checking" && (
        <p role="status" className="mb-0 mt-4 text-base text-fg-secondary">
          {t.turn.understoodBusy}
        </p>
      )}

      {state.at === "missed" && (
        <div role="status" data-turn-missed={state.why} className="oc-verdict mt-6 border-t border-border-subtle pt-5">
          <p className="mb-0 font-heading text-xl font-semibold text-fg-primary">{tl.missed}</p>
          <p className="mb-0 mt-2 max-w-measure text-base leading-relaxed text-fg-secondary">{tl.why[state.why]}</p>
          <p className="mb-0 mt-2 text-sm text-fg-muted">{tl.noScore}</p>
          {state.shown ? (
            <p lang={display.tag} className="mb-0 mt-4 wrap-anywhere font-heading text-xl font-semibold leading-snug tracking-display text-dialect">
              {step.task.model}
            </p>
          ) : (
            <button type="button" onClick={() => send({ kind: "show" })} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-link underline underline-offset-4 hover:text-accent">
              {tl.showLine}
            </button>
          )}
        </div>
      )}

      {state.at === "reply" && (
        <div role="status" className="oc-verdict mt-6 border-t border-border-subtle pt-5">
          <p className="kicker mb-0">{t.turn.understoodHeard}</p>
          <p lang={plan.against === "line" ? display.tag : display.bridgeTag} className="mb-0 mt-1 wrap-anywhere text-base text-fg-secondary">
            «{state.heard}»
          </p>
          <div className="mt-5">{reply ? heardLine(reply, t.speakers.other) : <p className="mb-0 text-base text-fg-secondary">{tl.noReply}</p>}</div>
        </div>
      )}

      <Actions>
        {(state.at === "prompt" || state.at === "missed") && (
          <button type="button" onClick={speak} className={PRIMARY}>
            {state.at === "missed" ? tl.again : tl.speak}
          </button>
        )}
        {state.at === "recording" && (
          <>
            <button type="button" onClick={() => recorder.stop()} disabled={recorder.state !== "recording"} className={PRIMARY}>
              {tl.stop}
            </button>
            <button type="button" onClick={interrupt} className={SECONDARY}>
              {tl.restart}
            </button>
          </>
        )}
        {state.at === "reply" && (
          <>
            <button type="button" onClick={() => finish("next")} className={PRIMARY}>
              {t.follow.next}
            </button>
            {state.playing ? (
              <button type="button" onClick={interrupt} className={SECONDARY}>
                {tl.interrupt}
              </button>
            ) : (
              reply && (
                <button type="button" onClick={() => send({ kind: "replay" })} className={SECONDARY}>
                  {tl.replay}
                </button>
              )
            )}
          </>
        )}
        {(state.at === "prompt" || state.at === "missed") && cue && (
          <button type="button" onClick={() => (("playing" in state && state.playing) ? interrupt() : send({ kind: "replay" }))} className={SECONDARY}>
            {"playing" in state && state.playing ? tl.interrupt : tl.replayCue}
          </button>
        )}
        {state.at !== "reply" && (
          <button type="button" onClick={() => finish("skip")} disabled={state.at === "checking"} className={QUIET}>
            {t.turn.skip}
          </button>
        )}
      </Actions>
    </div>
  );
}
