import { DEFAULT_COURSE, type CourseId } from "./registry.ts";

/**
 * What the browser keeps, by course.
 *
 * Until courses existed, every store held one value and that value was about
 * Zurich German without saying so. A stored record now names its course:
 *
 *   { "v": 2, "courses": { "gsw-zh": <the value> } }
 *
 * WHY A NEW KEY AND NOT A NEW SHAPE UNDER THE OLD ONE. A tab opened before
 * this shipped keeps running the old code for as long as it stays open. Given
 * this envelope under its own key, the old learner-model decoder reads "no
 * progress" and the next answer writes that over everything. So the envelope
 * lives under a `.v2` key, the `.v1` key is left exactly where it is, and the
 * old value is read as the default course for as long as no `.v2` exists.
 * Nothing is rewritten in place and nothing is deleted by reading.
 *
 * Pure: strings in, values out. `lib/browser/course-store.ts` is the part
 * that touches storage.
 */

export const STORED_VERSION = 2;

export type ByCourse<T> = { v: typeof STORED_VERSION; courses: Readonly<Record<CourseId, T>> };

/** The shape a course id takes, so a key that is not one is never read as one. */
const COURSE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function empty<T>(): ByCourse<T> {
  return { v: STORED_VERSION, courses: {} };
}

/**
 * Read an envelope, or null when the string is not one.
 *
 * A course this build does not know is KEPT: a record written by a newer
 * build, or for a course that was later withdrawn, is still the learner's.
 */
export function decodeByCourse<T>(raw: string, decode: (raw: string) => T | null): ByCourse<T> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  const { v, courses } = parsed as { v?: unknown; courses?: unknown };
  if (v !== STORED_VERSION || !courses || typeof courses !== "object" || Array.isArray(courses)) return null;
  const out: Record<CourseId, T> = {};
  for (const [id, value] of Object.entries(courses as Record<string, unknown>)) {
    if (!COURSE_ID.test(id)) continue;
    const decoded = decode(JSON.stringify(value));
    if (decoded !== null) out[id] = decoded;
  }
  return { v: STORED_VERSION, courses: out };
}

/** A value stored before courses existed, read as what it always was. */
export function migrateLegacy<T>(raw: string, decode: (raw: string) => T | null): ByCourse<T> | null {
  const value = decode(raw);
  return value === null ? null : { v: STORED_VERSION, courses: { [DEFAULT_COURSE.id]: value } };
}

/**
 * THE ONE RULE for what a store holds: the envelope when there is a readable
 * one, otherwise the value from before courses, otherwise nothing.
 *
 * An unreadable envelope falls back to the old value rather than to nothing,
 * so damage to the new key can never cost more than what was added since.
 */
export function readStored<T>(
  current: string | null,
  legacy: string | null,
  decode: (raw: string) => T | null,
): ByCourse<T> {
  const now = current === null ? null : decodeByCourse(current, decode);
  if (now) return now;
  const before = legacy === null ? null : migrateLegacy(legacy, decode);
  return before ?? empty();
}

export function valueFor<T>(stored: ByCourse<T>, course: CourseId): T | null {
  return Object.hasOwn(stored.courses, course) ? stored.courses[course]! : null;
}

export function withCourse<T>(stored: ByCourse<T>, course: CourseId, value: T): ByCourse<T> {
  return { v: STORED_VERSION, courses: { ...stored.courses, [course]: value } };
}

export function withoutCourse<T>(stored: ByCourse<T>, course: CourseId): ByCourse<T> {
  const courses = Object.fromEntries(Object.entries(stored.courses).filter(([id]) => id !== course));
  return { v: STORED_VERSION, courses };
}

/**
 * Every browser store whose value belongs to a course, with the key it had
 * before courses existed.
 *
 * ONE LIST. The stores are created from it, the settings page's "delete" and
 * "export" reach the old key through it, and a test compares it with the
 * privacy page so a new device store has to be placed: here, or among the
 * stores that are about the person rather than a course.
 */
export const COURSE_STORES = {
  model: { key: "heidi.practice.model.v2", legacy: "heidi.practice.model.v1" },
  memory: { key: "heidi.practice.memory.v2", legacy: "heidi.practice.memory.v1" },
  history: { key: "heidi.practice.seen.v2", legacy: "heidi.practice.seen.v1" },
  session: { key: "heidi.practice.session.v2", legacy: "heidi.practice.session.v1" },
  saved: { key: "heidi.saved.v2", legacy: "heidi.saved.v1" },
  focus: { key: "heidi.focus.v2", legacy: "heidi.focus.v1" },
  others: { key: "heidi.sync.others.v2", legacy: "heidi.sync.others.v1" },
  // How well the learner knows this course's bridge language. Newer than
  // courses, so there is no older key to read.
  bridge: { key: "heidi.bridge.v2" },
  // Whether the learner asked for Standard German beside their own language on
  // a page with glosses (DHE-21). A store of its own, not a level of `bridge`:
  // that one was once written as «some» by choosing a gloss language, so a
  // stored «some» cannot be told from an explicit ask. Newer than courses.
  germanBridge: { key: "heidi.bridge.shown.v2" },
  // How hard the learner asked practice to be (`difficulty.ts`). Per course:
  // "harder" in one language says nothing about another. Newer than courses.
  difficulty: { key: "heidi.practice.difficulty.v2" },
  // Why the learner is learning this course, and whether the profile setup is
  // done (`lib/domain/profile/profile.ts`). Per course: a reason for one
  // language is not a reason for another. Newer than courses.
  profile: { key: "heidi.profile.v2" },
  // A test left half way (`lib/domain/practice/test-run.ts`): which questions,
  // what was answered, when its clock runs out. Per course, like the sitting
  // in progress. Newer than courses.
  test: { key: "heidi.practice.test.v2" },
  // A guided run of one situation left half way (`lib/domain/situations/run.ts`):
  // which steps, how far, what each came to. Per course: a situation belongs to
  // the language it is said in. Newer than courses.
  run: { key: "heidi.situation.run.v2" },
  // Per word or line: how often asked, right, typed, how long, and the last
  // wrong answer (`lib/domain/practice/stats.ts`). Per course, like the model
  // it sits beside. Newer than courses.
  stats: { key: "heidi.practice.stats.v2" },
  // Which texts the learner has read, how many of each one's questions were
  // right and when it is worth reading again (`lib/domain/reading/progress.ts`).
  // Per course: a text is in the language it teaches. Newer than courses.
  reading: { key: "heidi.reading.v2" },
  // The last texts Heidi wrote for this learner on request, with their word
  // meanings and questions, so the feed can offer them again
  // (`lib/domain/reading/mine.ts`). The newest twelve.
  readingMine: { key: "heidi.reading.mine.v2" },
  // Choose or type (`lib/domain/practice/habit.ts`). Per course, like the
  // difficulty beside it. Newer than courses.
  habit: { key: "heidi.practice.habit.v2" },
  // Per area: the days practised with how many first answers and misses, and
  // the hardest level answered right per question kind
  // (`lib/domain/mastery/evidence.ts`). What the mastery percentage reads
  // beside the model and the memory. Per course. Newer than courses.
  evidence: { key: "heidi.practice.evidence.v2" },
} as const satisfies Record<string, { key: string; legacy?: string }>;

export type CourseStoreName = keyof typeof COURSE_STORES;

/** The key a store had before courses, when it had one. */
export function legacyKeyOf(key: string): string | undefined {
  const store: { key: string; legacy?: string } | undefined = Object.values(COURSE_STORES).find((s) => s.key === key);
  return store?.legacy;
}
