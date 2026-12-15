import { activeCourses, nextActivity, type CourseChoice } from "../../course/choice.ts";
import type { CourseId } from "../../course/registry.ts";
import type { GuidedPlan } from "../paths/guided-plan.ts";
import type { Stats } from "../practice/stats.ts";
import type { Action, Plan, Step } from "./plan.ts";

/**
 * ONE NEXT ACTION (L01), for Home and Practice alike.
 *
 * Home showed four competing next actions — the guided path's lesson, the
 * day's review button, the practice builder and «Dein nächster Schritt» —
 * and the last one read `planOf`, which knew nothing of the guided path the
 * learner had chosen. This picks ONE, from the same two computations every
 * other card reads (`guidedPlan`, `planOf`), so whatever surface shows it
 * names the same step:
 *
 *   1. what was left half way on the path (a run, or a sitting): finish it
 *   2. a situation that wobbles in two lines or more (`planOf`'s first
 *      candidate when it is `shaky`): what is slipping before anything new
 *   3. the path's next lesson, by the learner's focus and its prerequisites
 *   4. the plan's next step: the recommendation, a topic, the slipping words
 *   5. reviews due today
 *   6. a round
 *
 * The others stay on the page, demoted, and free conversation is one tap
 * away beside it. The card says what the step helps the learner do (the
 * lesson's aim, or what the step is about), roughly how long it takes
 * (`effortOf`), and why it is the one.
 */
export type NextAction =
  | { kind: "resume-run"; scene: string }
  | { kind: "resume-sitting"; scene: string }
  | { kind: "lesson"; scene: string; reason: "focus" | "progress" | "placement"; focus: GuidedPlan["focus"] }
  | { kind: "step"; step: Step }
  | { kind: "review"; due: number }
  | { kind: "round" };

export function nextAction({ guided, plan, due }: { guided: GuidedPlan | null; plan: Pick<Plan, "next"> | null; due: number }): NextAction {
  const lesson = guided?.next;
  if (lesson?.reason === "resume") return guided!.resumeRun ? { kind: "resume-run", scene: lesson.id } : { kind: "resume-sitting", scene: lesson.id };
  const step = plan?.next ?? null;
  if (step?.why.kind === "shaky") return { kind: "step", step };
  if (lesson) return { kind: "lesson", scene: lesson.id, reason: lesson.reason, focus: guided!.focus };
  if (step) return { kind: "step", step };
  if (due > 0) return { kind: "review", due };
  return { kind: "round" };
}

/** The scene a next action is about, when it is about one: what both cards compare. */
export function sceneOf(action: NextAction): string | null {
  switch (action.kind) {
    case "resume-run":
    case "resume-sitting":
    case "lesson":
      return action.scene;
    case "step":
      return action.step.why.kind === "shaky" || action.step.why.kind === "situation" ? action.step.why.ref : null;
    default:
      return null;
  }
}

/**
 * Roughly how long: the number of questions the step asks, and minutes from
 * THIS learner's own answering time (`stats.ts` keeps the time of every
 * answer). With fewer than `TIMED_MIN` timed answers there is no honest
 * number of minutes yet, and the card says only the questions.
 */
export const TIMED_MIN = 10;

export function effortOf(questions: number, stats: Stats): { questions: number; minutes: number | null } {
  let ms = 0;
  let seen = 0;
  for (const stat of Object.values(stats)) {
    if (stat.ms > 0) {
      ms += stat.ms;
      seen += stat.seen;
    }
  }
  if (seen < TIMED_MIN || questions <= 0) return { questions, minutes: null };
  return { questions, minutes: Math.max(1, Math.round((questions * ms) / seen / 60_000)) };
}

/** The plan's `Action` a next action opens, or null for the kinds the card links itself. */
export function actionOf(action: NextAction): Action | null {
  return action.kind === "step" ? action.step.action : null;
}

/**
 * ONE NEXT ACTION ACROSS COURSES (A06, A13), behind `HEIDI_MULTI_COURSE`.
 *
 * Off (the default): the action this page computed, unlabelled, exactly as
 * before. On: each course the learner has active offers ONE candidate — this
 * page's course its own next action, any other course a way back into it —
 * and `nextActivity` picks the one from the course practised least recently.
 * Whatever is picked names its course, so Home still has one next action and
 * the learner can see which course it belongs to.
 *
 * Only this page's course can say WHICH step is next: the others' packs are
 * not on this page, and guessing their step would be inventing it. So
 * another course's candidate is «go back to that course», which opens that
 * course's progress, where its own next step is computed from its own
 * records (stored per course, `browser/course-store.ts`).
 */
export type CourseNext =
  /** This page's course; `course` is null with the switch off: nothing is labelled. */
  | { kind: "here"; course: CourseId | null; action: NextAction }
  /** Another active course: switch to it and see its progress. */
  | { kind: "course"; course: CourseId };

export function nextAcrossCourses(input: {
  multi: boolean;
  choice: CourseChoice | null;
  here: CourseId;
  action: NextAction;
  /** When each course was last answered in (ISO), from its own stats. */
  lastPractised?: Readonly<Record<CourseId, string | undefined>>;
}): CourseNext {
  const { multi, choice, here, action } = input;
  if (!multi || !choice) return { kind: "here", course: null, action };
  const candidates: Record<CourseId, CourseNext> = {};
  for (const course of activeCourses(choice)) candidates[course] = course === here ? { kind: "here", course, action } : { kind: "course", course };
  return nextActivity(choice, candidates, input.lastPractised)?.activity ?? { kind: "here", course: here, action };
}

/** When a course's records were last answered in (`stats.ts` keeps each answer's time), or undefined when never. */
export function lastAnswered(stats: Stats | null | undefined): string | undefined {
  let at = 0;
  for (const stat of Object.values(stats ?? {})) if (stat.at > at) at = stat.at;
  return at > 0 ? new Date(at).toISOString() : undefined;
}
