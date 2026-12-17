import { ACTIVE_COURSE, courseById, type Course } from "./registry.ts";

/**
 * THE COURSE THIS PAGE IS IN, AS THE BROWSER KNOWS IT (A06).
 *
 * The server decides a request's course (`request.ts`) and, with
 * `HEIDI_MULTI_COURSE` on, writes it on `<html data-heidi-course>`. Code that
 * runs in the browser and is not handed the course by a component — the
 * course-keyed stores (`browser/course-store.ts`), the sync runner, the
 * module-level constants built from the pack (`variety/active.ts`) — reads it
 * here. With the switch off the attribute is never written, and on the
 * server there is no document: both are the deployment's own course, which is
 * what all of that read before.
 *
 * Switching course reloads the page (`switchCourse`), so module-level values
 * built from this are rebuilt for the new course rather than kept.
 *
 * Imports no pack: the browser reads this on every page.
 */
export const COURSE_ATTRIBUTE = "data-heidi-course";

type Doc = { documentElement?: { getAttribute(name: string): string | null } | null };

export function currentCourse(doc: Doc | null = typeof document === "undefined" ? null : document): Course {
  return courseById(doc?.documentElement?.getAttribute(COURSE_ATTRIBUTE)) ?? ACTIVE_COURSE;
}
