import type { BridgeLevel } from "../meaning/meaning.ts";
import type { Hears } from "../profile/profile.ts";

/**
 * PLACEMENT (L02): where a guided path starts, from what the learner already
 * told us and the warm-up they already did. No new test, no score: every
 * input below is an answer the learner gave or a place in the material.
 *
 *   hears       how much Zurich German they follow (comprehension, asked in the setup)
 *   production  how much they already SAY (asked separately, `PRODUCTION`):
 *               a heritage learner understands a lot and hesitates to speak,
 *               and a single "level" would hide exactly that
 *   bridge      how good their German is (the bridge store)
 *   warmup      the warm-up's portrait: the scenes they followed, the scene
 *               of the gentlest miss, and whether they caught a between-the-lines meaning
 *   immediate   something coming up this week (an appointment, a call, a
 *               letter, a meeting), which may choose the path for now
 *
 * Every answer is skippable. With none given the start is what it was before
 * placement existed (`hears === "most"` replies first, everything else
 * listens first), so nobody is placed by a question they never saw.
 */

/** How much the learner already says in the taught variety, in their own words. Never a mark. */
export const PRODUCTION = ["none", "short", "conversation"] as const;
export type Production = (typeof PRODUCTION)[number];

export function isProduction(value: unknown): value is Production {
  return typeof value === "string" && (PRODUCTION as readonly string[]).includes(value);
}

/**
 * Something coming up soon. A closed list, because each one maps to material
 * that exists (`LearningPath.immediate`); «none» is an answer too, and is how
 * a learner says "nothing right now" without the question coming back.
 */
export const IMMEDIATE_GOALS = ["appointment", "call", "letter", "meeting", "school"] as const;
export type ImmediateGoal = (typeof IMMEDIATE_GOALS)[number];
export type ImmediateAnswer = { goal: ImmediateGoal | "none"; at: string };

export function isImmediateGoal(value: unknown): value is ImmediateGoal {
  return typeof value === "string" && (IMMEDIATE_GOALS as readonly string[]).includes(value);
}

/** An immediate goal is about THIS week: after two it no longer chooses anything. */
export const IMMEDIATE_FOR_MS = 14 * 24 * 60 * 60 * 1000;

export function decodeImmediate(value: unknown): ImmediateAnswer | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const { goal, at } = value as Record<string, unknown>;
  if (typeof at !== "string" || Number.isNaN(Date.parse(at))) return undefined;
  if (goal !== "none" && !isImmediateGoal(goal)) return undefined;
  return { goal, at };
}

/** The immediate goal still current at `now`, or null. */
export function currentImmediate(answer: ImmediateAnswer | null | undefined, now: number): ImmediateGoal | null {
  if (!answer || answer.goal === "none") return null;
  const age = now - Date.parse(answer.at);
  return age >= 0 && age <= IMMEDIATE_FOR_MS ? answer.goal : null;
}

/** What placement reads from the warm-up's portrait (`portrait` in `warmup/run.ts`). */
export type WarmupPlacement = { followed: readonly string[]; startAt?: string; betweenTheLines: boolean };

export type Placement = {
  bridge?: BridgeLevel | null;
  production?: Production | null;
  warmup?: WarmupPlacement | null;
  immediate?: ImmediateGoal | null;
};

/**
 * How ready the learner is to reply rather than listen first, as a small sum
 * a person can check by hand:
 *
 *   hears          little 0 · some 1 · most 2
 *   warm-up        +1 for a between-the-lines meaning caught, +1 for three
 *                  scenes or more followed without a miss
 *   bridge         good +1 · none −1 (examples before production, PRD §1)
 *
 * Two or more starts with replying. A learner who said they do not speak yet
 * needs three: a heritage learner who follows most of it is still offered
 * supported replies, a beginner is not pushed to speak.
 */
export function readiness(hears: Hears | null | undefined, placement: Placement): number {
  let score = hears === "most" ? 2 : hears === "some" ? 1 : 0;
  if (placement.warmup?.betweenTheLines) score += 1;
  if ((placement.warmup?.followed.length ?? 0) >= 3) score += 1;
  if (placement.bridge === "good") score += 1;
  if (placement.bridge === "none") score -= 1;
  return score;
}

export function placementReplies(hears: Hears | null | undefined, placement: Placement): boolean {
  return readiness(hears, placement) >= (placement.production === "none" ? 3 : 2);
}
