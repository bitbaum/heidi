"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import { crossedEnd, type Bounds } from "@/lib/channels/clip";

/**
 * The `<audio>` element as the same controls the YouTube hook offers, so the
 * lesson does not know which it is playing.
 *
 * The browser's own element: it buffers a remote MP3 from any point, seeks
 * by setting `currentTime`, and slows down without lowering the voice
 * (`preservesPitch` is the default in every current browser). That is the
 * whole of HEIDI.md's listening-lab player — play/pause, back five seconds,
 * 0.75× with pitch kept — for free.
 */
export function useAudioPlayer() {
  const element = useRef<HTMLAudioElement>(null);
  // READ FROM THE ELEMENT, not set from an event handler. The element is in
  // the server's HTML with its `src`, so its metadata can arrive before React
  // has attached a single listener — and a `ready` that waits for an event
  // that already fired leaves every control disabled for good (measured: a
  // local build, a small file, controls dead on every load).
  const subscribe = useCallback((changed: () => void) => {
    const a = element.current;
    if (!a) return () => undefined;
    a.addEventListener("loadedmetadata", changed);
    a.addEventListener("canplay", changed);
    a.addEventListener("emptied", changed);
    return () => {
      a.removeEventListener("loadedmetadata", changed);
      a.removeEventListener("canplay", changed);
      a.removeEventListener("emptied", changed);
    };
  }, []);
  const ready = useSyncExternalStore(subscribe, () => (element.current?.readyState ?? 0) >= 1, () => false);
  const [slow, setSlow] = useState(false);

  const bounds = useRef<Bounds | null>(null);
  const last = useRef(0);

  /** Hold playback to a clip (`lib/channels/clip.ts`), or to nothing. */
  const setBounds = useCallback((next: Bounds | null) => {
    bounds.current = next;
  }, []);

  /** The element's `onTimeUpdate`: stop once, on the way through the clip's end. */
  const onTimeUpdate = useCallback(() => {
    const a = element.current;
    if (!a) return;
    if (crossedEnd(last.current, a.currentTime, bounds.current)) a.pause();
    last.current = a.currentTime;
  }, []);

  /** The clip from its start; the whole piece when there is no clip. */
  const replay = useCallback(() => {
    const a = element.current;
    if (!a) return;
    a.currentTime = Math.max(0, bounds.current?.start ?? 0);
    last.current = a.currentTime;
    void a.play().catch(() => undefined);
  }, []);

  const seekTo = useCallback((seconds: number) => {
    const a = element.current;
    if (!a) return;
    a.currentTime = Math.max(0, seconds - 0.5);
    last.current = a.currentTime;
    void a.play().catch(() => undefined);
  }, []);

  const back = useCallback((seconds: number) => {
    const a = element.current;
    if (!a) return;
    a.currentTime = Math.max(0, a.currentTime - seconds);
    last.current = a.currentTime;
  }, []);

  const toggleSlow = useCallback(() => {
    const a = element.current;
    if (!a) return;
    const next = !slow;
    a.playbackRate = next ? 0.75 : 1;
    setSlow(next);
  }, [slow]);

  return [element, { ready, seekTo, back, slow, toggleSlow, onTimeUpdate, setBounds, replay }] as const;
}
