import { decodeReadingLog } from "../domain/reading/progress.ts";
import { createCourseStore } from "./course-store.ts";

/**
 * Which texts this learner has read, in this browser, per course
 * (`lib/domain/reading/progress.ts`). Listed on the privacy page as
 * `readingLog`.
 */
export const readingStore = createCourseStore("reading", decodeReadingLog);
