import { decodeEvidence } from "../domain/mastery/evidence.ts";
import { createCourseStore } from "./course-store.ts";
import { decodeDifficulty } from "../domain/practice/difficulty.ts";
import { decodeHabit } from "../domain/practice/habit.ts";
import { decodeHistory } from "../domain/practice/history.ts";
import { decodeMemory } from "../domain/practice/memory.ts";
import { decodeModel } from "../domain/practice/model.ts";
import { decodeSaved } from "../domain/practice/resume.ts";
import { decodeSavedTest } from "../domain/practice/test-run.ts";
import { decodeStats } from "../domain/practice/stats.ts";
import { decodeRun } from "../domain/situations/run.ts";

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

/**
 * Every answer, counted per word or line — see `stats.ts`. Declared and
 * deletable like the model; with an account it travels in the progress sync.
 */
export const statsStore = createCourseStore("stats", decodeStats);

/** The sitting in progress, so closing the screen does not lose it — see `resume.ts`. */
export const sessionStore = createCourseStore("session", decodeSaved);

/** The test in progress, for the same reason — see `test-run.ts`. */
export const testStore = createCourseStore("test", decodeSavedTest);

/** The learner's own setting for how hard new questions are. This device only. */
export const difficultyStore = createCourseStore("difficulty", decodeDifficulty);

/** Choose or type: how the learner likes to answer (`habit.ts`). This device only. */
export const habitStore = createCourseStore("habit", decodeHabit);

/** What mastery reads beside the model: sittings per day and the hardest level answered right (`mastery/evidence.ts`). */
export const evidenceStore = createCourseStore("evidence", decodeEvidence);

/**
 * The guided run of a situation in progress (`lib/domain/situations/run.ts`).
 * One at a time, like the sitting: opening a run of another situation replaces
 * it. Only the place in the run; the answers are in `modelStore`.
 */
export const runStore = createCourseStore("run", decodeRun);
