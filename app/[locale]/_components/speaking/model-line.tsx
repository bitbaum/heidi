"use client";

import type { Dictionary } from "@/lib/i18n";
import { useDisplay } from "../course/use-display";
import type { SpokenVarietyId } from "@/lib/domain/speaking/varieties";
import type { SpeakingTask } from "@/lib/domain/speaking/tasks";
import { useSpeech } from "../voice/use-speech";
import { useVoiceSettings } from "../voice/use-voice-settings";
import { ListenLine } from "../voice/listen-line";
import { readAloud } from "@/lib/voice/read-aloud";

type T = Dictionary["speaking"];

/**
 * The task's own line, AFTER the attempt.
 *
 * What may be heard is `readAloud`'s, as on every screen that speaks. In the
 * bridge (Zurich German's Standard German), the meaning, which IS the line
 * practised there: a machine reading Standard German, and the button and the
 * line under it both say so. In the target, the line itself where the
 * course's voice speaks the course's language (Swiss French, Italian,
 * Standard German: `ListenLine`, labelled as a machine). Where it does not,
 * it can only be read: the pack says there is no synthesis fit to put in
 * front of a learner (`capabilities.tts`), so nothing is synthesised and the
 * screen says that Heidi has no voice for it yet — rather than playing a
 * Standard German voice over a dialect sentence, which would teach the wrong
 * sounds with complete confidence.
 */
export function ModelLine({ t, voiceT, task, varietyId }: { t: T; voiceT: Dictionary["voice"]; task: SpeakingTask; varietyId: SpokenVarietyId }) {
  const display = useDisplay();
  const voice = useVoiceSettings();
  const speech = useSpeech(voice.settings.rate);
  if (task.kind !== "say") return null;
  const bridge = varietyId === "bridge";
  const reading = readAloud({ target: task.model, bridge: task.meaning }, display.voice);
  const meaning = reading?.reads === "meaning" ? reading.text : null;
  return (
    <div className="mt-6 border-t border-border-subtle pt-5">
      <p className="mb-0 font-mono text-caption uppercase tracking-caps text-fg-muted">{t.modelTitle}</p>
      <p lang={bridge ? undefined : display.tag} className="mt-2 mb-0 max-w-measure text-lg leading-relaxed text-fg-primary wrap-anywhere">
        {bridge ? task.meaning : task.model}
      </p>
      {bridge ? (
        <>
          {speech.supported && meaning && (
            <button
              type="button"
              onClick={() => (speech.state === "speaking" ? speech.stop() : speech.speak(meaning))}
              className="mt-3 inline-flex min-h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary"
            >
              {speech.state === "speaking" ? `❚❚ ${t.playbackPause}` : `▶ ${t.modelListen}`}
            </button>
          )}
          <p className="mt-2 mb-0 max-w-measure text-sm leading-relaxed text-fg-muted">{t.modelMachine}</p>
        </>
      ) : (
        <>
          <ListenLine line={{ target: task.model }} t={voiceT} />
          {!display.capabilities.tts && <p className="mt-2 mb-0 max-w-measure text-sm leading-relaxed text-fg-muted">{t.modelNoVoice}</p>}
        </>
      )}
    </div>
  );
}
