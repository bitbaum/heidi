import { cache } from "react";
import { cookies } from "next/headers";
import { accessCourse, COURSE_COOKIE, type CourseAccess } from "./choice.ts";
import { PREVIEW_COOKIE } from "./preview-pass.ts";
import { previewAccess } from "./route.ts";
import { courseData, type CourseData } from "./data.ts";
import { courseDictionary } from "./words.ts";
import type { Dictionary } from "../i18n/index.ts";
import type { Locale } from "../i18n/locales.ts";
import type { Course } from "./registry.ts";

/**
 * What the request being rendered may choose from (`courseAccess`): the
 * server's switches, or every course for a device with a valid preview pass
 * (`preview-pass.ts`). Once per request (`cache`).
 *
 * It reads a cookie whatever the switches say, which makes a page dynamic.
 * Every page under the locale layout already is (the account control waits
 * for the request, `account-control.tsx`), so this makes no static page
 * dynamic; the sitemap and robots never call it (`seo.test.ts`).
 */
export const requestAccess = cache(async (): Promise<CourseAccess> => previewAccess((await cookies()).get(PREVIEW_COOKIE)?.value));

/**
 * The course of the request being rendered: the learner's stored choice
 * (the `heidi-course` cookie) when the request may choose (`requestAccess`)
 * and the choice names a course it may choose, else `ACTIVE_COURSE`.
 * Without a pass and with `HEIDI_MULTI_COURSE` off, the cookie decides nothing.
 */
export const requestCourse = cache(async (): Promise<Course> => {
  const access = await requestAccess();
  return accessCourse(access, (await cookies()).get(COURSE_COOKIE)?.value);
});

/**
 * The data of the request's course, for a server page.
 */
export async function pageCourseData(): Promise<CourseData> {
  return courseData((await requestCourse()).id);
}

/**
 * The dictionary of the request's course, for a server page: its name filled
 * in and its own scene titles (`words.ts`). With the switch off, the
 * deployment's own, as `getDictionary` gives it.
 */
export async function pageDictionary(locale: Locale): Promise<Dictionary> {
  const data = await pageCourseData();
  return courseDictionary(locale, data.course, data.situations);
}

/** Whether this device already says which course it is in. One that does not may be told by a seat (`orgs/start.ts`). */
export async function deviceNamesCourse(): Promise<boolean> {
  return (await cookies()).has(COURSE_COOKIE);
}
