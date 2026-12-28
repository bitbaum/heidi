import type { Standing } from "../practice/situation-strength.ts";

/**
 * THE COURSE OF AN ORGANISATION, from joining to the confirmation, and the
 * one next step in it. For the person learning (`coursePath`) and for the
 * person who runs the pilot (`leadStage`).
 *
 * Until 2026-12-28 there was no course: a member sat the first check, got a
 * link to practice and was never told what was enough, when the second check
 * was due or that they were done. The lead saw a page of settings.
 *
 * ENOUGH IS EIGHT SITUATIONS, of the person's own choosing, in which two
 * thirds of the lines hold (`steady`). A care course has 14 situations and
 * 298 lines: all of them is no goal for four weeks of five minutes a day. A
 * course with fewer situations asks for all it has.
 *
 * THE SECOND CHECK OPENS TWO WEEKS AFTER THE FIRST. It was offered the minute
 * the first was handed in, and only the first sitting counts: one tap too
 * many and the pilot had measured nothing.
 *
 * NOBODY WAITS AT THE GOAL. A week after it opens the second check is the next
 * step whatever was practised: somebody with six situations followed the
 * lead's «second check» message to a page that had no way to it.
 *
 * Pure: the pages hand in what is stored and the time.
 */
export const GOAL_SCENES = 8;
export const CHECK_GAP_DAYS = 14;
/** From the first check on: after this long the second one comes before more practice. */
export const CHECK_ANYWAY_DAYS = 21;
/** What the public pages promise a pilot lasts. */
export const PILOT_DAYS = 28;
const DAY_MS = 86_400_000;

/** From when the second check may be sat. */
export const secondCheckOpens = (firstTakenAt: string): Date => new Date(Date.parse(firstTakenAt) + CHECK_GAP_DAYS * DAY_MS);

/** The day the second check opens, while that is still to come; null once it may be sat. */
export function secondCheckWaits(firstTakenAt: string, now: Date = new Date()): string | null {
  const opens = secondCheckOpens(firstTakenAt);
  return opens.getTime() > now.getTime() ? opens.toISOString() : null;
}

export type CourseScene = { id: string; standing: Standing; held: number; askable: number };
export type CourseStep = "first-check" | "practise" | "wait" | "second-check" | "done";

export type CoursePath = {
  step: CourseStep;
  goal: number;
  /** Situations that count towards the goal, never more than it. */
  reached: number;
  /** When the second check opens; null without a check, before the first one and after the second. */
  opensAt: string | null;
  /** The situation to go on with; null when every one holds. */
  next: string | null;
};

const holds = (scene: CourseScene) => scene.standing === "steady" || scene.standing === "sure";

export function coursePath(
  input: { check: boolean; scenes: readonly CourseScene[]; before: string | null; after: string | null },
  now: Date = new Date(),
): CoursePath {
  const goal = Math.min(GOAL_SCENES, input.scenes.length);
  const reached = Math.min(goal, input.scenes.filter(holds).length);
  const opens = input.check && input.before && !input.after ? secondCheckOpens(input.before) : null;
  // One already begun comes before a new one: finishing is what the goal counts.
  const next = input.scenes.find((s) => s.standing === "met") ?? input.scenes.find((s) => s.standing === "new") ?? null;
  const overdue = opens !== null && now.getTime() >= Date.parse(input.before!) + CHECK_ANYWAY_DAYS * DAY_MS;
  const step: CourseStep =
    input.check && !input.before ? "first-check" : overdue ? "second-check" : reached < goal ? "practise" : !input.check || input.after ? "done" : opens && opens.getTime() > now.getTime() ? "wait" : "second-check";
  return { step, goal, reached, opensAt: opens?.toISOString() ?? null, next: next?.id ?? null };
}

export type LeadStageId = "invite" | "first-check" | "practise" | "second-check" | "result";

/**
 * Where the pilot stands, for the person who runs it. Only from what they are
 * told anyway: who joined and who sat which check. How far somebody is with
 * the situations is not in it, so nothing here can say «Ana does not practise».
 */
export function leadStage(
  input: { joined: readonly string[]; first: number; second: number; check: boolean },
  now: Date = new Date(),
): { stage: LeadStageId; secondFrom: string | null } {
  const people = input.joined.length;
  if (people === 0) return { stage: "invite", secondFrom: null };
  const start = Math.min(...input.joined.map((at) => Date.parse(at)));
  const secondFrom = new Date(start + PILOT_DAYS * DAY_MS);
  const due = now.getTime() >= secondFrom.getTime();
  const at = secondFrom.toISOString();
  if (!input.check) return { stage: due ? "result" : "practise", secondFrom: null };
  // Two weeks of reminding is enough: one person who never sits it must not hold back the result.
  const over = now.getTime() >= secondFrom.getTime() + CHECK_GAP_DAYS * DAY_MS;
  if (input.second >= people || over) return { stage: "result", secondFrom: at };
  // As soon as somebody has sat it, it is open for the others too, whatever the calendar says.
  if (due || input.second > 0) return { stage: "second-check", secondFrom: at };
  return { stage: input.first < people ? "first-check" : "practise", secondFrom: at };
}

/** When a seat's days run out: each grant begins at the end of the one before it, or on the day it was given once that had passed. */
export function seatEnd(grants: readonly { days: number; createdAt: Date }[]): Date | null {
  let end: number | null = null;
  for (const grant of [...grants].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())) {
    end = Math.max(end ?? 0, grant.createdAt.getTime()) + grant.days * DAY_MS;
  }
  return end === null ? null : new Date(end);
}
