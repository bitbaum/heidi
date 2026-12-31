import { courseById, type Course, type CourseId } from "./registry.ts";

/**
 * For tests only: a course that is still being written.
 *
 * The rules for a course nobody may choose yet (previews, passes, the cookie
 * that alone reaches nothing) hold for the next language too, and have to be
 * tested while every registered course happens to be open. Each test file is
 * a process of its own, so closing one here closes it nowhere else.
 */
export function closedCourse(id: CourseId): Course {
  const course = courseById(id);
  if (!course) throw new Error(`no course «${id}»`);
  (course as { status?: Course["status"] }).status = "building";
  return course;
}
