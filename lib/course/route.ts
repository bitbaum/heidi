import { courseCookieOf, multiCourse, resolveCourse, selectableCourses } from "./choice.ts";
import { courseData, type CourseData } from "./data.ts";
import type { Course } from "./registry.ts";

/*
 * The course of an API request (A06): the same rule as a page's
 * (`request.ts`), read from the request's own `Cookie` header so a route
 * needs no request-scoped API and a test needs no Next.js.
 */

/** The course of an API request, from its `Cookie` header: the same rule as a page's. */
export function routeCourse(request: Pick<Request, "headers">, multi = multiCourse()): Course {
  if (!multi) return resolveCourse(null, false);
  return resolveCourse(courseCookieOf(request.headers.get("cookie")), true, selectableCourses(true));
}

/** The data of an API request's course. */
export function routeCourseData(request: Pick<Request, "headers">): CourseData {
  return courseData(routeCourse(request).id);
}
