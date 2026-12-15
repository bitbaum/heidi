import { ACTIVE_COURSE, COURSE_PAIRS, COURSES, courseById, type Course, type CourseId } from "./registry.ts";

/** What the choice is kept in: `localStorage` in the browser, a map in a test. */
export type ChoiceStorage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/**
 * WHICH COURSE A LEARNER IS IN, AND THE OPTIONAL SECOND ONE (A06, A13).
 *
 * Today a deployment serves one course (`ACTIVE_COURSE`, scale audit blocker
 * #5). Behind `HEIDI_MULTI_COURSE` (off by default) the course of a request
 * comes from the learner's stored choice instead, checked against the courses
 * this build ships; with the switch off nothing here changes what anybody
 * sees, and a stored choice naming another course is ignored.
 *
 * DO NOT SWITCH IT ON before the progress contract step is live on the box
 * (`docs/plumbing-architecture.md` §3, "Progress keyed by course"): until
 * then one device holds one row per record kind, and a second course's sync
 * would collide with the first's.
 *
 * THE PAIRED PATH (A13). «Learn another language alongside this one» is a
 * learning-path setting, off by default and never asked in onboarding.
 * Turning it on adds the second course to what is suggested; turning it off
 * returns suggestions to the first course at once. Neither touches progress:
 * every course's records are stored under that course
 * (`browser/course-store.ts`, `progress_devices.course`), so on, off and on
 * again resumes both where they were. Home still suggests ONE next activity,
 * and it says which course it is in.
 */

/** The environment switch. Server-side only; the browser is told by the page. */
export const MULTI_COURSE_FLAG = "HEIDI_MULTI_COURSE";

export function multiCourse(env: Readonly<Record<string, string | undefined>> = process.env): boolean {
  const value = env[MULTI_COURSE_FLAG]?.trim().toLowerCase();
  return value === "1" || value === "true" || value === "on";
}

/** The device store the choice is kept in: about the person, not a course. */
export const CHOICE_KEY = "heidi.course.choice.v1";

/** The cookie that carries the choice to the server, so a page renders the right course on the first request. */
export const COURSE_COOKIE = "heidi-course";

export type CourseChoice = {
  /** The course a lesson view is in unless the paired one is suggested. */
  primary: CourseId;
  /** The course learnt alongside it, and whether that is on. Kept when off, so on again resumes it. */
  paired: { course: CourseId; on: boolean } | null;
  at: string;
};

/** The pairs that may be learnt together: the registry's (`COURSE_PAIRS`). */
export const PAIRS = COURSE_PAIRS;

/** Courses a learner may choose: with the switch off, only the deployment's own. */
export function selectableCourses(multi: boolean, courses: readonly Course[] = COURSES): readonly Course[] {
  return multi ? courses : [ACTIVE_COURSE];
}

/**
 * The course of a request: the stored choice when the switch is on and it
 * names a course this build ships, otherwise the deployment's own. Never
 * throws and never returns a course the build cannot serve.
 */
export function resolveCourse(stored: unknown, multi: boolean, courses: readonly Course[] = COURSES): Course {
  if (!multi) return ACTIVE_COURSE;
  const id = typeof stored === "string" ? stored.trim() : null;
  return (id && courses.find((c) => c.id === id)) || ACTIVE_COURSE;
}

/** The cookie line that tells the server which course a page is in (`resolveCourse`): a year, the whole site. */
export function courseCookieLine(course: CourseId): string {
  return `${COURSE_COOKIE}=${encodeURIComponent(course)}; path=/; max-age=31536000; samesite=lax`;
}

/** Browser only: remember the course for the server's next render. */
export function rememberCourse(course: CourseId): void {
  document.cookie = courseCookieLine(course);
}

/** The cookie value in a `Cookie` header, or null. */
export function courseCookieOf(header: string | null): string | null {
  for (const part of (header ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COURSE_COOKIE) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** The second course offered beside `primary`, when a pair exists and both are shipped. */
export function pairFor(primary: CourseId, courses: readonly Course[] = COURSES): Course | undefined {
  const ids = new Set(courses.map((c) => c.id));
  for (const [a, b] of PAIRS) {
    if (a === primary && ids.has(b)) return courses.find((c) => c.id === b);
    if (b === primary && ids.has(a)) return courses.find((c) => c.id === a);
  }
  return undefined;
}

export function initialChoice(primary: CourseId = ACTIVE_COURSE.id, now = new Date()): CourseChoice {
  return { primary, paired: null, at: now.toISOString() };
}

/** Turn the paired path on or off. Off keeps which course it was, so on again is the same course. */
export function withPaired(choice: CourseChoice, on: boolean, now = new Date(), courses: readonly Course[] = COURSES): CourseChoice {
  const pair = choice.paired?.course ?? pairFor(choice.primary, courses)?.id;
  if (!pair) return choice;
  return { ...choice, paired: { course: pair, on }, at: now.toISOString() };
}

/** Choose another first course. A paired course that is now the first one is dropped. */
export function withPrimary(choice: CourseChoice, primary: CourseId, now = new Date()): CourseChoice {
  const paired = choice.paired && choice.paired.course !== primary ? choice.paired : null;
  return { primary, paired, at: now.toISOString() };
}

/** The courses suggestions are drawn from: the first, and the paired one while it is on. */
export function activeCourses(choice: CourseChoice): CourseId[] {
  return choice.paired?.on ? [choice.primary, choice.paired.course] : [choice.primary];
}

export function decodeChoice(raw: string, courses: readonly Course[] = COURSES): CourseChoice | null {
  try {
    const v = JSON.parse(raw) as Partial<CourseChoice>;
    if (!v || typeof v !== "object" || !courseById(v.primary) || typeof v.at !== "string") return null;
    if (!courses.some((c) => c.id === v.primary)) return null;
    const p = v.paired as CourseChoice["paired"] | undefined;
    const paired = p && typeof p === "object" && courses.some((c) => c.id === p.course) && typeof p.on === "boolean" && p.course !== v.primary ? { course: p.course, on: p.on } : null;
    return { primary: v.primary as CourseId, paired, at: v.at };
  } catch {
    return null;
  }
}

export function readChoice(storage: ChoiceStorage, courses: readonly Course[] = COURSES): CourseChoice {
  let raw: string | null = null;
  try {
    raw = storage.getItem(CHOICE_KEY);
  } catch {
    // Private mode or blocked site data: the deployment's own course, nothing paired.
  }
  return (raw && decodeChoice(raw, courses)) || initialChoice();
}

export function writeChoice(storage: ChoiceStorage, choice: CourseChoice): void {
  try {
    storage.setItem(CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // As above: the choice holds for this page and is asked again next time.
  }
}

/** A suggested activity, always labelled with the course it is in. */
export type Suggestion<T> = { course: CourseId; activity: T };

/**
 * THE ONE NEXT ACTIVITY. Each active course offers at most one candidate;
 * the one picked is from the course practised least recently (never practised
 * first), the first course on a tie. With the paired path off this is the
 * first course's candidate and nothing else.
 */
export function nextActivity<T>(
  choice: CourseChoice,
  candidates: Readonly<Record<CourseId, T | undefined>>,
  lastPractised: Readonly<Record<CourseId, string | undefined>> = {},
): Suggestion<T> | null {
  const offered = activeCourses(choice).flatMap((course) => {
    const activity = candidates[course];
    return activity === undefined ? [] : [{ course, activity }];
  });
  if (offered.length === 0) return null;
  const when = (course: CourseId) => (lastPractised[course] ? Date.parse(lastPractised[course]!) : -Infinity);
  return offered.reduce((best, next) => (when(next.course) < when(best.course) ? next : best));
}
