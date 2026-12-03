/**
 * The beat after a right answer, before the next question comes by itself.
 *
 * THE OWNER, 2026-12-03: "You know how when it changes when you answer and it
 * changes the question to the next? It's nice, I like it. But there's a lot of
 * content there. What if I want to read it? Can I stop the change?"
 *
 * So the beat is as long as what there is to read, and anybody who wants
 * longer stops it (a touch, a scroll or focus inside the answer, or the small
 * «hold» control), or turns it off for good (`moveOnStore`). A wrong answer or
 * a skip never moves on by itself: the explanation is the point of being
 * wrong (`chrome.tsx`).
 *
 * THE FORMULA: 1.3 s, plus 45 ms for every character shown, at most 6 s.
 *
 *   1.3 s   the beat the sitting had before, which the owner liked: enough to
 *           see the tick and the line, too short to wait for.
 *   45 ms   about 22 characters a second — a fluent reader's pace for a
 *           second look at text that was just read in the question; a German
 *           reader skims the reason, they do not study it.
 *   6 s     past this a timer is no longer "moving on", it is waiting; whoever
 *           is reading something that long holds it with a touch.
 *
 * So a verdict alone (≈10 characters) moves on in 1.75 s, a verdict with a
 * one-line reason (≈60) in about 4 s, and anything with a paragraph in 6 s.
 */
export const MOVE_ON_BASE_MS = 1300;
export const MOVE_ON_PER_CHAR_MS = 45;
export const MOVE_ON_MAX_MS = 6000;

/** How long a right answer stays before the next question, for `chars` characters on screen. */
export function moveOnMs(chars: number): number {
  const n = Number.isFinite(chars) && chars > 0 ? Math.round(chars) : 0;
  return Math.min(MOVE_ON_MAX_MS, MOVE_ON_BASE_MS + MOVE_ON_PER_CHAR_MS * n);
}

/** Whether a right answer moves on by itself. On unless the learner turned it off. */
export type MoveOn = "on" | "off";

export const DEFAULT_MOVE_ON: MoveOn = "on";

/** A stored setting, from the JSON text a browser store hands its decoder. */
export function decodeMoveOn(raw: string): MoveOn | null {
  try {
    const value: unknown = JSON.parse(raw);
    return value === "on" || value === "off" ? value : null;
  } catch {
    return null;
  }
}
