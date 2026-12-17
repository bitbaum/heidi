import { courseCookieOf, multiCourse, resolveCourse, selectableCourses } from "./choice.ts";
import type { Course } from "./registry.ts";

/*
 * The course of an API request (A06): the same rule as a page's
 * (`request.ts`), read from the request's own `Cookie` header so a route
 * needs no request-scoped API and a test needs no Next.js. Imports no
 * course data: a route that needs the bank asks `courseData(course.id)`.
 */

/** The course of an API request, from its `Cookie` header: the same rule as a page's. */
export function routeCourse(request: Pick<Request, "headers">, multi = multiCourse()): Course {
  if (!multi) return resolveCourse(null, false);
  return resolveCourse(courseCookieOf(request.headers.get("cookie")), true, selectableCourses(true));
}

/**
 * The course a request names itself (a `course` parameter), when this
 * deployment serves it, else the request's own (`routeCourse`). For a screen
 * that shows a record of another course than the reader's pages are in: a
 * challenge made in one course and opened by somebody whose pages are in
 * another asks for that course's voices. Naming a course grants nothing the
 * cookie would not: only a served course is accepted.
 */
export function namedCourse(request: Pick<Request, "headers">, named: unknown, multi = multiCourse()): Course {
  if (!multi) return resolveCourse(null, false);
  return selectableCourses(true).find((course) => course.id === named) ?? routeCourse(request, true);
}
