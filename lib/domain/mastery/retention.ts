import { KIND_META, SKILLS, type Skill } from "../practice/kinds/meta.ts";
import type { Stats } from "../practice/stats.ts";
import { subjectOf } from "../practice/subject.ts";
import type { PracticeItem } from "../practice/types.ts";
import { unaided, type Assist } from "./assist.ts";
import { difficultyOf, TIERS, wayOfAnswer, type Tier } from "./difficulty.ts";
import { addSeriesDay, retainKey, type Evidence } from "./evidence.ts";
import type { Session } from "./trend.ts";

/**
 * THE DELAYED RETENTION CHECK (G04's last clause).
 *
 * The trend (`trend.ts`) says how a learner answers questions that are NEW to
 * them. It cannot say whether what they learnt is still there a week later:
 * every question it counts is, by construction, one they had never met. This
 * is the other half, and it is kept apart from the trend on purpose, under
 * its own keys (`retain:<skill>:<tier>`), so neither can pass for the other.
 *
 * WHAT IT ASKS. Subjects the learner first met at least `RETENTION_DAYS` ago
 * and has not answered since: `stats.ts` keeps each subject's LAST answer, so
 * «last answered a week ago or more» is both «first answered a week ago or
 * more» and «held out for the whole week», with no practice in between to
 * flatter the result. One question per subject, at most `PROBE_SIZE`, the
 * longest-unseen first, of the kinds a test may ask (one tap, marked by the
 * pack, never by a model).
 *
 * WHAT COUNTS. A first answer, unaided. A probe never requeues a miss; a
 * hinted or model-helped answer is no evidence of memory and is left out; and
 * answering moves the subject's last-answered time to today, so the same
 * subject cannot be probed again for another week: a repeat cannot count.
 *
 * WHAT IT SHOWS. Per skill and level, every probe day with its sample size,
 * and a retention rate only from `MIN_RETAINED` answers on; short of that the
 * results as recorded and the rate withheld, as the trend does.
 *
 * Pure: the learner's records in, a new record out.
 */

/** How long a subject must have rested, unanswered, before it is a retention question. */
export const RETENTION_DAYS = 7;
/** How many questions one check asks: short enough to take beside the trend. */
export const PROBE_SIZE = 5;
/** Answers a skill's retention needs before a rate is given. */
export const MIN_RETAINED = 5;

const DAY_MS = 86_400_000;

/** The subjects rested long enough for a retention check, longest-unseen first. */
export function restedSubjects(stats: Stats, now: Date | number): string[] {
  const at = typeof now === "number" ? now : now.getTime();
  return Object.entries(stats)
    .filter(([, stat]) => stat.seen > 0 && at - stat.at >= RETENTION_DAYS * DAY_MS)
    .sort((a, b) => a[1].at - b[1].at || (a[0] < b[0] ? -1 : 1))
    .map(([subject]) => subject);
}

/**
 * The check's questions: one per rested subject, in the order given (longest
 * unseen first), at most `size`. `pool` is already narrowed to what a test
 * may ask; a subject with several questions is asked by the first of them.
 */
export function drawProbe(pool: readonly PracticeItem[], rested: readonly string[], size: number = PROBE_SIZE): PracticeItem[] {
  const bySubject = new Map<string, PracticeItem>();
  for (const item of pool) {
    const subject = subjectOf(item);
    if (!bySubject.has(subject)) bySubject.set(subject, item);
  }
  const out: PracticeItem[] = [];
  for (const subject of rested) {
    const item = bySubject.get(subject);
    if (item) out.push(item);
    if (out.length >= size) break;
  }
  return out;
}

/** The series a probe answer belongs to: its skill, at the level it was asked. */
export function retentionKeyOf(item: PracticeItem, mode: "choose" | "tap" | "type" | undefined): string {
  return retainKey(KIND_META[item.kind].skill, difficultyOf(item, wayOfAnswer(item, mode)));
}

/**
 * One answer to a retention check, written into its own series and nowhere
 * else: not the trend, not an area's days. Unchanged unless it is a first,
 * unaided, given answer.
 */
export function noteRetention(
  evidence: Evidence,
  item: PracticeItem,
  answer: { outcome: "right" | "wrong" | "skipped"; first: boolean; assist: Assist; mode?: "choose" | "tap" | "type" },
  now: Date,
): Evidence {
  if (!answer.first || answer.outcome === "skipped" || !unaided(answer.assist)) return evidence;
  const key = retentionKeyOf(item, answer.mode);
  const series = evidence[key] ?? { top: {}, days: [] };
  return { ...evidence, [key]: { top: series.top, days: addSeriesDay(series.days, now, answer.outcome === "wrong") } };
}

export type SkillRetention = {
  skill: Skill;
  tier: Tier;
  /** Every probe day, oldest first, each with its sample size. */
  sessions: Session[];
  total: { asked: number; right: number };
  /** Right of asked across every probe, or null: too few answers for a rate. */
  rate: { right: number; asked: number } | null;
};

export function retentionsOf(evidence: Evidence): SkillRetention[] {
  const out: SkillRetention[] = [];
  for (const skill of SKILLS) {
    for (const tier of TIERS) {
      const days = evidence[retainKey(skill, tier)]?.days ?? [];
      if (days.length === 0) continue;
      const sessions = days.map(([day, asked, missed]) => ({ day, asked, right: asked - missed }));
      const total = sessions.reduce((t, s) => ({ asked: t.asked + s.asked, right: t.right + s.right }), { asked: 0, right: 0 });
      out.push({ skill, tier, sessions, total, rate: total.asked >= MIN_RETAINED ? total : null });
    }
  }
  return out;
}
