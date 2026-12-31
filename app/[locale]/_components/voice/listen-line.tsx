"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { readAloud } from "@/lib/voice/read-aloud";
import { claimText, NO_VOICE } from "@/lib/voice/variety";
import { audioFor, audioIndexOf, loadAudioIndex } from "@/lib/voice/audio-files";
import { useDisplay } from "../course/use-display";
import { useCourse } from "../course/course-provider";
import { useSpeech, type Speech } from "./use-speech";
import { useVoiceSettings } from "./use-voice-settings";

export type ListenWords = Pick<Dictionary["voice"], "listen" | "stop" | "machine" | "fileVoice" | "claim">;

/**
 * The course's pre-generated audio (`lib/voice/audio-files.ts`): its index,
 * asked for once per page load and course, and a re-render when it arrives,
 * so a control drawn before it reads its line from the file from then on.
 * Until then, and in a course with no files, the device's voice reads.
 */
export function useAudioIndex(course: string) {
  const [, arrived] = useState(0);
  useEffect(() => {
    if (audioIndexOf(course) !== undefined) return;
    let live = true;
    void loadAudioIndex(course).then(() => live && arrived((n) => n + 1));
    return () => {
      live = false;
    };
  }, [course]);
  return audioIndexOf(course) ?? null;
}

/**
 * Play one pre-generated file at the learner's reading speed. `onEnd` is told
 * once whether it played to the end (true) or could not play (false), so the
 * caller can let the device's voice read the line instead.
 */
export function playFile(url: string, rate: number, onEnd: (played: boolean) => void): HTMLAudioElement {
  const audio = new Audio(url);
  audio.playbackRate = rate;
  let told = false;
  const tell = (played: boolean) => () => {
    if (told) return;
    told = true;
    onEnd(played);
  };
  audio.addEventListener("ended", tell(true));
  audio.addEventListener("error", tell(false));
  void audio.play().catch(tell(false));
  return audio;
}

/**
 * The course's voice for one line: the text it reads, a pre-generated file of
 * it where one exists (`audioFor`), and whether it can be heard here — a file
 * always can, the device's voice only where the device has one.
 */
export type Listen = {
  text: string;
  file: string | null;
  /** The open voice the file was rendered with, said beside the control. */
  fileVoice: string | null;
  /** The learner's reading speed, which a file is played at too. */
  rate: number;
  speech: Speech;
  voiced: boolean;
};

/**
 * HEAR THE LINE, where the course has an honest voice for it.
 *
 * Only the LINE ITSELF (`readAloud` reads the target): where the course's
 * voice speaks its language (Swiss French, Italian, Standard German). Never
 * its meaning under the same word «Listen» — in Zurich German that would be
 * Standard German read over a dialect line — and never an English gloss.
 * Null where the voice reads nothing or the browser cannot speak, so no
 * control is drawn dead.
 *
 * `voiced`: the device has a voice for the language now. A run hides the line
 * until it is heard only then (`situations/hearing.ts`); without one the
 * control still says why it is silent when pressed.
 */
export function useListen(line: { target: string; bridge?: string }): Listen | null {
  const display = useDisplay();
  const course = useCourse().id;
  const { settings } = useVoiceSettings();
  const speech = useSpeech(settings.rate);
  const index = useAudioIndex(course);
  const reading = readAloud(line, display.voice);
  if (reading?.reads !== "target") return null;
  const file = audioFor(course, reading.text);
  if (!file && !speech.supported) return null;
  return { text: reading.text, file, fileVoice: file ? (index?.name ?? null) : null, rate: settings.rate, speech, voiced: file !== null || speech.claim !== NO_VOICE };
}

/**
 * The control: «▶ Listen», and under it that this is a machine voice and not
 * a person. While it speaks, or when it could not, the sentence about the
 * voice the device actually has (`voice.claim`), as every speaking control
 * here says it (`chat/speak-button.tsx`).
 *
 * `labelled`: in a list of lines, the first control says «machine voice» and
 * the others do not repeat it twenty times down a phone screen; each still
 * says what it is speaking with while it speaks.
 *
 * `compact`: a square beside a line of a conversation. Its name says what
 * speaks, for a screen reader and on hover.
 */
export function ListenButton({ listen, t, large = false, labelled = true, compact = false }: { listen: Listen; t: ListenWords; large?: boolean; labelled?: boolean; compact?: boolean }) {
  const { speech, text, file, fileVoice, rate } = listen;
  const player = useRef<HTMLAudioElement | null>(null);
  const [filePlaying, setFilePlaying] = useState(false);
  // Silence on the way out, as the device voice does.
  useEffect(() => () => player.current?.pause(), []);
  const speaking = filePlaying || speech.state === "speaking";
  const trouble = !file && (speech.state === "no-voice" || speech.state === "failed");
  // The claim is about the device's voice; a file says which synthetic voice it is.
  const claim = !file && (speaking || trouble) ? claimText(t.claim, speech.claim) : "";
  const machine = fileVoice ? t.fileVoice.replace("{name}", fileVoice) : t.machine;

  function play() {
    if (!file) return speech.speak(text);
    setFilePlaying(true);
    player.current = playFile(file, rate, (played) => {
      setFilePlaying(false);
      // A file that will not play: the device's voice reads the line instead.
      if (!played) speech.speak(text);
    });
  }

  function stop() {
    player.current?.pause();
    setFilePlaying(false);
    speech.stop();
  }
  if (compact) {
    return (
      <button
        type="button"
        onClick={() => (speaking ? stop() : play())}
        aria-pressed={speaking}
        aria-label={`${speaking ? t.stop : t.listen}. ${[machine, claim].filter(Boolean).join(" ")}`}
        title={machine}
        data-listen-play
        className="grid size-11 shrink-0 place-items-center rounded-control border border-border-strong text-base text-fg-primary hover:bg-surface-raised"
      >
        <span aria-hidden>{speaking ? "■" : "▶"}</span>
      </button>
    );
  }
  return (
    <div className="mt-2 flex min-w-0 flex-col items-start gap-1" data-listen-line>
      <button
        type="button"
        onClick={() => (speaking ? stop() : play())}
        aria-pressed={speaking}
        data-listen-play
        className={`inline-flex items-center gap-2 rounded-control border border-border-strong font-medium text-fg-primary hover:bg-surface-raised ${large ? "min-h-12 px-4 text-base" : "min-h-11 px-3 text-sm"}`}
      >
        <span aria-hidden>{speaking ? "■" : "▶"}</span>
        {speaking ? t.stop : t.listen}
      </button>
      {(labelled || claim) && (
        <p role={trouble ? "status" : undefined} className="mb-0 max-w-measure text-caption leading-snug text-fg-muted" data-listen-voice>
          {[labelled || speaking ? machine : "", claim].filter(Boolean).join(" ")}
        </p>
      )}
    </div>
  );
}

/** «Listen» on one line: the hook and the control, for a list of lines. */
export function ListenLine({ line, t, large = false, labelled = true, compact = false }: { line: { target: string; bridge?: string }; t: ListenWords; large?: boolean; labelled?: boolean; compact?: boolean }) {
  const listen = useListen(line);
  return listen ? <ListenButton listen={listen} t={t} large={large} labelled={labelled} compact={compact} /> : null;
}
