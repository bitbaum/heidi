"use client";

import { displayFor, type DisplayVariety } from "@/lib/variety/display";
import { domainsFor, scenesFor, type DisplayDomain, type DisplayScene } from "@/lib/situations/display";
import { useCourse } from "./course-provider";

/**
 * The page's course as a client component may see it (A06).
 *
 * A client component used to import `DISPLAY` and `SCENES`: module constants
 * of the deployment's course. With `HEIDI_MULTI_COURSE` on, the server then
 * rendered the default course's tags and words, and the browser rendered the
 * learner's — `lang="gsw-u-sd-chzh"` on a French line until hydration, and a
 * mismatch React does not repair for attributes. These read the course the
 * layout provides (`CourseProvider`), so the server's render and the
 * browser's are the same course. Each projection is built once per course and
 * kept (`displayFor`, `scenesFor`), so calling these on every render costs a
 * map lookup.
 *
 * A server component cannot call a hook: it reads `pageCourseData()`.
 */
export function useDisplay(): DisplayVariety {
  return displayFor(useCourse());
}

export function useScenes(): readonly DisplayScene[] {
  return scenesFor(useCourse());
}

export function useDomains(): readonly DisplayDomain[] {
  return domainsFor(useCourse());
}
