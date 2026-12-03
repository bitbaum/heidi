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

/**
 * Heidi Max on top of Plus (the owner, 2026-12-03). `soon` marks a line
 * that is promised and NOT there yet: the card says «bald» beside it, never
 * that it is there.
 *
 *   questions / noLimit  Max's own daily number, from `caps.ts`
 *   more                 about three times Plus: questions, voice, dictation
 *   model                the best models: there only once the owner named one
 *                        (`HEIDI_MAX_MODELS`); until then «bald»
 *   weekly               the Rückblick every week (`REVIEW_EVERY_DAYS_BY_TIER`)
 *   recordings           recordings by native Zurich speakers: none exist yet,
 *                        so always «bald» until they do
 *   plusAll              everything Plus has
 */
export type MaxBenefit =
  | { id: "questions"; n: number; soon?: false }
  | { id: "noLimit" | "more" | "weekly" | "plusAll"; soon?: false }
  | { id: "model" | "recordings"; soon: boolean };

/**
 * Recordings by native Zurich speakers for Max: none are made yet. Turned
 * true by the change that ships the first ones, never before.
 */
export const NATIVE_RECORDINGS_EXIST = false;

export function maxBenefits(caps: Caps, on: { model: boolean; recordings: boolean }): MaxBenefit[] {
  const out: MaxBenefit[] = [];
  if (caps.maxDaily === 0 && caps.passDaily > 0) out.push({ id: "noLimit" });
  else if (caps.maxDaily > caps.passDaily && caps.passDaily > 0) out.push({ id: "questions", n: caps.maxDaily });
  if (caps.maxDaily > caps.passDaily || caps.maxVoiceSeconds > caps.passVoiceSeconds || caps.maxDictation > caps.passDictation) out.push({ id: "more" });
  out.push({ id: "model", soon: !on.model });
  out.push({ id: "weekly" });
  out.push({ id: "recordings", soon: !on.recordings });
  out.push({ id: "plusAll" });
  return out;
}
