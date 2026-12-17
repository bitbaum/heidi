import type { CourseData } from "../../course/data.ts";
import { WRITING_LESSONS, writingPool, writingReading, type WritingPoint } from "./writing.ts";
import type { PracticeItem } from "../practice/types.ts";

/**
 * Each writing lesson's questions in a course (`courseData`): empty where its
 * pack has no written conventions, so a course without them shows no writing
 * path rather than an empty one.
 */
export function writingPoolFor(id: string, course: Pick<CourseData, "bank">): PracticeItem[] {
  const lesson = WRITING_LESSONS.find((l) => l.id === id);
  return lesson ? writingPool(lesson, course.bank.items) : [];
}

/** Each writing lesson's reading in a course. */
export function writingReadingFor(id: string, course: Pick<CourseData, "pack">): WritingPoint[] {
  const lesson = WRITING_LESSONS.find((l) => l.id === id);
  const written = course.pack.writtenConventions;
  return lesson && written ? writingReading(lesson, written) : [];
}
