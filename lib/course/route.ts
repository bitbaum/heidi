import { sessionSecret } from "../auth/secret.ts";
import { accessCourse, cookieOf, courseAccess, courseCookieOf, type CourseAccess } from "./choice.ts";
import { passHolder, PREVIEW_COOKIE } from "./preview-pass.ts";
import type { Course } from "./registry.ts";

/*
 * The course of an API request (A06): the same rule as a page's
 * (`request.ts`), read from the request's own `Cookie` header so a route
 * needs no request-scoped API and a test needs no Next.js. Imports no
 * course data: a route that needs the bank asks `courseData(course.id)`.
 */

/**
 * What a request may choose from, given its preview pass (or none): the one
 * rule pages and routes share (`courseAccess`). One HMAC, no database read.
 */
export function previewAccess(pass: string | null | undefined, env: Readonly<Record<string, string | undefined>> = process.env, now = Date.now()): CourseAccess {
  return courseAccess(passHolder(sessionSecret(env as NodeJS.ProcessEnv), pass, now) !== null, env);
}

/** What an API request may choose from, from its `Cookie` header. */
export function routeAccess(request: Pick<Request, "headers">): CourseAccess {
  return previewAccess(cookieOf(request.headers.get("cookie"), PREVIEW_COOKIE));
}

/**
 * The course of an API request, from its `Cookie` header: the same rule as a
 * page's. The `heidi-course` cookie alone opens nothing: only a course the
 * request may choose (`routeAccess`) is served.
 */
export function routeCourse(request: Pick<Request, "headers">, access: CourseAccess = routeAccess(request)): Course {
  return accessCourse(access, courseCookieOf(request.headers.get("cookie")));
}

/**
 * The course a request names itself (a `course` parameter), when this
 * request may choose it, else the request's own (`routeCourse`). For a screen
 * that shows a record of another course than the reader's pages are in: a
 * challenge made in one course and opened by somebody whose pages are in
 * another asks for that course's voices. Naming a course grants nothing the
 * cookie would not: only a course the request may choose is accepted.
 */
export function namedCourse(request: Pick<Request, "headers">, named: unknown, access: CourseAccess = routeAccess(request)): Course {
  return (access.multi && access.courses.find((course) => course.id === named)) || routeCourse(request, access);
}
