import type { LearnerModel } from "../practice/model.ts";
import { strengthOf, type SituationStrength } from "../practice/situation-strength.ts";
import type { ProfileRecord } from "../profile/profile.ts";
import { startLevelOf } from "../profile/profile.ts";
import type { CourseId } from "../../course/registry.ts";
import type { Placement } from "./placement.ts";
import { goalAhead } from "../profile/goal.ts";
import { nextLesson, orderLessons, recommendPath, startingFocus, withPrerequisites, type LearningPath, type LessonFocus, type StartingFocus } from "./path.ts";
import { asLearningPath, isOwnPath } from "./own-path.ts";
import type { Texts } from "../../i18n/hand-written.ts";

export type GuidedLesson = { focus: LessonFocus; after?: string; why?: Texts };

export type GuidedLessonRow = { id: string; evidence: SituationStrength; skipped: boolean; passed?: true; after?: string };

export type GuidedPlan = {
  path: LearningPath;
  focus: StartingFocus;
  /** In the order to do them: the learner's focus first, never before what a lesson builds on. */
  lessons: GuidedLessonRow[];
  next: { id: string; reason: "resume" | "focus" | "progress" | "placement" } | undefined;
  /** The next step is a guided run left half way (not a sitting). */
  resumeRun: boolean;
};

/**
 * THE GUIDED PATH'S NEXT LESSON, in one place: the path card on Home and
 * Practice and the one next action (`next-action.ts`) both read this, so they
 * cannot name different lessons (L01). Pure: what the browser read is passed
 * in. `sittingOf(id)` says whether the saved sitting in progress is that
 * lesson's; `run` is the guided run in progress, when there is one.
 * `placement` (L02, `placement.ts`) is what the learner told us and the
 * warm-up: it may choose the path for now, the starting focus and the lesson
 * to start at.
 */
export function guidedPlan(input: {
  paths: readonly LearningPath[];
  course: CourseId;
  profile: ProfileRecord | null;
  model: Pick<LearnerModel, "lines" | "skills">;
  scenes: Readonly<Record<string, { lesson: GuidedLesson; lines: readonly number[]; level?: 1 | 2 | 3 }>>;
  sitting?: { of: (id: string) => boolean; savedAt: number } | null;
  run?: { scene: string; savedAt: number } | null;
  placement?: Placement;
  /** Today, for whether a dated goal is still ahead. Default: the clock. */
  now?: Date;
}): GuidedPlan | null {
  const { paths, course, profile, model, scenes, placement } = input;
  const goal = profile?.goal && goalAhead(profile.goal, input.now ?? new Date()) ? profile.goal.kind : null;
  const start = startLevelOf(profile);
  // How far under where they start a path's situations lie: somebody who follows most of a language is not sent to the first day at work.
  const under = (candidate: LearningPath) => {
    const levels = candidate.lessons.flatMap((id) => scenes[id]?.level ?? []);
    return levels.length > 0 ? levels.reduce((sum, level) => sum + Math.max(0, start - level), 0) / levels.length : 0;
  };
  const recommended = recommendPath(paths, course, profile?.reasons ?? [], profile?.interests, placement?.immediate, goal, under, profile?.role?.kind);
  const own = (profile?.ownPaths ?? []).flatMap((made) => asLearningPath(made, course, (id) => id in scenes) ?? []);
  const path = [...own, ...paths].find((entry) => entry.course === course && entry.id === profile?.guidedPath) ?? recommended;
  if (!path) return null;
  const mine = isOwnPath(path.id);
  const focus = startingFocus(profile?.guidedFocus, profile?.hears, model.skills, placement);
  const skipped = new Set(profile?.guidedSkipped ?? []);
  // A lesson whose test was passed is done, like one the record already holds (`lessons/lesson.ts`).
  const passed = profile?.lessonsPassed ?? {};
  const available = path.lessons.flatMap((id) => {
    const scene = scenes[id];
    if (!scene) return [];
    return [{ id, lesson: scene.lesson, evidence: strengthOf(id, model as LearnerModel, new Set(scene.lines)) }];
  });
  // A path somebody made keeps the order they gave it.
  const lessons = mine ? available : withPrerequisites(
    orderLessons(available, focus, ({ lesson }) => lesson.focus),
    ({ id }) => id,
    ({ lesson }) => lesson.after,
  );
  const sittingLesson = input.sitting ? lessons.find(({ id }) => input.sitting!.of(id))?.id : undefined;
  const runLesson = input.run ? lessons.find(({ id }) => id === input.run!.scene)?.id : undefined;
  const resumeRun = Boolean(runLesson && (!sittingLesson || input.run!.savedAt >= input.sitting!.savedAt));
  const resumeId = resumeRun ? runLesson : sittingLesson;
  const next = nextLesson(
    lessons.map(({ id, lesson, evidence }) => ({
      id,
      // In a path they made, the next lesson is the next in their order.
      focus: mine ? focus : lesson.focus,
      after: mine ? undefined : lesson.after,
      skipped: skipped.has(id),
      playable: evidence.askable > 0 || id === runLesson,
      steady: evidence.standing === "steady" || evidence.standing === "sure" || Boolean(passed[id]),
    })),
    focus,
    resumeId,
    // Lessons under where they said they start wait at the back, like the ones the warm-up found easy.
    mine ? undefined : { ...placement?.warmup, followed: [...(placement?.warmup?.followed ?? []), ...lessons.filter(({ id }) => (scenes[id]!.level ?? start) < start).map(({ id }) => id)] },
  );
  return {
    path,
    focus,
    lessons: lessons.map(({ id, lesson, evidence }) => ({ id, evidence, skipped: skipped.has(id), ...(passed[id] ? { passed: true } : {}), ...(lesson.after ? { after: lesson.after } : {}) })),
    next,
    resumeRun: Boolean(next && next.reason === "resume" && resumeRun),
  };
}

/** «Skip, I know this», and its undo: the profile's list of skipped lessons. */
export function withSkipped(record: ProfileRecord | null, id: string, skip: boolean, now: Date = new Date()): ProfileRecord {
  const had = new Set(record?.guidedSkipped ?? []);
  if (skip) had.add(id);
  else had.delete(id);
  return { ...record, guidedSkipped: [...had].sort(), at: now.toISOString() };
}
