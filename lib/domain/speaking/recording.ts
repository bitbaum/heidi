/**
 * How a take is captured, how long it may run, and when it stops by itself.
 *
 * Pure, so the recorder hook holds the browser objects and nothing else: the
 * numbers and the decisions are here, where a test can read them without a
 * microphone.
 *
 * WHAT IS ASKED OF THE BROWSER. Noise suppression and echo cancellation are
 * built for calls: they gate the quiet between words, which is exactly what
 * the delivery measurement reads as a pause. Both are asked OFF.
 *
 * AUTOMATIC GAIN STAYS ON, and that is a measurement, not a preference
 * (2026-11-25, headless Chromium, a file as the microphone, 20 ms frames,
 * 90th-percentile level — the same arithmetic as the `too-quiet` floor at
 * -45 dBFS):
 *
 *   input                 gain off     gain on (suppression + echo off)
 *   synthetic speech       -12.6        -7.4
 *   the same, -20 dB       -32.7       -19.7
 *   the same, -30 dB       -42.6       -20.6
 *   the same, -40 dB       -52.8  ←     -21.2
 *
 * With gain off the capture is transparent, so a microphone that delivers
 * speech 40 dB down is `too-quiet` and the take is refused; with gain on the
 * same take is measured. Turning gain off is one edit here, and belongs with
 * a floor that scales with the take rather than a fixed one.
 */
export const CAPTURE_CONSTRAINTS = {
  autoGainControl: true,
  noiseSuppression: false,
  echoCancellation: false,
} as const;

export type CaptureKey = keyof typeof CAPTURE_CONSTRAINTS;

/** What `MediaStreamTrack.getSettings()` reports, as far as this file reads it. */
export type CaptureSettings = { readonly [K in CaptureKey]?: unknown };

/**
 * Two minutes. A take is one answer to one prompt; past this it is a
 * recording somebody forgot, with a lit microphone and a blob growing in
 * memory.
 */
export const MAX_TAKE_MS = 120_000;

/** The countdown is shown for the last stretch only: before that it is noise. */
export const COUNTDOWN_FROM_MS = 15_000;

/**
 * The limit of THIS take: the ladder may ask for less than the ceiling
 * (ninety seconds, a minute), never for more.
 */
export function takeLimitMs(limitSeconds?: number | null): number {
  if (typeof limitSeconds !== "number" || !Number.isFinite(limitSeconds) || limitSeconds <= 0) return MAX_TAKE_MS;
  return Math.min(MAX_TAKE_MS, Math.round(limitSeconds * 1000));
}

/** The stop decision: true once the take has reached its limit. */
export function shouldStop(elapsedMs: number, limitMs: number = MAX_TAKE_MS): boolean {
  return Number.isFinite(elapsedMs) && elapsedMs >= limitMs;
}

/** Whole seconds left, once the countdown is on; null before that. Never below zero. */
export function countdownSeconds(elapsedMs: number, limitMs: number = MAX_TAKE_MS): number | null {
  if (!Number.isFinite(elapsedMs)) return null;
  const left = limitMs - elapsedMs;
  if (left > COUNTDOWN_FROM_MS) return null;
  return Math.max(0, Math.ceil(left / 1000));
}
/**
 * Which of the constraints asked OFF the browser left ON.
 *
 * A constraint is a request. Some browsers apply their processing regardless
 * and say so in the track's settings; then the pauses were measured on a
 * processed signal and the screen says it. A setting the browser does not
 * report is not a finding — absent is "unknown", not "ignored" — and a
 * constraint this file asks ON is never one.
 */
export function ignoredConstraints(settings: CaptureSettings | null | undefined): CaptureKey[] {
  if (!settings) return [];
  return (Object.keys(CAPTURE_CONSTRAINTS) as CaptureKey[]).filter((key) => CAPTURE_CONSTRAINTS[key] === false && settings[key] === true);
}
