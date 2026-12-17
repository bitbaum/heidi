"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { readAloud } from "@/lib/voice/read-aloud";
import { claimText, NO_VOICE } from "@/lib/voice/variety";
import { audioFor } from "@/lib/voice/audio-files";
import { useDisplay } from "../course/use-display";
import { useCourse } from "../course/course-provider";
import { useSpeech, type Speech } from "./use-speech";
import { useVoiceSettings } from "./use-voice-settings";

export type ListenWords = Pick<Dictionary["voice"], "listen" | "stop" | "machine" | "claim">;

/**
 * The course's voice for one line: the text it reads, a pre-generated file of
 * it where one exists (`audioFor`), and whether it can be heard here — a file
 * always can, the device's voice only where the device has one.
 */
export type Listen = { text: string; file: string | null; speech: Speech; voiced: boolean };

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
  const reading = readAloud(line, display.voice);
  if (reading?.reads !== "target") return null;
  const file = audioFor(course, reading.text);
  if (!file && !speech.supported) return null;
  return { text: reading.text, file, speech, voiced: file !== null || speech.claim !== NO_VOICE };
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
 */
export function ListenButton({ listen, t, large = false, labelled = true }: { listen: Listen; t: ListenWords; large?: boolean; labelled?: boolean }) {
  const { speech, text, file } = listen;
  const player = useRef<HTMLAudioElement | null>(null);
  const [filePlaying, setFilePlaying] = useState(false);
  // Silence on the way out, as the device voice does.
  useEffect(() => () => player.current?.pause(), []);
  const speaking = filePlaying || speech.state === "speaking";
  const trouble = !file && (speech.state === "no-voice" || speech.state === "failed");
  // The claim is about the device's voice; a file says only that it is a machine voice.
  const claim = !file && (speaking || trouble) ? claimText(t.claim, speech.claim) : "";

  function play() {
    if (!file) return speech.speak(text);
    const audio = new Audio(file);
    player.current = audio;
    setFilePlaying(true);
    const end = () => setFilePlaying(false);
    audio.addEventListener("ended", end);
    // A file that will not play: the device's voice reads the line instead.
    audio.addEventListener("error", () => {
      end();
      speech.speak(text);
    });
    void audio.play().catch(end);
  }

  function stop() {
    player.current?.pause();
    setFilePlaying(false);
    speech.stop();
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
          {[labelled || speaking ? t.machine : "", claim].filter(Boolean).join(" ")}
        </p>
      )}
    </div>
  );
}

/** «Listen» on one line: the hook and the control, for a list of lines. */
export function ListenLine({ line, t, large = false, labelled = true }: { line: { target: string; bridge?: string }; t: ListenWords; large?: boolean; labelled?: boolean }) {
  const listen = useListen(line);
  return listen ? <ListenButton listen={listen} t={t} large={large} labelled={labelled} /> : null;
}
