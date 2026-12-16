import { COURSES, type Course, type CourseId } from "./registry.ts";
import { packOf } from "../variety/active.ts";
import type { VarietyPack } from "../variety/pack.ts";
import { displayOf, type DisplayVariety } from "../variety/display.ts";
import { situationsFor } from "../situations/active.ts";
import type { SituationPack } from "../situations/pack.ts";

/**
 * ONE COURSE'S DATA, BUILT WHEN FIRST ASKED FOR (A06, scale audit step 4).
 *
 * Today a build serves one course: `ACTIVE_COURSE`, and module-level
 * constants built from it once (`VARIETY`, `DISPLAY`, `SITUATIONS`, …). A
 * request in another course needs that course's own. This registry builds a
 * course's data from its pack the first time it is asked for and keeps it;
 * the module-level constants stay as the default course's aliases, so
 * nothing changes while `HEIDI_MULTI_COURSE` is off.
 *
 * WHAT IS HERE SO FAR: the pack, its situations and the page-safe projection
 * (`displayOf`). The practice bank and the guided runs follow, once the
 * modules below them take a pack instead of reading `VARIETY` at load
 * (`docs/plumbing-architecture.md`, A06).
 *
 * Server-side only: `pack` is the full pack, which a client bundle must never
 * import (`variety/display.test.ts`). Hand a client `display` only.
 */
export type CourseData = {
  course: Course;
  pack: VarietyPack;
  situations: readonly SituationPack[];
  display: DisplayVariety;
};

const built = new Map<CourseId, CourseData>();

export function courseData(id: CourseId): CourseData {
  const known = built.get(id);
  if (known) return known;
  const course = COURSES.find((c) => c.id === id);
  if (!course) throw new Error(`no course ${id} in the registry`);
  const pack = packOf(course);
  const data: CourseData = { course, pack, situations: situationsFor(pack), display: displayOf(pack) };
  built.set(id, data);
  return data;
}
