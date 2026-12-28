import { courseData } from "../../course/data.ts";
import { courseById, offered, type CourseId } from "../../course/registry.ts";

/**
 * WHERE A MEMBER OF AN ORGANISATION STARTS, in each course the seat covers.
 *
 * An organisation holds a list of courses (`organisations.courses`), and until
 * 2026-12-24 nothing read it after joining: the button led to the sector's
 * check in whatever course the device was in, so a team that was given High
 * German began in Zurich German. Now each course has its own start, taken by a
 * link that makes the course the member's first (`CourseStartLink`).
 *
 * The check before and after comes first where the course has one for the
 * sector: it is what the organisation measures. A course without one starts
 * on its path, never on a check that would open as a 404.
 */
export type OrgStart = { course: CourseId; path: string; check: boolean };

export function orgStarts(org: { sector: string; courses: readonly CourseId[] }): OrgStart[] {
  return org.courses.flatMap((id) => {
    const course = courseById(id);
    if (!course || !offered(course)) return [];
    const check = courseData(course.id).bank.checks.has(org.sector);
    return [{ course: course.id, path: check ? `check/${org.sector}` : "practice", check }];
  });
}

/**
 * The course somebody's seats answer «which language do you want to learn?»
 * with: the one the page is already in when a seat gives it, else the first
 * their organisation chose. Only a course this site offers. Null without a
 * seat; running an organisation is not a seat.
 */
export function seatCourse(seats: readonly { role: string; courses: readonly CourseId[] }[], current: CourseId, open: readonly CourseId[]): CourseId | null {
  const given = seats.filter((s) => s.role === "member").flatMap((s) => s.courses).filter((id) => open.includes(id));
  return given.includes(current) ? current : (given[0] ?? null);
}
