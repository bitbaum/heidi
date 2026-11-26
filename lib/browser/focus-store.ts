import { createCourseStore } from "./course-store.ts";
import { decodeFocus } from "../domain/practice/focus.ts";

/** "Meine Situationen", created ONCE (see `practice-stores.ts`). Device-only; on the privacy page. */
export const focusStore = createCourseStore("focus", decodeFocus);
