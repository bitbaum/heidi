"use client";

import { createContext, useContext } from "react";
import { courseById, type Course, type CourseId } from "@/lib/course/registry";
import { currentCourse } from "@/lib/course/current";

/**
 * The course the page is in, for client components (A06).
 *
 * The layout provides the request's course id; a component reads it with
 * `useCourse()` instead of importing `ACTIVE_COURSE`, so the server's render
 * and the browser's agree on it. Outside a provider (a test, a component
 * rendered alone) it is the page's course as the browser knows it
 * (`course/current.ts`), which with the switch off is the deployment's own.
 *
 * Only the id travels: the pack never reaches a client bundle through here
 * (`variety/display.test.ts`).
 */
const CourseContext = createContext<CourseId | null>(null);

export function CourseProvider({ course, children }: { course: CourseId; children: React.ReactNode }) {
  return <CourseContext.Provider value={course}>{children}</CourseContext.Provider>;
}

export function useCourse(): Course {
  return courseById(useContext(CourseContext)) ?? currentCourse();
}
