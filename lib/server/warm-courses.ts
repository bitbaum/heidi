import { COURSE_COOKIE, multiCourse, selectableCourses } from "../course/choice.ts";
import type { CourseId } from "../course/registry.ts";

/**
 * Every course ready before the first visitor asks for it.
 *
 * A course's question bank takes seconds to build and is built when a request
 * first needs it (`course/data.ts`). So after every release somebody waited:
 * 12 s and 9 s for the first High German page (measured live, 2026-12-24),
 * a quarter of a second for everybody after them.
 *
 * THE APP ASKS ITSELF, over HTTP, right after it starts. Calling `courseData`
 * from here would not do: this file is bundled apart from the pages, and what
 * it built could be a copy no page reads. One request at a time, so a visitor
 * who arrives meanwhile is served between two of them. Nothing depends on it:
 * a page that fails to warm is built on demand, as before.
 */
export const WARM_PAGES = ["/en/situations", "/en/practice"] as const;

export async function warmCourses(
  base: string,
  courses: readonly CourseId[],
  { fetcher = fetch, log = console.log }: { fetcher?: typeof fetch; log?: (line: string) => void } = {},
): Promise<void> {
  for (const course of courses) {
    const from = Date.now();
    let ready = 0;
    for (const page of WARM_PAGES) {
      try {
        const response = await fetcher(`${base}${page}`, { headers: { cookie: `${COURSE_COOKIE}=${encodeURIComponent(course)}` }, redirect: "manual", signal: AbortSignal.timeout(60_000) });
        // Read to the end: a page streams, and its last part may be the slow one.
        await response.arrayBuffer();
        if (response.ok) ready += 1;
      } catch {
        // Built on demand instead.
      }
    }
    log(`[heidi/warm] ${course}: ${ready}/${WARM_PAGES.length} pages in ${Date.now() - from} ms`);
  }
}

/** Starts it once the server listens: `register()` runs before that, so a moment later. Production only. */
export function startWarming(env: Readonly<Record<string, string | undefined>> = process.env, delayMs = 500): ReturnType<typeof setTimeout> | null {
  if (env.NODE_ENV !== "production" || !env.PORT) return null;
  const timer = setTimeout(() => void warmCourses(`http://127.0.0.1:${env.PORT}`, selectableCourses(multiCourse()).map((course) => course.id)), delayMs);
  timer.unref();
  return timer;
}
