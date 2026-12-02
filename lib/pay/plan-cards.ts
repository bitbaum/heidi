import type { Caps } from "../config/caps.ts";

/**
 * What each card on /plans may promise, decided from the deployment.
 *
 * A benefit is a line the product keeps TODAY, so every number is read from
 * `lib/config/caps.ts` (never typed into a dictionary) and a benefit that
 * depends on a configured service (Heidi's own voice, the stronger model) is
 * left out where that service is not there. The dictionaries hold the words
 * for each id; this holds which ids, in which order, with which number.
 */
export type Benefit =
  | { id: "questions"; n: number }
  | { id: "noLimit" }
  | { id: "lessons" }
  | { id: "browserVoice" }
  | { id: "voice"; minutes: number }
  | { id: "model" }
  | { id: "freeToo" };

/** Free: the daily count (or its absence), the whole product, the browser's own voice. */
export function freeBenefits(caps: Caps): Benefit[] {
  return [caps.freeDaily > 0 ? { id: "questions", n: caps.freeDaily } : { id: "noLimit" }, { id: "lessons" }, { id: "browserVoice" }];
}

/**
 * The pass: its own daily count on the pass route (which can be lower than
 * the free one, and is said as it is), Heidi's voice only where one is set up
 * and the pass has seconds of it, the model only where one is configured.
 */
export function passBenefits(caps: Caps, on: { voice: boolean; model: boolean }): Benefit[] {
  const out: Benefit[] = [caps.passDaily > 0 ? { id: "questions", n: caps.passDaily } : { id: "noLimit" }];
  if (on.voice && caps.passVoiceSeconds > 0) out.push({ id: "voice", minutes: Math.max(1, Math.round(caps.passVoiceSeconds / 60)) });
  if (on.model) out.push({ id: "model" });
  out.push({ id: "freeToo" });
  return out;
}
