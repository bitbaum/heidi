import { VARIETY } from "../../variety/active.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { WRITING_LESSONS, writingPool, writingReading, type WritingPoint } from "./writing.ts";
import type { PracticeItem } from "../practice/types.ts";

/** Each writing lesson's questions in the course this build teaches; empty where its pack has no written conventions. */
export function writingPoolFor(id: string): PracticeItem[] {
  const lesson = WRITING_LESSONS.find((l) => l.id === id);
  return lesson ? writingPool(lesson, PACK_ITEMS) : [];
}

/** Each writing lesson's reading in the course this build teaches. */
export function writingReadingFor(id: string): WritingPoint[] {
  const lesson = WRITING_LESSONS.find((l) => l.id === id);
  return lesson && VARIETY.writtenConventions ? writingReading(lesson, VARIETY.writtenConventions) : [];
}
