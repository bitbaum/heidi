"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { heardBy, type HeardBy } from "@/lib/domain/play/listening";
import { optionLabels, type PlayItem } from "@/lib/domain/play/questions";
import type { HeardCue } from "@/lib/domain/play/service";
import type { Voice } from "@/lib/domain/review/recordings";
import type { CourseId } from "@/lib/course/registry";
import { useDisplay } from "../course/use-display";
import { useCourse } from "../course/course-provider";
import { optionClass, ASK_TEXT } from "../exercises/chrome";
import { QUIET, SECONDARY } from "../exercises/actions";
import { useExerciseWords } from "../exercises/words";
import { useSpeech } from "../voice/use-speech";
import { playFile, useAudioIndex } from "../voice/listen-line";
import { audioFor } from "@/lib/voice/audio-files";
import { useVoiceSettings } from "../voice/use-voice-settings";
import { useMeaning } from "../shared/use-meaning";
import { readAloud } from "@/lib/voice/read-aloud";

/**
 * Each scene's approved voices, asked once per page. In the course the
 * component is shown in (`useCourse`), which for a challenge is the course it
 * was made in, not necessarily the reader's.
 */
const asked = new Map<string, Promise<Voice[]>>();
export function voicesOfScene(scene: string, course: CourseId): Promise<Voice[]> {
  const key = `${course}:${scene}`;
  let found = asked.get(key);
  if (!found) {
    found = fetch(`/api/review/voices?scene=${encodeURIComponent(scene)}&course=${encodeURIComponent(course)}`, { signal: AbortSignal.timeout(4000) })
      .then((response) => (response.ok ? response.json() : { voices: [] }))
      .then((body: { voices?: Voice[] }) => (Array.isArray(body.voices) ? body.voices : []))
      .catch(() => []);
    asked.set(key, found);
  }
  return found;
}

/**
 * One question of a listening challenge (G02, `lib/domain/play/listening.ts`):
 * the line is HEARD first — a person's approved recording, or for a reply
 * question the machine voice reading the heard line's Standard German meaning,
 * labelled as such — and its text waits until the answer, or a tap for
 * whoever wants it. A line nobody has said is read, and the screen says so.
 *
 * The options are laid out by the server, as in every challenge, and the tap
 * reports the index; the server marks it.
 */
export function HeardQuestion({
  item,
  cue,
  onChoose,
  t,
  voiceT,
}: {
  item: PlayItem;
  cue: HeardCue;
  onChoose: (index: number) => void;
  t: Dictionary["learning"]["listen"];
  /** Who is speaking: the run's own labels (person, machine, nobody yet). */
  voiceT: Pick<Dictionary["situationRun"]["turnLoop"], "voicePerson" | "voiceMachine" | "voiceNone">;
}) {
  const words = useExerciseWords();
  const { text: own } = useMeaning();
  const display = useDisplay();
  const course = useCourse().id;
  useAudioIndex(course);
  const voice = useVoiceSettings();
  const speech = useSpeech(voice.settings.rate);
  const [voices, setVoices] = useState<Voice[] | null>(null);
  const [shown, setShown] = useState(false);
  const player = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let live = true;
    void voicesOfScene(cue.scene, course).then((all) => {
      if (live) setVoices(all.filter((v) => v.line === cue.line));
    });
    return () => {
      live = false;
      player.current?.pause();
    };
  }, [cue.scene, cue.line, course]);

  const said = "said" in item && typeof item.said === "string" ? item.said : "";
  // The line where the course's voice speaks it, a reply question's meaning where it speaks only that (`readAloud`).
  const read = readAloud({ target: said, bridge: cue.bridge }, display.voice);
  // Its pre-generated file where there is one (`audio-files.ts`): then the device needs no voice of its own.
  const file = read ? audioFor(course, read.text) : null;
  const reading = read && (file || speech.supported) ? read : null;
  const mode: HeardBy | null = voices === null ? null : heardBy(item, voices.length > 0, reading?.reads ?? null);
  const textVisible = mode === "text" || shown;

  function play() {
    player.current?.pause();
    speech.stop();
    if (mode === "person" && voices?.[0]) {
      const audio = new Audio(`/api/review/recording/${voices[0].id}`);
      player.current = audio;
      void audio.play().catch(() => setShown(true));
    } else if (mode === "machine" && reading) {
      if (file) player.current = playFile(file, voice.settings.rate, (played) => !played && speech.speak(reading.text));
      else speech.speak(reading.text);
    }
  }

  function choose(index: number) {
    player.current?.pause();
    speech.stop();
    onChoose(index);
  }

  const labels = optionLabels(item, { yes: words.t.verifyYes, no: words.t.verifyNo }, own);
  const optionsIn = "optionsIn" in item ? item.optionsIn : "target";
  const lang = optionsIn === "target" ? display.tag : optionsIn === "bridge" ? display.bridgeTag : undefined;
  const ask = item.kind === "reply" ? t.askReply : t.askMeaning;

  return (
    <div data-question data-heard={mode ?? "pending"} className="flex min-w-0 flex-col gap-4">
      <p className={ASK_TEXT}>{mode === "text" ? words.t.ask[item.kind as keyof typeof words.t.ask] : ask}</p>

      {mode !== null && mode !== "text" && (
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button type="button" onClick={play} className={SECONDARY} data-heard-play>
            {t.play}
          </button>
          {!shown && (
            <button type="button" onClick={() => setShown(true)} className={QUIET} data-heard-show>
              {t.showText}
            </button>
          )}
        </div>
      )}
      {mode !== null && (
        <p className="mb-0 text-caption text-fg-muted" data-heard-by={mode}>
          {mode === "person" ? voiceT.voicePerson : mode === "machine" ? voiceT.voiceMachine : voiceT.voiceNone}
        </p>
      )}

      {said && textVisible && (
        <p lang={display.tag} className="mb-0 wrap-anywhere font-heading text-2xl font-semibold leading-snug tracking-display text-dialect" data-heard-text>
          «{said}»
        </p>
      )}

      {mode !== null && (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {labels.map((label, index) => (
            <li key={`${index}:${label}`} className="min-w-0">
              <button type="button" lang={lang} onClick={() => choose(index)} className={`${optionClass(index, null, -1, optionsIn === "target")} w-full`}>
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
