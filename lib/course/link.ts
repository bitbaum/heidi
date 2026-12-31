import { offered, courseById, type CourseId } from "./registry.ts";

/**
 * A LINK THAT OPENS ONE COURSE. Without it a post about a French job
 * interview led a new visitor to the same page of the deployment's own
 * course, in Zurich German. The proxy keeps the course in the visitor's
 * cookie, drops the parameter and shows the page (`proxy.ts`), so a reload
 * or a shared address does not change somebody's course again.
 */
export const LEARN_PARAM = "learn";

/** The cookie that carries the choice to the server (`choice.ts`). It stands here because the proxy needs it and must not carry every course's meanings with it. */
export const COURSE_COOKIE = "heidi-course";

export function courseUrl(url: string, course: CourseId): string {
  const at = new URL(url);
  at.searchParams.set(LEARN_PARAM, course);
  return at.toString();
}

/** The course a link asks for, when it is one a visitor may open; null otherwise. */
export function linkedCourse(params: URLSearchParams): CourseId | null {
  const id = params.get(LEARN_PARAM);
  const course = id ? courseById(id) : undefined;
  return course && offered(course) ? course.id : null;
}
