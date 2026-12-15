import { ACTIVE_COURSE, DEFAULT_COURSE, courseById, type CourseId } from "../course/registry.ts";

/**
 * WHICH COURSES A PASS COVERS (AI07).
 *
 * Until 2026-12-15 a pass was read by person only: whoever held one had the
 * paid tier in every course, so the day a second course launched, every
 * legacy pass would have covered it without anybody deciding so. Now every
 * pass names its courses:
 *
 *   - a row written before the list existed covers the course it was bought
 *     for (`entitlements.course`, the default course for all of them) and
 *     nothing else;
 *   - a payment adds the course its checkout sold; a grant adds the courses
 *     it names (an organisation's explicit list, or the course of the
 *     deployment that gave it);
 *   - a course is never added by being launched.
 *
 * One row per person still holds ONE end date for every course it covers: a
 * payment for a second course moves the end of the first as well. That is the
 * limitation of keeping one row (`docs/plumbing-architecture.md` §3 lists what
 * a row per course would take); it can only give MORE than was bought, never
 * a course that was not.
 */

/** The courses a stored pass covers: its list, or for a legacy row, the course it was bought for. */
export function coveredCourses(row: { course?: string | null; courses?: readonly string[] | null } | null | undefined): CourseId[] {
  if (!row) return [];
  if (row.courses && row.courses.length) return [...new Set(row.courses)];
  return [row.course || DEFAULT_COURSE.id];
}

/** Does this pass cover `course` (default: the course this deployment serves)? */
export function covers(row: { course?: string | null; courses?: readonly string[] | null } | null | undefined, course: CourseId = ACTIVE_COURSE.id): boolean {
  return coveredCourses(row).includes(course);
}

/** The union of two lists, in first-seen order, without duplicates. */
export function withCourses(held: readonly string[], added: readonly string[]): CourseId[] {
  return [...new Set([...held, ...added])];
}

/** An organisation's list as the owner typed it: known course ids only, at least one (the default course otherwise). */
export function readCourseList(raw: unknown, fallback: CourseId = ACTIVE_COURSE.id): CourseId[] {
  const values = Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [];
  const known = values.map((v) => (typeof v === "string" ? v.trim() : "")).filter((v) => courseById(v));
  return known.length ? [...new Set(known)] : [fallback];
}
