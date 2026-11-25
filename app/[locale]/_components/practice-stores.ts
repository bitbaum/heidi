import { createCourseStore } from "@/lib/browser/course-store";
import { decodeDifficulty } from "@/lib/domain/practice/difficulty";
import { decodeHistory } from "@/lib/domain/practice/history";
import { decodeMemory } from "@/lib/domain/practice/memory";
import { decodeModel } from "@/lib/domain/practice/model";
import { decodeSaved } from "@/lib/domain/practice/resume";
import { decodeSavedTest } from "@/lib/domain/practice/test-run";

/**
 * The practice stores, created ONCE.
 *
 * WHY THEY LEFT THE SESSION COMPONENT. `createBrowserStore` returns an object
 * carrying its own subscriber list, so two modules that each create one for
 * the same key get two stores over one piece of storage — and a write through
 * the first notifies nobody subscribed to the second. The symptom would be the
 * focus panel showing yesterday's weak topics until a reload, which looks like
 * a caching bug and is actually two objects.
 *
 * So they are module-level here and imported, which is the one arrangement
 * that cannot go wrong.
 */
export const historyStore = createCourseStore("history", decodeHistory);

/**
 * What this learner keeps getting wrong.
 *
 * Declared on the privacy page and deletable from settings, because it is the
 * most personal thing the product holds: a record of what a particular person
 * cannot yet understand. It never leaves the browser.
 */
export const modelStore = createCourseStore("model", decodeModel);

/** When each question is due again — see `memory.ts`. Declared and deletable like the model. */
export const memoryStore = createCourseStore("memory", decodeMemory);

/** The sitting in progress, so closing the screen does not lose it — see `resume.ts`. */
export const sessionStore = createCourseStore("session", decodeSaved);

/** The test in progress, for the same reason — see `test-run.ts`. */
export const testStore = createCourseStore("test", decodeSavedTest);

/** The learner's own setting for how hard new questions are. This device only. */
export const difficultyStore = createCourseStore("difficulty", decodeDifficulty);
