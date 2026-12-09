import type { CourseId } from "../../course/registry.ts";
import type { Reason } from "../profile/reasons.ts";

export type LearningPath = {
  id: string;
  course: CourseId;
  reasons: readonly Reason[];
  lessons: readonly string[];
};

export function recommendPath(
  paths: readonly LearningPath[],
  course: CourseId,
  reasons: readonly Reason[],
): LearningPath | undefined {
  const available = paths.filter((path) => path.course === course);
  const score = (path: LearningPath) => path.reasons.filter((reason) => reasons.includes(reason)).length;
  return available.reduce<LearningPath | undefined>(
    (best, path) => !best || score(path) > score(best) ? path : best,
    undefined,
  );
}
