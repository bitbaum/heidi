import type { Interest } from "../../listening/interests.ts";
import type { Trace } from "../practice/model.ts";
import type { CourseId } from "../../course/registry.ts";
import type { Hears } from "../profile/profile.ts";
import type { Reason } from "../profile/reasons.ts";
import { placementReplies, type ImmediateGoal, type Placement } from "./placement.ts";

export type LearningPath = {
  id: string;
  course: CourseId;
  reasons: readonly Reason[];
  interests?: readonly Interest[];
  title: { de: string; en: string };
  lessons: readonly string[];
  /**
   * The immediate goals (`placement.ts`) this path prepares for. A current
   * one chooses the path for now, ahead of the reasons: an appointment on
   * Thursday outranks "everyday life" this week. The learner's own pick of a
   * path still wins over both.
   */
  immediate?: readonly ImmediateGoal[];
};

export function recommendPath(
  paths: readonly LearningPath[],
  course: CourseId,
  reasons: readonly Reason[],
  interests: readonly Interest[] = [],
  immediate?: ImmediateGoal | null,
): LearningPath | undefined {
  const available = paths.filter((path) => path.course === course);
  const now = immediate ? available.find((path) => path.immediate?.includes(immediate)) : undefined;
  if (now) return now;
  const goals = (path: LearningPath) => path.reasons.filter((reason) => reasons.includes(reason)).length;
  const topics = (path: LearningPath) => path.interests?.filter((interest) => interests.includes(interest)).length ?? 0;
  return available.reduce<LearningPath | undefined>(
    (best, path) => {
      if (!best) return path;
      const goalDifference = goals(path) - goals(best);
      return (goalDifference || topics(path) - topics(best)) > 0 ? path : best;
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
};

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
  const followed = new Set(warmup?.followed ?? []);
  const playableOpen = lessons.filter((lesson) => lesson.playable && !lesson.steady);
  const placed = warmup?.startAt ? playableOpen.find((lesson) => lesson.id === warmup.startAt) : undefined;
  if (placed) return { id: placed.id, reason: "placement" };
  const open = [...playableOpen.filter((lesson) => !followed.has(lesson.id)), ...playableOpen.filter((lesson) => followed.has(lesson.id))];
  const preferred = open.find((lesson) => lesson.focus === focus);
  if (preferred) return { id: preferred.id, reason: "focus" };
  const next = open[0];
  return next ? { id: next.id, reason: "progress" } : undefined;
}
