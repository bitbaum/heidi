"use client";

import type { Dictionary } from "@/lib/i18n";
import { readAloud } from "@/lib/voice/read-aloud";
import { claimText, NO_VOICE } from "@/lib/voice/variety";
import { useDisplay } from "../course/use-display";
import { useSpeech, type Speech } from "./use-speech";
import { useVoiceSettings } from "./use-voice-settings";

export type ListenWords = Pick<Dictionary["voice"], "listen" | "stop" | "machine" | "claim">;

/** The course's voice for one line, on this device: the text it reads, and whether the device has a voice for it. */
export type Listen = { text: string; speech: Speech; voiced: boolean };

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
  const { settings } = useVoiceSettings();
  const speech = useSpeech(settings.rate);
  const reading = readAloud(line, display.voice);
  if (!speech.supported || reading?.reads !== "target") return null;
  return { text: reading.text, speech, voiced: speech.claim !== NO_VOICE };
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
  const { speech, text } = listen;
  const speaking = speech.state === "speaking";
  const trouble = speech.state === "no-voice" || speech.state === "failed";
  const claim = speaking || trouble ? claimText(t.claim, speech.claim) : "";
  return (
    <div className="mt-2 flex min-w-0 flex-col items-start gap-1" data-listen-line>
      <button
        type="button"
        onClick={() => (speaking ? speech.stop() : speech.speak(text))}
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
