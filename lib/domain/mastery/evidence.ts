import { KIND_META, SKILLS, type Skill } from "../practice/kinds/meta.ts";
import { areasOf } from "../practice/model.ts";
import type { PracticeItem } from "../practice/types.ts";
import { assistOf, independent, unaided, type Assist } from "./assist.ts";
import { difficultyOf, tierRank, TIERS, wayOfAnswer, type Tier } from "./difficulty.ts";

/**
 * WHAT MASTERY NEEDS THAT THE OTHER RECORDS DO NOT KEEP.
 *
 * The learner model counts right and wrong per area, the memory schedules each
 * question, the stats remember the last answer. None of them says on WHICH
 * DAYS an area was practised and whether those sittings were clean, or the
 * HARDEST level each kind of question has been answered right at. Mastery
 * (`mastery.ts`) needs both: "no mistakes across several sessions, not one
 * lucky run" and "the top level passed in every exercise type".
 *
 * Kept per area, keyed like `all`, `scenes:apero`, `topics:diminutive`,
 * `groups:food`, `words:Velo`: the areas `areasOf` already attributes every question to, so
 * a situation page, a grammar page and a vocabulary group read one record.
 */
/**
 * One day of first answers. `alone` and `aloneMissed` are the INDEPENDENT ones
 * among them (`assist.ts`): typed, no hint, no model. Absent means none, so a
 * day written before 2026-12-15 reads as it did — and as nothing independent,
 * which is what the record cannot prove otherwise.
 */
export type Day = readonly [day: number, asked: number, missed: number, alone?: number, aloneMissed?: number];

export type AreaEvidence = {
  /** The hardest level answered right, per question kind: 0 easy, 1 medium, 2 hard. */
  top: Readonly<Partial<Record<PracticeItem["kind"], 0 | 1 | 2>>>;
  /** First answers per day (days since 1970, UTC), newest last, at most `DAYS_KEPT`. */
  days: readonly Day[];
};

export type Evidence = Readonly<Record<string, AreaEvidence>>;

export const NO_EVIDENCE: Evidence = {};

/** Enough days for «three clean sittings» with room for the bad ones between. */
export const DAYS_KEPT = 14;

/**
 * THE TREND (G04): first attempts on FRESH questions, per skill and level,
 * kept far longer than an area's days because «5/10 three weeks ago, 8/10
 * now» needs the three weeks. Compact: one `[day, asked, missed]` per day
 * that had any, at most this many days per skill and level, at most
 * 7 skills × 3 levels keys. Kept under `fresh:<skill>:<tier>` in the same
 * record, so the privacy page's entry and the delete button cover it.
 */
export const TREND_DAYS_KEPT = 180;
export const TREND_PREFIX = "fresh:";

export function trendKey(skill: Skill, tier: Tier): string {
  return `${TREND_PREFIX}${skill}:${tier}`;
}

export function isTrendKey(key: string): boolean {
  return key.startsWith(TREND_PREFIX);
}

/**
 * THE DELAYED RETENTION CHECK (G04, `retention.ts`): kept under its own
 * prefix, beside the trend and never in it, as long as the trend.
 */
export const RETAIN_PREFIX = "retain:";

export function retainKey(skill: Skill, tier: Tier): string {
  return `${RETAIN_PREFIX}${skill}:${tier}`;
}

export function isRetainKey(key: string): boolean {
  return key.startsWith(RETAIN_PREFIX);
}

/** A series over time (the trend, the retention check), as opposed to an area. */
const isSeriesKey = (key: string) => isTrendKey(key) || isRetainKey(key);

const keptFor = (key: string) => (isSeriesKey(key) ? TREND_DAYS_KEPT : DAYS_KEPT);

/** The most areas a stored record may hold: every scene, topic, group and word, with room to grow. */
export const AREAS_MAX = 2000;

const DAY_MS = 86_400_000;

export function dayOf(now: Date | number): number {
  return Math.floor((typeof now === "number" ? now : now.getTime()) / DAY_MS);
}

/** The keys an answer to this question counts toward. */
export function areaKeys(item: PracticeItem): string[] {
  const own = areasOf(item)
    .filter((a) => a.axis === "scenes" || a.axis === "topics" || a.axis === "groups")
    .map((a) => `${a.axis}:${a.id}`);
  // A word's own key too: a situation teaches words that belong to a group of the word list, and its
  // page reads them by word (`mastery.ts` `Plan.keys`).
  const word = item.source.kind === "word" ? [`words:${item.source.word}`] : [];
  return ["all", ...own, ...word];
}

/**
 * How an answer was helped, and whether its question was new to the learner.
 * Left out, the help follows from the mode (`assistOf`) and the question is
 * not counted as fresh: the trend only hears what a caller vouched for.
 */
export type Noted = { assist?: Assist; fresh?: boolean };

/** One answer added to a series' day (the retention check writes its own series with this). */
export function addSeriesDay(days: readonly Day[], now: Date | number, missed: boolean): Day[] {
  return addDay(days, dayOf(now), missed ? 1 : 0, false, TREND_DAYS_KEPT);
}

function addDay(days: readonly Day[], today: number, missed: number, alone: boolean, keep: number): Day[] {
  const last = days[days.length - 1];
  const a = alone ? 1 : 0;
  const am = alone ? missed : 0;
  const merged: Day =
    last && last[0] === today
      ? compactDay([today, last[1] + 1, last[2] + missed, (last[3] ?? 0) + a, (last[4] ?? 0) + am])
      : compactDay([today, 1, missed, a, am]);
  return (last && last[0] === today ? [...days.slice(0, -1), merged] : [...days, merged]).slice(-keep);
}

/** Three numbers while nothing independent happened that day: the record stays as small as it was. */
function compactDay([day, asked, missed, alone = 0, aloneMissed = 0]: Day): Day {
  return alone === 0 ? [day, asked, missed] : [day, asked, missed, alone, aloneMissed];
}

/**
 * One FIRST answer, written in. A question that came back in the same sitting
 * because it was missed is not a second piece of evidence; a skipped one is
 * none. Pure: returns a new record.
 *
 * SUPPORT NEVER COUNTS AS INDEPENDENT (L08). Only an `independent` answer
 * adds to a day's `alone`; a hinted or model-helped one does not raise the
 * hardest level answered right either, because «answered right at Hard» is a
 * claim about the learner, not about the hint.
 */
export function noteAnswer(
  evidence: Evidence,
  item: PracticeItem,
  outcome: "right" | "wrong" | "skipped",
  mode: "choose" | "tap" | "type" | undefined,
  now: Date,
  noted: Noted = {},
): Evidence {
  if (outcome === "skipped") return evidence;
  const today = dayOf(now);
  const assist = noted.assist ?? assistOf(mode);
  const tier = difficultyOf(item, wayOfAnswer(item, mode));
  const rank = tierRank(tier);
  const missed = outcome === "wrong" ? 1 : 0;
  const alone = independent(assist);
  const next: Record<string, AreaEvidence> = { ...evidence };
  for (const key of areaKeys(item)) {
    const area = next[key] ?? { top: {}, days: [] };
    const top =
      outcome === "right" && unaided(assist) && (area.top[item.kind] ?? -1) < rank ? { ...area.top, [item.kind]: rank } : area.top;
    next[key] = { top, days: addDay(area.days, today, missed, alone, DAYS_KEPT) };
  }
  // The trend hears a first attempt on a question the learner had never
  // answered, unaided, filed under its skill and the level it was asked at, so
  // a run of easy questions is never compared with a run of hard ones.
  if (noted.fresh && unaided(assist)) {
    const key = trendKey(KIND_META[item.kind].skill, tier);
    const area = next[key] ?? { top: {}, days: [] };
    next[key] = { top: area.top, days: addDay(area.days, today, missed, alone, TREND_DAYS_KEPT) };
  }
  return next;
}

const RANKS = new Set([0, 1, 2]);

/** A stored record, checked field by field; null when it is not one. */
export function decodeEvidence(raw: string): Evidence | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const out: Record<string, AreaEvidence> = {};
  const entries = Object.entries(value);
  // The trend's few keys are kept whatever the number of areas: they come last in the record.
  const kept = [
    ...entries.filter(([key]) => !isSeriesKey(key)).slice(0, AREAS_MAX),
    ...entries.filter(([key]) => isTrendKey(key)).slice(0, SKILL_TIERS),
    ...entries.filter(([key]) => isRetainKey(key)).slice(0, SKILL_TIERS),
  ];
  for (const [key, area] of kept) {
    if (!area || typeof area !== "object") continue;
    const { top, days } = area as { top?: unknown; days?: unknown };
    const cleanTop: Record<string, 0 | 1 | 2> = {};
    if (top && typeof top === "object") {
      for (const [kind, rank] of Object.entries(top)) if (RANKS.has(rank as number)) cleanTop[kind] = rank as 0 | 1 | 2;
    }
    const cleanDays: Day[] = Array.isArray(days)
      ? days
          .filter(
            (d): d is Day =>
              Array.isArray(d) &&
              (d.length === 3 || d.length === 5) &&
              d.every((n) => Number.isInteger(n) && n >= 0) &&
              d[2] <= d[1] &&
              (d.length === 3 || (d[3] <= d[1] && d[4] <= d[3])),
          )
          .map(compactDay)
          .slice(-keptFor(key))
      : [];
    out[key] = { top: cleanTop, days: cleanDays };
  }
  return out;
}

/** Every skill at every level: the most trend keys a record can hold. */
const SKILL_TIERS = SKILLS.length * TIERS.length;

/**
 * Several areas read as one: the hardest level per kind is the highest of
 * them, and a day's answers and misses are added up. A surface names areas
 * that one answer never counts toward twice (`subjects.ts`).
 */
export function mergedArea(evidence: Evidence, keys: readonly string[]): AreaEvidence | undefined {
  const areas = keys.map((k) => evidence[k]).filter((a): a is AreaEvidence => a !== undefined);
  if (areas.length <= 1) return areas[0];
  const top: Partial<Record<PracticeItem["kind"], 0 | 1 | 2>> = {};
  const byDay = new Map<number, [number, number, number, number]>();
  for (const area of areas) {
    for (const [kind, rank] of Object.entries(area.top) as [PracticeItem["kind"], 0 | 1 | 2][]) {
      if ((top[kind] ?? -1) < rank) top[kind] = rank;
    }
    for (const [day, asked, missed, alone = 0, aloneMissed = 0] of area.days) {
      const had = byDay.get(day) ?? [0, 0, 0, 0];
      byDay.set(day, [had[0] + asked, had[1] + missed, had[2] + alone, had[3] + aloneMissed]);
    }
  }
  const days: Day[] = [...byDay]
    .sort((a, b) => a[0] - b[0])
    .map(([day, [asked, missed, alone, aloneMissed]]) => compactDay([day, asked, missed, alone, aloneMissed]));
  return { top, days };
}
