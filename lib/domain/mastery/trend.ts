import { SKILLS, type Skill } from "../practice/kinds/meta.ts";
import type { Mode } from "../practice/mode.ts";
import { isDrillSkill, type Scope } from "../practice/scope.ts";
import { TIERS, type Tier } from "./difficulty.ts";
import { trendKey, type Evidence } from "./evidence.ts";

/**
 * CHANGE OVER TIME, BY SKILL (G04).
 *
 * «Listening went from 5/10 to 8/10 over three weeks» is only true when the
 * two numbers measure the same thing. So the trend reads ONLY what
 * `noteAnswer` files under `fresh:<skill>:<tier>`:
 *
 *   first attempts   a question requeued in a sitting never reaches it
 *   on fresh items   a subject the learner had never answered on this device:
 *                    a line answered for the tenth time measures memory of
 *                    that line, not the skill
 *   unaided          no hint, no model (`assist.ts`); a choice is compared
 *                    with choices, a typed answer with typed ones, because
 *   at one level     the level (`difficulty.ts`) includes the way it was
 *                    answered: easy and hard are separate series, so a week
 *                    of easy questions cannot pass for progress
 *
 * Each day with answers is one SESSION, shown with its sample size. A rate
 * — the first session against the last — is given only when both have at
 * least `MIN_SAMPLE` answers and lie at least `MIN_SPAN_DAYS` apart. Short of
 * that the sessions are shown as they are and the rate is deferred: two
 * answers right of two is not 100 %.
 *
 * What this does not do yet: a separate delayed retention check (G04's
 * last clause) needs a scheduled re-test of the same fresh items, which the
 * product does not run; the memory schedule (`memory.ts`) is the nearest.
 */

/** Answers a session needs before it can stand for a rate. */
export const MIN_SAMPLE = 5;
/** Days between the first and last session compared: less is one sitting split in two. */
export const MIN_SPAN_DAYS = 7;

export type Session = { day: number; asked: number; right: number };

export type SkillTrend = {
  skill: Skill;
  tier: Tier;
  /** Every recorded session, oldest first. */
  sessions: Session[];
  /** Every answer in them. */
  total: { asked: number; right: number };
  /** First against last comparable session, or null: the evidence is too thin for a rate. */
  change: { from: Session; to: Session; days: number } | null;
};

export function trendsOf(evidence: Evidence): SkillTrend[] {
  const out: SkillTrend[] = [];
  for (const skill of SKILLS) {
    for (const tier of TIERS) {
      const days = evidence[trendKey(skill, tier)]?.days ?? [];
      if (days.length === 0) continue;
      const sessions = days.map(([day, asked, missed]) => ({ day, asked, right: asked - missed }));
      const total = sessions.reduce((t, s) => ({ asked: t.asked + s.asked, right: t.right + s.right }), { asked: 0, right: 0 });
      out.push({ skill, tier, sessions, total, change: changeOf(sessions) });
    }
  }
  return out;
}

export function changeOf(sessions: readonly Session[]): SkillTrend["change"] {
  const enough = sessions.filter((s) => s.asked >= MIN_SAMPLE);
  const from = enough[0];
  const to = enough[enough.length - 1];
  if (!from || !to || to.day - from.day < MIN_SPAN_DAYS) return null;
  return { from, to, days: to.day - from.day };
}

/** A day number (`dayOf`) as an ISO date, for the reader's own date format. */
export function dateOf(day: number): Date {
  return new Date(day * 86_400_000);
}

/**
 * Where «practise this skill» goes: the skill's own drill where there is one
 * (`DRILL_SKILLS`), else the sitting mode that asks it (`mode.ts`).
 */
export function practiseSkill(skill: Skill): { scope: Scope; mode?: Mode } {
  if (isDrillSkill(skill)) return { scope: { kind: "skill", id: skill } };
  const mode: Mode = skill === "understand" ? "understand" : skill === "produce" ? "write" : "words";
  return { scope: { kind: "all" }, mode };
}
