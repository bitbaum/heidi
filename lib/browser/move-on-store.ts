import { createBrowserStore } from "./store.ts";
import { decodeMoveOn } from "../domain/practice/move-on.ts";

/**
 * Whether a right answer moves on by itself (`move-on.ts`): the learner's own
 * setting, from the sheet behind the sliders at the top of a sitting or a
 * run. About the PERSON, not a course — how fast somebody likes to read is
 * the same in every language — so it is one key, not a course envelope.
 * This device only; declared on the privacy page.
 */
export const moveOnStore = createBrowserStore("heidi.practice.move-on.v1", decodeMoveOn);
