import { areasOf } from "../practice/model.ts";
import type { PracticeItem } from "../practice/types.ts";
import { difficultyOf, tierRank, wayOfAnswer } from "./difficulty.ts";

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
export type Day = readonly [day: number, asked: number, missed: number];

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
 * One FIRST answer, written in. A question that came back in the same sitting
 * because it was missed is not a second piece of evidence; a skipped one is
 * none. Pure: returns a new record.
 */
export function noteAnswer(
  evidence: Evidence,
  item: PracticeItem,
  outcome: "right" | "wrong" | "skipped",
  mode: "choose" | "tap" | "type" | undefined,
  now: Date,
): Evidence {
  if (outcome === "skipped") return evidence;
  const today = dayOf(now);
  const rank = tierRank(difficultyOf(item, wayOfAnswer(item, mode)));
  const next: Record<string, AreaEvidence> = { ...evidence };
  for (const key of areaKeys(item)) {
    const area = next[key] ?? { top: {}, days: [] };
    const top =
      outcome === "right" && (area.top[item.kind] ?? -1) < rank ? { ...area.top, [item.kind]: rank } : area.top;
    const last = area.days[area.days.length - 1];
    const missed = outcome === "wrong" ? 1 : 0;
    const days: Day[] =
      last && last[0] === today
        ? [...area.days.slice(0, -1), [today, last[1] + 1, last[2] + missed]]
        : [...area.days, [today, 1, missed]];
    next[key] = { top, days: days.slice(-DAYS_KEPT) };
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
  for (const [key, area] of Object.entries(value).slice(0, AREAS_MAX)) {
    if (!area || typeof area !== "object") continue;
    const { top, days } = area as { top?: unknown; days?: unknown };
    const cleanTop: Record<string, 0 | 1 | 2> = {};
    if (top && typeof top === "object") {
      for (const [kind, rank] of Object.entries(top)) if (RANKS.has(rank as number)) cleanTop[kind] = rank as 0 | 1 | 2;
    }
    const cleanDays: Day[] = Array.isArray(days)
      ? days
          .filter(
            (d): d is [number, number, number] =>
              Array.isArray(d) && d.length === 3 && d.every((n) => Number.isInteger(n) && n >= 0) && d[2] <= d[1],
          )
          .slice(-DAYS_KEPT)
      : [];
    out[key] = { top: cleanTop, days: cleanDays };
  }
  return out;
}

/**
 * Several areas read as one: the hardest level per kind is the highest of
 * them, and a day's answers and misses are added up. A surface names areas
 * that one answer never counts toward twice (`subjects.ts`).
 */
export function mergedArea(evidence: Evidence, keys: readonly string[]): AreaEvidence | undefined {
  const areas = keys.map((k) => evidence[k]).filter((a): a is AreaEvidence => a !== undefined);
  if (areas.length <= 1) return areas[0];
  const top: Partial<Record<PracticeItem["kind"], 0 | 1 | 2>> = {};
  const byDay = new Map<number, [number, number]>();
  for (const area of areas) {
    for (const [kind, rank] of Object.entries(area.top) as [PracticeItem["kind"], 0 | 1 | 2][]) {
      if ((top[kind] ?? -1) < rank) top[kind] = rank;
    }
    for (const [day, asked, missed] of area.days) {
      const had = byDay.get(day) ?? [0, 0];
      byDay.set(day, [had[0] + asked, had[1] + missed]);
    }
  }
  const days: Day[] = [...byDay].sort((a, b) => a[0] - b[0]).map(([day, [asked, missed]]) => [day, asked, missed]);
  return { top, days };
}
