import { cache } from "react";
import { cookies } from "next/headers";
import { COURSE_COOKIE, multiCourse, resolveCourse, selectableCourses } from "./choice.ts";
import { courseData, type CourseData } from "./data.ts";
import type { Course } from "./registry.ts";

/**
 * The course of the request being rendered: the learner's stored choice
 * (the `heidi-course` cookie) when `HEIDI_MULTI_COURSE` is on and the choice
 * names a course this deployment offers (`selectableCourses`: live, or
 * building and named by `HEIDI_COURSES_PREVIEW`), else `ACTIVE_COURSE`.
 * Once per request (`cache`). Reading the cookie makes a page dynamic, so a
 * static page must not call this while the flag is off: check `multiCourse()`
 * first and render the default course without it.
 */
export const requestCourse = cache(async (): Promise<Course> => {
  if (!multiCourse()) return resolveCourse(null, false);
  return resolveCourse((await cookies()).get(COURSE_COOKIE)?.value, true, selectableCourses(true));
});

/**
 * The data of the request's course, for a server page. With the switch off it
 * reads no cookie, so a static page stays static.
 */
export async function pageCourseData(): Promise<CourseData> {
  return courseData((await requestCourse()).id);
}
