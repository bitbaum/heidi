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
  | { id: "ownAllowance" }
  | { id: "dictation" }
  | { id: "model" }
  | { id: "freeToo" };

/** Free: the daily count (or its absence), the whole product, the browser's own voice. */
export function freeBenefits(caps: Caps): Benefit[] {
  return [caps.freeDaily > 0 ? { id: "questions", n: caps.freeDaily } : { id: "noLimit" }, { id: "lessons" }, { id: "browserVoice" }];
}

/**
 * The pass never shows a number lower than Free's, or equal to it.
 *
 * Both are read from `caps.ts` and compared in the same unit. A pass number
 * is printed only where it beats the free one (a bigger daily count, or no
 * count where Free has one); otherwise the card says what is true in words:
 * the pass has its own daily allowance, apart from the pool every free
 * learner shares. Server voice is not promised on the card at all.
 */
export function passBenefits(caps: Caps, on: { model: boolean }): Benefit[] {
  const out: Benefit[] = [];
  if (caps.passDaily === 0 && caps.freeDaily > 0) out.push({ id: "noLimit" });
  else if (caps.passDaily > caps.freeDaily && caps.freeDaily > 0) out.push({ id: "questions", n: caps.passDaily });
  else out.push({ id: "ownAllowance" });
  // Dictation: the pass's clips per 30 days against Free's per day over the same 30.
  if (caps.passDictation > caps.freeDictationDaily * 30) out.push({ id: "dictation" });
  if (on.model) out.push({ id: "model" });
  out.push({ id: "freeToo" });
  return out;
}
