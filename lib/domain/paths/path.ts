import type { Interest } from "../../listening/interests.ts";
import type { Trace } from "../practice/model.ts";
import type { CourseId } from "../../course/registry.ts";
import type { Hears } from "../profile/profile.ts";
import type { Reason } from "../profile/reasons.ts";

export type LearningPath = {
  id: string;
  course: CourseId;
  reasons: readonly Reason[];
  interests?: readonly Interest[];
  title: { de: string; en: string };
  lessons: readonly string[];
};

export function recommendPath(
  paths: readonly LearningPath[],
  course: CourseId,
  reasons: readonly Reason[],
  interests: readonly Interest[] = [],
): LearningPath | undefined {
  const available = paths.filter((path) => path.course === course);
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
): StartingFocus {
  if (preference) return preference;
  const understand = skills?.understand;
  const produce = skills?.produce;
  // Use repeated evidence on both skills before overriding the starting point.
  if (understand && produce && understand.asked >= 4 && produce.asked >= 4) {
    const difference = produce.missed / produce.asked - understand.missed / understand.asked;
    if (Math.abs(difference) >= 0.25) return difference > 0 ? "respond" : "understand";
  }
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

export function nextLesson(
  lessons: readonly LessonProgress[],
  focus: StartingFocus,
  resumeId?: string,
): { id: string; reason: "resume" | "focus" | "progress" } | undefined {
  const resume = lessons.find((lesson) => lesson.playable && lesson.id === resumeId);
  if (resume) return { id: resume.id, reason: "resume" };
  const open = lessons.filter((lesson) => lesson.playable && !lesson.steady);
  const preferred = open.find((lesson) => lesson.focus === focus);
  if (preferred) return { id: preferred.id, reason: "focus" };
  const next = open[0];
  return next ? { id: next.id, reason: "progress" } : undefined;
}
