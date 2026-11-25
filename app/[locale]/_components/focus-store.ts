import { createCourseStore } from "@/lib/browser/course-store";
import { decodeFocus } from "@/lib/domain/practice/focus";

/** "Meine Situationen", created ONCE (see `practice-stores.ts`). Device-only; on the privacy page. */
export const focusStore = createCourseStore("focus", decodeFocus);
