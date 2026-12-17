import { caps, capsFor, type Caps } from "../config/caps.ts";
import { REVIEW_EVERY_DAYS_BY_TIER } from "../domain/coach/review.ts";

/**
 * What each card on /plans may promise, decided from the deployment.
 *
 * A benefit is a line the product keeps TODAY, so every number is read from
 * `lib/config/caps.ts` (never typed into a dictionary) and a benefit that
 * depends on a configured service (the stronger model) is left out, or
 * marked «bald», where that service is not there. The dictionaries hold the
 * words for each id; this holds which ids, in which order, with which number.
 */
export type Benefit = { id: "questions"; n: number } | { id: "noLimit" } | { id: "lessons" } | { id: "browserVoice" };

/** Free: the daily count (or its absence), the whole product, the browser's own voice (and no server voice: the line says so). */
export function freeBenefits(caps: Caps): Benefit[] {
  return [caps.freeDaily > 0 ? { id: "questions", n: caps.freeDaily } : { id: "noLimit" }, { id: "lessons" }, { id: "browserVoice" }];
}

/**
 * A PAID CARD, PLUS OR MAX, IN ONE SHAPE (fleet AGENTS.md, "One shape per
 * kind"): its own allowances first, each computed from the tier's effective
 * caps (`capsFor`, which never gives a paid tier less than the one below),
 * then what only this tier has, then «everything in» the tier below.
 *
 *   questions / noLimit   questions a day
 *   voice                 Heidi's own voice, minutes per 30-day block
 *   dictation             dictation clips per 30-day block
 *   review                Heidi's look back, every N days (`REVIEW_EVERY_DAYS_BY_TIER`),
 *                         only where more often than the tier below
 *   model                 the stronger model: Plus lists it only when it is
 *                         there; Max shows it «bald» until `HEIDI_MAX_MODELS`
 *   recordings            Max: recordings by native Zurich speakers; none
 *                         exist yet, so «bald» until they do
 *   below                 «Alles aus Gratis» (Plus) / «Alles aus Plus» (Max)
 *
 * A CARD LISTS WHAT THE TIER BELOW DOES NOT HAVE (content audit,
 * 2026-12-17: Plus listed «Heidi's review every 30 days», which Free has too,
 * and «300 dictations every 30 days», which is Free's ten a day over the same
 * 30). So the review is a line only where it comes more often than the tier
 * below's, and dictation says what the block buys: no daily count, beside
 * Free's daily one.
 *
 * `soon` marks a line that is promised and NOT there yet: the card says
 * «bald» beside it, never that it is there. A number that is 0 (no voice, no
 * dictation) is not a line.
 */
export type PaidBenefit =
  | { id: "questions"; n: number }
  | { id: "noLimit" }
  /** `soon` while the paid server voice is switched off (`serverVoiceConfigured`): promised, not there. */
  | { id: "voice"; minutes: number; soon: boolean }
  /** Per 30-day block, used whenever one likes; `freeDaily` is Free's count a day, said beside it. */
  | { id: "dictation"; n: number; freeDaily: number }
  | { id: "review"; days: number }
  | { id: "model"; soon: boolean }
  | { id: "recordings"; soon: boolean }
  | { id: "below" };

/**
 * Recordings by native Zurich speakers for Max: none are made yet. Turned
 * true by the change that ships the first ones, never before.
 */
export const NATIVE_RECORDINGS_EXIST = false;

type Env = Record<string, string | undefined>;

export function paidBenefits(tier: "plus" | "max", env: Env, on: { model: boolean; recordings?: boolean; voice?: boolean }): PaidBenefit[] {
  const c = capsFor(tier, env);
  const out: PaidBenefit[] = [c.daily > 0 ? { id: "questions", n: c.daily } : { id: "noLimit" }];
  const minutes = Math.floor(c.voiceSeconds / 60);
  if (minutes > 0) out.push({ id: "voice", minutes, soon: !on.voice });
  if (c.dictationBlock) out.push({ id: "dictation", n: c.dictationBlock, freeDaily: caps(env).freeDictationDaily });
  const below = tier === "max" ? "plus" : "free";
  if (REVIEW_EVERY_DAYS_BY_TIER[tier] < REVIEW_EVERY_DAYS_BY_TIER[below]) out.push({ id: "review", days: REVIEW_EVERY_DAYS_BY_TIER[tier] });
  if (tier === "max") {
    out.push({ id: "model", soon: !on.model });
    out.push({ id: "recordings", soon: !on.recordings });
  } else if (on.model) out.push({ id: "model", soon: false });
  out.push({ id: "below" });
  return out;
}
