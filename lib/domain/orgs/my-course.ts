import { run } from "../../db/run.ts";
import { courseById, offered, type CourseId } from "../../course/registry.ts";
import { checksOf } from "../check/store.ts";
import { deviceModels } from "../progress/store.ts";
import { sceneStandings } from "./course-scenes.ts";
import { coursePath, type CoursePath, type CourseScene } from "./journey.ts";
import { orgStarts } from "./start.ts";

export type MyCourse = {
  course: CourseId;
  check: boolean;
  scenes: CourseScene[];
  path: CoursePath;
  before: { score: number; total: number; takenAt: string } | null;
  after: { score: number; total: number; takenAt: string } | null;
  /** Whether any device of theirs saves progress to the account: without it the situations read as new. */
  saved: boolean;
};

/** Where one person stands in each course their seat gives. Read for that person only: never for the lead. */
export async function myCourses(org: { sector: string; courses: readonly CourseId[] }, actorId: string, now = new Date()): Promise<MyCourse[]> {
  return Promise.all(
    orgStarts(org).flatMap((start) => {
      const course = courseById(start.course);
      return course && offered(course) ? [{ start, course }] : [];
    }).map(async ({ start, course }) => {
      const [models, checks] = await Promise.all([deviceModels(actorId, course), start.check ? checksOf(run, course.id, [actorId], org.sector) : null]);
      const sat = (checks?.get(actorId) ?? []).filter((c) => c.kind === "read");
      const before = sat.find((c) => c.form === "before") ?? null;
      const after = sat.find((c) => c.form === "after") ?? null;
      const scenes = sceneStandings(org.sector, course.id, models);
      return { course: course.id, check: start.check, scenes, before, after, saved: models.length > 0, path: coursePath({ check: start.check, scenes, before: before?.takenAt ?? null, after: after?.takenAt ?? null }, now) };
    }),
  );
}
