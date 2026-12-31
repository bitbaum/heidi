import type { Interest } from "../../listening/interests.ts";
import type { Trace } from "../practice/model.ts";
import type { CourseId } from "../../course/registry.ts";
import type { Hears } from "../profile/profile.ts";
import type { Reason } from "../profile/reasons.ts";
import { placementReplies, type ImmediateGoal, type Placement } from "./placement.ts";
import type { GoalKind, Role } from "../profile/goal.ts";
import type { Texts } from "../../i18n/hand-written.ts";

export type LearningPath = {
  id: string;
  course: CourseId;
  reasons: readonly Reason[];
  interests?: readonly Interest[];
  title: Texts;
  lessons: readonly string[];
  /**
   * The immediate goals (`placement.ts`) this path prepares for. A current
   * one chooses the path for now, ahead of the reasons: an appointment on
   * Thursday outranks "everyday life" this week. The learner's own pick of a
   * path still wins over both.
   */
  immediate?: readonly ImmediateGoal[];
  /**
   * The kinds of dated goal (`profile/goal.ts`) this path prepares for: a
   * course's exam preparation says `exam`. A learner with such a goal ahead
   * gets rounds that lean toward this path's lessons (`practice/lean.ts`).
   */
  goals?: readonly GoalKind[];
  /** The kinds of work it is for (`situations/industries`): first for whoever says they do it. */
  roles?: readonly Role[];
};

/**
 * What a path is for, in the order a chooser shows it: read from what the path already says about
 * itself, so a new path lands in its group without anybody listing it.
 */
export const PATH_GROUPS = ["everyday", "work", "industry", "exam"] as const;
export type PathGroup = (typeof PATH_GROUPS)[number];

export function groupOf(path: Pick<LearningPath, "goals" | "roles" | "reasons">): PathGroup {
  if (path.goals?.includes("exam")) return "exam";
  if (path.roles?.length) return "industry";
  return path.reasons[0] === "work" || path.reasons[0] === "care" ? "work" : "everyday";
}

export function recommendPath(
  paths: readonly LearningPath[],
  course: CourseId,
  reasons: readonly Reason[],
  interests: readonly Interest[] = [],
  immediate?: ImmediateGoal | null,
  /** A dated goal still ahead (`profile/goal.ts`): after this week's need, before the reasons. */
  goal?: GoalKind | null,
  /** How far a path lies under where the learner starts; 0 is not at all. Decides between paths that serve the same reasons. */
  under: (path: LearningPath) => number = () => 0,
  /** The work they said they do: after a dated goal, before the reasons. */
  role?: Role | null,
): LearningPath | undefined {
  const available = paths.filter((path) => path.course === course);
  const now = immediate ? available.find((path) => path.immediate?.includes(immediate)) : undefined;
  if (now) return now;
  // Of several exam paths, the one at the learner's level: somebody who follows most of a language is not prepared for A2.
  const dated = goal ? available.filter((path) => path.goals?.includes(goal)).reduce<LearningPath | undefined>((best, path) => (!best || under(path) < under(best) ? path : best), undefined) : undefined;
  if (dated) return dated;
  const work = role ? available.find((path) => path.roles?.includes(role)) : undefined;
  if (work) return work;
  const goals = (path: LearningPath) => path.reasons.filter((reason) => reasons.includes(reason)).length;
  const topics = (path: LearningPath) => path.interests?.filter((interest) => interests.includes(interest)).length ?? 0;
  return available.reduce<LearningPath | undefined>(
    (best, path) => {
      if (!best) return path;
      const goalDifference = goals(path) - goals(best);
      return (goalDifference || under(best) - under(path) || topics(path) - topics(best)) > 0 ? path : best;
    },
    undefined,
  );
}

export type StartingFocus = "understand" | "respond";
export type LessonFocus = StartingFocus | "transfer";

export function startingFocus(
  preference?: StartingFocus,
  hears?: Hears,
  skills?: Readonly<Record<string, Trace>>,
  placement?: Placement,
): StartingFocus {
  if (preference) return preference;
  const understand = skills?.understand;
  const produce = skills?.produce;
  // Use repeated evidence on both skills before overriding the starting point.
  if (understand && produce && understand.asked >= 4 && produce.asked >= 4) {
    const difference = produce.missed / produce.asked - understand.missed / understand.asked;
    if (Math.abs(difference) >= 0.25) return difference > 0 ? "respond" : "understand";
  }
  // Without evidence: what the learner told us and the warm-up (`placement.ts`).
  if (placement) return placementReplies(hears, placement) ? "respond" : "understand";
  return hears === "most" ? "respond" : "understand";
}

export function orderLessons<T>(
  lessons: readonly T[],
  focus: StartingFocus,
  focusOf: (lesson: T) => LessonFocus,
): T[] {
  const rank = (lesson: T) => {
    const kind = focusOf(lesson);
    return kind === focus ? 0 : kind === "transfer" ? 2 : 1;
  };
  return [...lessons].sort((a, b) => rank(a) - rank(b));
}

export type LessonProgress = {
  id: string;
  focus: LessonFocus;
  playable: boolean;
  steady: boolean;
  /** The lesson this one builds on (`after:` in the pack), when it has one. */
  after?: string;
  /** «Skip, I know this»: counts as done for the path, and as a prerequisite met. */
  skipped?: boolean;
};

/**
 * AUTHORED PREREQUISITES (L03). A lesson may name the one it builds on
 * (`after`), with a line on why. The order the learner's focus gives
 * (`orderLessons`) is kept, except that a lesson never comes before the
 * lesson it builds on: it waits, and comes right after it. A prerequisite
 * that is not on this path is no constraint. Stable, so lessons without one
 * stay where they were.
 */
export function withPrerequisites<T>(lessons: readonly T[], idOf: (lesson: T) => string, afterOf: (lesson: T) => string | undefined): T[] {
  const ids = new Set(lessons.map(idOf));
  const placed = new Set<string>();
  const out: T[] = [];
  let waiting: T[] = [];
  const place = (lesson: T) => {
    out.push(lesson);
    placed.add(idOf(lesson));
    // Anything waiting on what was just placed follows it at once.
    let freed = waiting.filter((w) => placed.has(afterOf(w)!));
    while (freed.length > 0) {
      waiting = waiting.filter((w) => !freed.includes(w));
      for (const f of freed) {
        out.push(f);
        placed.add(idOf(f));
      }
      freed = waiting.filter((w) => placed.has(afterOf(w)!));
    }
  };
  for (const lesson of lessons) {
    const after = afterOf(lesson);
    if (after && ids.has(after) && !placed.has(after) && after !== idOf(lesson)) waiting.push(lesson);
    else place(lesson);
  }
  return [...out, ...waiting];
}

/**
 * The lesson to suggest next.
 *
 * A saved place wins. Then, with a warm-up behind it (`warmup`), the scene of
 * the gentlest miss when it is on this path and open, because that is where
 * starting pays off first; scenes the warm-up found they already follow go to
 * the back of the queue rather than out of it. Then the focus, then the order.
 */
export function nextLesson(
  lessons: readonly LessonProgress[],
  focus: StartingFocus,
  resumeId?: string,
  warmup?: { startAt?: string; followed?: readonly string[] } | null,
): { id: string; reason: "resume" | "focus" | "progress" | "placement" } | undefined {
  const resume = lessons.find((lesson) => lesson.playable && lesson.id === resumeId);
  if (resume) return { id: resume.id, reason: "resume" };
  // A skipped lesson is done for the path: it is never the next one, and what builds on it is free.
  const done = (lesson: LessonProgress) => lesson.steady || lesson.skipped === true;
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const ready = (lesson: LessonProgress) => {
    const before = lesson.after ? byId.get(lesson.after) : undefined;
    return !before || done(before) || !before.playable;
  };
  const candidates = lessons.filter((lesson) => lesson.playable && !done(lesson));
  const placed = warmup?.startAt ? candidates.find((lesson) => lesson.id === warmup.startAt) : undefined;
  if (placed) return { id: placed.id, reason: "placement" };
  // Scenes the warm-up found they already follow go to the back of the queue, not out of it.
  const followed = new Set(warmup?.followed ?? []);
  const queued = [...candidates.filter((lesson) => !followed.has(lesson.id)), ...candidates.filter((lesson) => followed.has(lesson.id))];
  // What still waits on an open prerequisite comes after it, never before: but it is never locked away.
  const open = [...queued.filter(ready), ...queued.filter((lesson) => !ready(lesson))];
  const preferred = open.filter(ready).find((lesson) => lesson.focus === focus);
  if (preferred) return { id: preferred.id, reason: "focus" };
  const next = open[0];
  return next ? { id: next.id, reason: "progress" } : undefined;
}
