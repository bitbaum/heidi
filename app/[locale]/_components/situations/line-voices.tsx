"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Voice } from "@/lib/domain/review/recordings";

/**
 * The recorded voices of one scene, for its list of lines.
 *
 * A PERSON, NEVER A DEVICE. §6 allows dialect audio from a recorded speaker
 * only, and §8 forbids presenting a synthesiser as the dialect. What plays
 * here is somebody who speaks the variety saying exactly this line, sent by
 * them and approved by a person here (`lib/domain/review/recordings.ts`).
 * A line nobody has said has no button: there is no fallback voice.
 *
 * The list is asked for after the page has loaded (`/api/review/voices`): a
 * scene's page is built ahead of time, and a recording approved today is not
 * in it.
 */
/** `null` while still asked for; then the list (empty on any failure). */
const Voices = createContext<readonly Voice[] | null>([]);

/** Long enough for the list; short enough that a guided run never waits on it (`hearingOf` "pending"). */
const ASK_MS = 4000;

export function LineVoices({ scene, children }: { scene: string; children: ReactNode }) {
  const [voices, setVoices] = useState<readonly Voice[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch(`/api/review/voices?scene=${encodeURIComponent(scene)}`, { signal: AbortSignal.timeout(ASK_MS) })
      .then((response) => (response.ok ? response.json() : { voices: [] }))
      .then((body: { voices?: Voice[] }) => {
        if (live) setVoices(Array.isArray(body.voices) ? body.voices : []);
      })
      .catch(() => {
        if (live) setVoices([]);
      });
    return () => {
      live = false;
    };
  }, [scene]);
  return <Voices.Provider value={voices}>{children}</Voices.Provider>;
}

/** The scene's approved voices, or null while they are still being asked for. */
export function useSceneVoices(): readonly Voice[] | null {
  return useContext(Voices);
}

/**
 * The play buttons of one line: one per person who has said it. Several
 * voices on a line is the point (§3: hearing more than one speaker is what
 * carries over to the next one), so they are not collapsed into one.
 */
export function PlayLine({ line, label, large = false }: { line: number; label: string; large?: boolean }) {
  const voices = (useContext(Voices) ?? []).filter((voice) => voice.line === line);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );

  if (voices.length === 0) return null;

  function play(id: string) {
    audio.current?.pause();
    const next = new Audio(`/api/review/recording/${id}`);
    audio.current = next;
    setPlaying(id);
    next.addEventListener("ended", () => setPlaying((now) => (now === id ? null : now)));
    next.addEventListener("error", () => setPlaying((now) => (now === id ? null : now)));
    void next.play().catch(() => setPlaying(null));
  }

  return (
    <div className="mt-2 flex flex-wrap gap-2" data-line-voices={line}>
      {voices.map((voice, index) => (
        <button
          key={voice.id}
          type="button"
          data-voice={voice.id}
          aria-pressed={playing === voice.id}
          onClick={() => play(voice.id)}
          className={`inline-flex items-center gap-2 rounded-control border border-border-strong font-medium text-fg-primary hover:bg-surface-raised ${large ? "min-h-12 px-4 text-base" : "min-h-11 px-3 text-sm"}`}
        >
          <span aria-hidden>{playing === voice.id ? "■" : "▶"}</span>
          {label}
          {voices.length > 1 ? ` ${index + 1}` : ""}
          {voice.origin ? <span className="font-normal text-fg-muted">· {voice.origin}</span> : null}
        </button>
      ))}
    </div>
  );
}
