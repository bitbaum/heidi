import { capsFor } from "../config/caps.ts";
import { REVIEW_EVERY_DAYS_BY_TIER } from "../domain/coach/review.ts";
import type { Tier } from "./tier.ts";

/**
 * FREE, PLUS AND MAX SIDE BY SIDE: the rows of the comparison table on /plans.
 *
 * G, 2026-12-06: "the plan should make sense. And the features should make
 * sense, and we need to really have the features available." So a row is
 * here only with the place in the code that makes it true, and every number
 * is read from that place (`lib/config/caps.ts`, the Stammtisch rulebook,
 * `REVIEW_EVERY_DAYS_BY_TIER`), never typed into a dictionary. What a plan
 * is meant to have and does not have yet is `soon`: the table says «soon»,
 * never that it is included.
 *
 * WHERE EACH ROW IS TRUE:
 *   course      nothing in practice, the situations or the levels reads a
 *               plan (`lib/domain/practice/**` never imports `lib/pay`)
 *   reading     `/reading` and the retold news (`lib/domain/reading/ingest.ts`)
 *               read no plan
 *   speaking    `/speaking`; its judgements count against `questions`
 *   stammtisch  `lib/domain/stammtisch/unlock.ts` `messagesFor`: a daily
 *               allowance, times `rules.unlock.paidFactor` with a paid tier
 *   questions   `capsFor(tier).daily` (`lib/domain/limits.ts` `chatDaily*`)
 *   dictation   free: `caps().freeDictationDaily` a day; paid:
 *               `capsFor(tier).dictationBlock` per 30 days
 *   voice       free: the browser's own; paid: `capsFor(tier).voiceSeconds`
 *               of Heidi's voice per 30 days
 *   review      `REVIEW_EVERY_DAYS_BY_TIER` (`app/api/coach/route.ts`)
 *   model       the paid route (`lib/domain/model/pass-model.ts`); «soon»
 *               until it is configured on this deployment
 *   ownKey      a key of one's own, in the browser (`/settings#model`): open
 *               to everyone, with or without a plan
 *   strong      Max's stronger model: «soon» until `HEIDI_MAX_MODELS`
 *   recordings  recordings by native speakers: none exist yet
 *               (`NATIVE_RECORDINGS_EXIST`)
 *
 * Pure: the page hands in what only the deployment knows.
 */
export type Cell =
  | { kind: "yes" }
  | { kind: "no" }
  | { kind: "soon" }
  /** A count in some unit the page has words for. */
  | { kind: "perDay"; n: number }
  | { kind: "perBlock"; n: number }
  | { kind: "minutes"; n: number }
  | { kind: "everyDays"; days: number }
  | { kind: "browserVoice" }
  | { kind: "dailyAllowance" }
  | { kind: "times"; factor: number }
  /** No count is kept (a cap set to 0): said in words, never as a number. */
  | { kind: "uncounted" };

export const COMPARE_ROWS = [
  "course",
  "reading",
  "speaking",
  "stammtisch",
  "questions",
  "dictation",
  "voice",
  "review",
  "model",
  "ownKey",
  "strong",
  "recordings",
] as const;
export type CompareRowId = (typeof COMPARE_ROWS)[number];

export type CompareRow = { id: CompareRowId; cells: Record<Tier, Cell> };

type Env = Record<string, string | undefined>;

export type Deployment = {
  /** The everyday paid model is configured (`passModelConfigured`). */
  plusModel: boolean;
  /** Max's stronger model is configured (`maxModelConfigured`). */
  maxModel: boolean;
  /** Recordings by native speakers exist (`NATIVE_RECORDINGS_EXIST`). */
  recordings: boolean;
  /** The paid server voice is switched on (`serverVoiceConfigured`); off, its minutes are «soon». */
  serverVoice: boolean;
  /** The free dictation count a day (`caps().freeDictationDaily`). */
  freeDictationDaily: number;
  /** How many times the free Stammtisch allowance a paid tier gets (`rules.unlock.paidFactor`). */
  stammtischFactor: number;
};

const YES: Cell = { kind: "yes" };
const NO: Cell = { kind: "no" };
const SOON: Cell = { kind: "soon" };
const all = (cell: Cell): Record<Tier, Cell> => ({ free: cell, plus: cell, max: cell });

export function compareRows(env: Env, on: Deployment): CompareRow[] {
  const free = capsFor("free", env);
  const plus = capsFor("plus", env);
  const max = capsFor("max", env);
  const daily = (n: number): Cell => (n > 0 ? { kind: "perDay", n } : { kind: "uncounted" });
  const block = (n: number | null): Cell => (n ? { kind: "perBlock", n } : NO);
  const voice = (seconds: number): Cell => (seconds < 60 ? { kind: "browserVoice" } : on.serverVoice ? { kind: "minutes", n: Math.floor(seconds / 60) } : SOON);
  const paidTalk: Cell = on.stammtischFactor > 1 ? { kind: "times", factor: on.stammtischFactor } : { kind: "dailyAllowance" };
  const everyday: Cell = on.plusModel ? YES : SOON;
  return [
    { id: "course", cells: all(YES) },
    { id: "reading", cells: all(YES) },
    { id: "speaking", cells: all(YES) },
    { id: "stammtisch", cells: { free: { kind: "dailyAllowance" }, plus: paidTalk, max: paidTalk } },
    { id: "questions", cells: { free: daily(free.daily), plus: daily(plus.daily), max: daily(max.daily) } },
    {
      id: "dictation",
      cells: { free: on.freeDictationDaily > 0 ? { kind: "perDay", n: on.freeDictationDaily } : NO, plus: block(plus.dictationBlock), max: block(max.dictationBlock) },
    },
    { id: "voice", cells: { free: { kind: "browserVoice" }, plus: voice(plus.voiceSeconds), max: voice(max.voiceSeconds) } },
    {
      id: "review",
      cells: {
        free: { kind: "everyDays", days: REVIEW_EVERY_DAYS_BY_TIER.free },
        plus: { kind: "everyDays", days: REVIEW_EVERY_DAYS_BY_TIER.plus },
        max: { kind: "everyDays", days: REVIEW_EVERY_DAYS_BY_TIER.max },
      },
    },
    { id: "model", cells: { free: NO, plus: everyday, max: everyday } },
    { id: "ownKey", cells: all(YES) },
    { id: "strong", cells: { free: NO, plus: NO, max: on.maxModel ? YES : SOON } },
    { id: "recordings", cells: { free: NO, plus: NO, max: on.recordings ? YES : SOON } },
  ];
}

/**
 * What a year saves against twelve months, in whole percent, rounded DOWN:
 * 79 against 12 × 9 is 26.85 %, said as 26. A tag that says «save 27 %» of a
 * saving that is 26.85 % promises more than the price gives; rounded down it
 * never does, and it is the number `subscriptionPricing` in paykit prints in
 * the line under the price. Counted in whole Rappen, so a saving that is
 * exactly 30 % is not 29 by a rounding of the division. Null when there is
 * no saving to name.
 */
export function yearSaving(monthRappen: number | undefined, yearRappen: number | undefined): number | null {
  if (!monthRappen || !yearRappen) return null;
  const twelve = 12 * monthRappen;
  const percent = Math.floor(((twelve - yearRappen) * 100) / twelve);
  return percent > 0 ? percent : null;
}
