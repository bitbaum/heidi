import { decodeReadingLog } from "../domain/reading/progress.ts";
import { decodeMine } from "../domain/reading/mine.ts";
import { createCourseStore } from "./course-store.ts";

/**
 * Which texts this learner has read, in this browser, per course
 * (`lib/domain/reading/progress.ts`). Listed on the privacy page as
 * `readingLog`.
 */
export const readingStore = createCourseStore("reading", decodeReadingLog);

/**
 * The texts Heidi wrote for this learner on request (`lib/domain/reading/mine.ts`),
 * newest first. Listed on the privacy page as `readingMine`.
 */
export const mineStore = createCourseStore("readingMine", decodeMine);
