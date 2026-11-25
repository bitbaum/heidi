"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { measureDelivery, type Delivery } from "@bitbaum/speechkit";
import { CAPTURE_CONSTRAINTS, MAX_TAKE_MS, ignoredConstraints, shouldStop, takeLimitMs } from "@/lib/domain/speaking/recording";

/**
 * Record a take, measure it on the device, and hand the audio back ONLY if the
 * caller asked for it before recording started.
 *
 * THE DEFAULT IS STILL THAT THE AUDIO NEVER LEAVES THIS DEVICE. The blob is
 * decoded with the Web Audio API in the page that recorded it and `measure()`
 * reduces it to a handful of numbers. That is what `retainAudio: false` — the
 * default, and the whole dialect half of the speaking screen — does, and the
 * privacy line under it stays a description rather than a promise.
 *
 * THE LEARNER'S OWN PLAYBACK is `playbackUrl`: an object URL of the take, in
 * this page's memory, for an `<audio>` element and nothing else. It is never
 * stored and never sent — this file has no network call — and it is revoked
 * when the next take starts, on reset and when the screen goes away.
 *
 * HOW it is captured, how long it may run and when it stops by itself are
 * `lib/domain/speaking/recording.ts`; this file holds the browser objects.
 *
 * `retainAudio: true` EXISTS BECAUSE OF THE BRIDGE, and it is a real change
 * rather than a flag. Standard German recognition returns Standard German, so
 * `evidence.ts` says a transcript of it is the learner's own words and
 * `varieties.ts` offers it as a second thing to practise — which needs the
 * recording sent to a recogniser. Three things keep that honest:
 *
 *  1. It is a PARAMETER of the hook, fixed for the take before the microphone
 *     opens. There is no path from "recorded without it" to "uploaded anyway".
 *  2. The screen says which mode it is in, in the learner's language, next to
 *     the button — not in a policy page.
 *  3. The blob is still dropped the moment the caller is done with it, and
 *     `release()` still stops every track.
 *
 * A single flag inside this file with a default of "upload" would have been
 * one line shorter and would have made the sentence on the dialect screen
 * false. It is not a sentence this product may get wrong.
 *
 * Separate from `use-dictation`, which does a different job: dictation turns
 * whatever somebody says into text for a field. This measures the SIGNAL —
 * always, on the device, before anything else — and the measurement has no
 * server half in either mode, because there is nothing a server could add to
 * arithmetic over samples except a copy of somebody's voice.
 *
 * A live level is exposed while recording, for the one honest reason a
 * waveform exists: somebody speaking into a dead microphone needs to find out
 * now rather than after thirty seconds.
 */

export type RecorderState = "idle" | "asking" | "recording" | "measuring" | "done" | "error";

export type RecorderError = "denied" | "unsupported" | "failed";

export function recordingSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof (window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) !==
      "undefined"
  );
}

export function useRecorder({ retainAudio = false }: { retainAudio?: boolean } = {}) {
  const [state, setState] = useState<RecorderState>("idle");
  const [error, setError] = useState<RecorderError | null>(null);
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  /**
   * The recording itself, present only under `retainAudio`.
   *
   * Held in state rather than a ref because the caller RENDERS off it — a
   * bridge take shows "transcribing" the moment there is something to
   * transcribe — and a ref would not re-render to say so.
   */
  const [audio, setAudio] = useState<Blob | null>(null);
  /** The take, for the learner to hear again on this device. Never uploaded. */
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  /** True when the browser kept processing it was asked to switch off. */
  const [processed, setProcessed] = useState(false);
  /** This take's limit: the ceiling, or less on a ladder step. */
  const [limitMs, setLimitMs] = useState(MAX_TAKE_MS);
  const [level, setLevel] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  /**
   * The take's id, minted when recording STARTS rather than when the
   * measurement lands: the caller can then tell "not kept yet" from its own
   * stored list instead of setting state from an effect.
   */
  const [takeId, setTakeId] = useState<string | null>(null);

  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const stream = useRef<MediaStream | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const frame = useRef<number | null>(null);
  const startedAt = useRef(0);
  const limit = useRef<ReturnType<typeof setTimeout> | null>(null);
  const url = useRef<string | null>(null);

  /** Give the take's memory back: on a new take, on reset, on unmount. */
  const revoke = useCallback(() => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = null;
  }, []);

  /**
   * Everything the browser gave us, given back. A live MediaStream is a lit
   * microphone indicator on the device; leaving one on after the take costs a
   * product all of its credibility at once.
   */
  const release = useCallback(() => {
    if (frame.current !== null) {
      cancelAnimationFrame(frame.current);
      frame.current = null;
    }
    if (limit.current !== null) {
      clearTimeout(limit.current);
      limit.current = null;
    }
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    void audioContext.current?.close().catch(() => {});
    audioContext.current = null;
    setLevel(0);
  }, []);

  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      release();
      revoke();
    };
  }, [release, revoke]);

  /**
   * Whether THIS take was started in a mode that keeps the audio: read when
   * the take stops, so flipping the mode switch mid-recording changes nothing
   * about the take already running. A ref makes that deliberate.
   */
  const retain = useRef(retainAudio);

  /**
   * Decode the blob, reduce it to numbers, and hand the blob to the caller
   * only if the take was started in a mode that asked for it. Declared before
   * `start`, its only caller, which closes over it in `rec.onstop`.
   */
  const analyse = useCallback(async (blob: Blob, keep: boolean) => {
    setState("measuring");
    try {
      const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      const context = new Ctor!();
      const decoded = await context.decodeAudioData(await blob.arrayBuffer());
      // Channel 0 is enough: a microphone take is mono in substance whatever
      // the container says, and averaging channels would only blur it.
      const result = measureDelivery(decoded.getChannelData(0), decoded.sampleRate);
      void context.close().catch(() => {});
      // The screen went away while the take was being decoded: keep nothing.
      if (!alive.current) return;
      setDelivery(result);
      // For the learner's own ears, on this device: see `playbackUrl`.
      url.current = URL.createObjectURL(blob);
      setPlaybackUrl(url.current);
      // Handed over only when the take was started in a mode that asked for
      // it: the default, and the dialect half's whole position, is not.
      if (keep) setAudio(blob);
      setState("done");
    } catch {
      setError("failed");
      setState("error");
    }
  }, []);

  const start = useCallback(async (limitSeconds?: number | null) => {
    const capMs = takeLimitMs(limitSeconds);
    setLimitMs(capMs);
    if (!recordingSupported()) {
      setError("unsupported");
      setState("error");
      return;
    }

    setError(null);
    setDelivery(null);
    setAudio(null);
    revoke();
    setPlaybackUrl(null);
    setProcessed(false);
    retain.current = retainAudio;
    // A new id per attempt. See the note on `takeId`.
    setTakeId(`${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
    setState("asking");

    let media: MediaStream;
    try {
      media = await navigator.mediaDevices.getUserMedia({ audio: { ...CAPTURE_CONSTRAINTS } });
    } catch {
      // Denied, dismissed, or no device — indistinguishable from here and all
      // fixed the same way, so they get the same sentence.
      setError("denied");
      setState("error");
      return;
    }

    stream.current = media;
    chunks.current = [];
    // A constraint is a request. What the browser actually did is in the
    // track's settings, and the screen says so when it did otherwise.
    setProcessed(ignoredConstraints(media.getAudioTracks()[0]?.getSettings?.()).length > 0);

    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(media);
    } catch {
      release();
      setError("unsupported");
      setState("error");
      return;
    }
    recorder.current = rec;

    rec.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.current.push(event.data);
    };

    rec.onstop = () => {
      const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
      chunks.current = [];
      release();
      void analyse(blob, retain.current);
    };

    // A level meter, so a dead microphone is visible in the first second
    // rather than after the take.
    try {
      const Ctor = window.AudioContext ?? (window as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      const context = new Ctor!();
      audioContext.current = context;
      const source = context.createMediaStreamSource(media);
      const analyser = context.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);

      const tick = () => {
        analyser.getFloatTimeDomainData(buffer);
        let sum = 0;
        for (let i = 0; i < buffer.length; i++) sum += buffer[i] * buffer[i];
        const rms = Math.sqrt(sum / buffer.length);
        // Compressed for display: a linear meter spends its whole range on
        // the loudest tenth and looks dead for ordinary speech.
        setLevel(Math.min(1, Math.sqrt(rms) * 3));
        const elapsed = Date.now() - startedAt.current;
        setElapsedMs(elapsed);
        if (shouldStop(elapsed, capMs) && rec.state === "recording") rec.stop();
        frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    } catch {
      // No meter. The recording itself is unaffected.
    }

    startedAt.current = Date.now();
    setElapsedMs(0);
    rec.start();
    // On a timer as well as in the meter's tick: animation frames stop in a
    // background tab, which is exactly where a forgotten take lives.
    limit.current = setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, capMs);
    setState("recording");
  }, [release, revoke, analyse, retainAudio]);

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  /** Drop the recording as soon as the caller is done with it. */
  const dropAudio = useCallback(() => setAudio(null), []);

  const reset = useCallback(() => {
    release();
    revoke();
    setPlaybackUrl(null);
    setProcessed(false);
    setDelivery(null);
    setAudio(null);
    setError(null);
    setElapsedMs(0);
    setTakeId(null);
    setState("idle");
  }, [release, revoke]);

  return { state, error, delivery, audio, playbackUrl, processed, limitMs, takeId, level, elapsedMs, start, stop, reset, dropAudio };
}
