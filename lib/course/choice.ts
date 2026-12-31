import { fill } from "../i18n/fill.ts";
import { LOCALE_TAGS, READ_IN, isLocale } from "../i18n/locales.ts";
import { COURSE_COOKIE } from "./link.ts";
import { readIn, writtenIn } from "./read-in.ts";
import { ACTIVE_COURSE, COURSE_PAIRS, COURSES, courseById, offered, type Course, type CourseId } from "./registry.ts";

/** What the choice is kept in: `localStorage` in the browser, a map in a test. */
export type ChoiceStorage = { getItem(key: string): string | null; setItem(key: string, value: string): void };

/**
 * WHICH COURSE A LEARNER IS IN, AND THE OPTIONAL SECOND ONE (A06, A13).
 *
 * Today a deployment serves one course (`ACTIVE_COURSE`, scale audit blocker
 * #5). With `HEIDI_MULTI_COURSE` (on by default since 2026-12-24) the course of a request
 * comes from the learner's stored choice instead, checked against the courses
 * this build ships; with the switch off nothing here changes what anybody
 * sees, and a stored choice naming another course is ignored. An admin's
 * device with a preview pass is the one exception (`courseAccess`).
 *
 * The switch and the pass needed the progress contract step live on the box
 * (`docs/plumbing-architecture.md` §3, "Progress keyed by course"): before
 * it one device held one row per record kind, and a second course's sync
 * would have collided with the first's. It is: `0065_course_keys.sql`
 * (#525) is in the live build (`/api/health`: c630620, schema ok, 2026-12-17).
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

/**
 * ON unless a deployment says no (`0`, `false`, `off`). It was off unless
 * said yes while one course was offered; with a second one offered
 * (2026-12-24) a learner needs the menu to reach it.
 */
export function multiCourse(env: Readonly<Record<string, string | undefined>> = process.env): boolean {
  const value = env[MULTI_COURSE_FLAG]?.trim().toLowerCase();
  return !(value === "0" || value === "false" || value === "off");
}

/** The device store the choice is kept in: about the person, not a course. */
export const CHOICE_KEY = "heidi.course.choice.v1";

/** The cookie that carries the choice to the server, so a page renders the right course on the first request. */
export { COURSE_COOKIE };

export type CourseChoice = {
  /** The course a lesson view is in unless the paired one is suggested. */
  primary: CourseId;
  /** The course learnt alongside it, and whether that is on. Kept when off, so on again resumes it. */
  paired: { course: CourseId; on: boolean } | null;
  at: string;
};

/** The pairs that may be learnt together: the registry's (`COURSE_PAIRS`). */
export const PAIRS = COURSE_PAIRS;

/**
 * The courses still being written that this deployment offers anyway, to the
 * people who look at them before learners do: a comma-separated list of ids
 * (`HEIDI_COURSES_PREVIEW=de-ch,fr-ch`). Server-side only. Unset offers none.
 */
export const PREVIEW_FLAG = "HEIDI_COURSES_PREVIEW";

export function previewCourses(env: Readonly<Record<string, string | undefined>> = process.env): ReadonlySet<CourseId> {
  return new Set((env[PREVIEW_FLAG] ?? "").split(",").map((id) => id.trim()).filter(Boolean));
}

/**
 * Courses a learner may choose: with the switch off, only the deployment's
 * own; on, every live course, the `building` ones the preview list names,
 * and always the deployment's own (it is what a request without a choice is in).
 */
export function selectableCourses(
  multi: boolean,
  courses: readonly Course[] = COURSES,
  preview: ReadonlySet<CourseId> = previewCourses(),
): readonly Course[] {
  if (!multi) return [ACTIVE_COURSE];
  return courses.filter((c) => c.id === ACTIVE_COURSE.id || offered(c) || preview.has(c.id));
}

/**
 * What one request may choose from: whether it has a course menu at all
 * (`multi`) and which courses the menu, the cookie and the API accept.
 *
 * The server's switches decide it for everybody (`multiCourse`,
 * `previewCourses`). A valid preview pass (`preview-pass.ts`, an admin's
 * device) decides it for that request alone: a menu, and every registered
 * course in it, the ones still being written included. Without a pass this
 * is exactly what the switches alone gave before the pass existed.
 */
export type CourseAccess = {
  multi: boolean;
  courses: readonly Course[];
  /** Whether a preview pass decided it: settings shows the admin their switch as on. */
  pass: boolean;
};

export function courseAccess(
  pass: boolean,
  env: Readonly<Record<string, string | undefined>> = process.env,
  courses: readonly Course[] = COURSES,
): CourseAccess {
  if (pass) return { multi: true, courses, pass };
  const multi = multiCourse(env);
  return { multi, courses: selectableCourses(multi, courses, previewCourses(env)), pass };
}

/** The course a request with this access is in, given its `heidi-course` cookie: `resolveCourse` over what it may choose. */
export function accessCourse(access: CourseAccess, stored: unknown): Course {
  return access.multi ? resolveCourse(stored, true, access.courses) : resolveCourse(null, false);
}

/**
 * A course as a menu lists it: its name in the interface language,
 * capitalised, the shorter name the header's button shows (`shortName`),
 * whether it is a preview, and what it is explained in for this reader.
 */
export type CourseOption = { id: CourseId; name: string; short: string; preview?: boolean; explained: Explained };

/**
 * What a course is explained in, for a reader of one site language
 * (`read-in.ts`): the language's name in the reader's own («немецкий»), and
 * whether it is the reader's own. `written`: where it is not, the site
 * languages the course is written in, the way out a screen offers.
 * `taught`: the site is read in the very language the course teaches (the
 * German site, Standard German from zero), where «not in your language yet»
 * would be untrue: a course is never explained in the language it teaches.
 * `fromStart`: such a course begins at nothing (`entry: "zero"` in the
 * registry), which is why it is explained in another language, and what a
 * screen says first (`explainedLine`).
 */
export type Explained = { language: string; own: boolean; written: readonly string[]; taught: boolean; fromStart: boolean };

/** A language's name in a site language («немецкий», «Deutsch»), as that language writes it. Server-side: a menu is handed the result. */
export function languageNameIn(code: string, locale: string): string {
  try {
    return new Intl.DisplayNames([(LOCALE_TAGS as Readonly<Record<string, string>>)[locale] ?? locale], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function explainedTo(course: CourseId, locale: string): Explained {
  const { language, own } = readIn(course, locale);
  const found = courseById(course);
  const teaches = found?.pack.split("-")[0]?.toLowerCase();
  const taught = !own && teaches !== undefined && (teaches === locale || (READ_IN as Readonly<Record<string, string>>)[locale] === teaches);
  return {
    language: languageNameIn(language, locale),
    own,
    written: own ? [] : writtenIn(course).filter((l) => isLocale(l) && l !== locale),
    taught,
    fromStart: taught && found?.entry === "zero",
  };
}

/**
 * THE ONE LINE UNDER A COURSE THAT IS NOT EXPLAINED IN THE READER'S LANGUAGE:
 * «Explanations: German». Every menu, sheet and note prints this and nothing
 * of its own, so no two of them can say different things about one course.
 *
 * A course read in the very language it teaches says its reason first:
 * «From the start · Explanations: English». Bare, «Explanations: English»
 * under «Swiss Standard German» on the German site read as a fault to a
 * careful reader (2026-12-29): it stands straight under the sentence that
 * says explanations come in the language of the site, and nothing said that
 * this course is for somebody who does not read German yet.
 */
export function explainedLine(explained: Pick<Explained, "language" | "fromStart">, t: { explainedIn: string; fromStart: string }): string {
  const line = fill(t.explainedIn, { language: explained.language });
  return explained.fromStart ? `${t.fromStart} · ${line}` : line;
}

const capitalised = (name: string, locale: string) => name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);

export function courseName(course: Course, locale: string): string {
  return capitalised((course.names[locale] ?? course.names.en).name, locale);
}

/**
 * The course as the header's switcher names it, where a long name ran the
 * header past the edge («Français de Suisse romande» beside the menu and the
 * account, 94px over at 1280 on every /fr page): its `short` name, else its
 * name. The full name stays in the list and in the button's label.
 */
export function shortName(course: Course, locale: string): string {
  const names = course.names[locale] ?? course.names.en;
  return capitalised(names.short ?? names.name, locale);
}

/**
 * What a course menu offers (the header, onboarding, settings): nothing at
 * all with the switch off or with one course to choose from, so a one-course
 * site draws no menu.
 */
export function courseOptions(locale: string, multi: boolean, courses: readonly Course[] = selectableCourses(multi)): CourseOption[] {
  if (!multi || courses.length < 2) return [];
  return courses.map((c) => ({ id: c.id, name: courseName(c, locale), short: shortName(c, locale), ...(offered(c) ? {} : { preview: true }), explained: explainedTo(c.id, locale) }));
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

/**
 * Browser only: make `course` the learner's course and show the page in it.
 *
 * Kept on the device (`writeChoice`), sent to the server (`rememberCourse`),
 * then the page is loaded again rather than refreshed: the course-keyed
 * stores and the values built from the pack are made when a page's code
 * loads (`course/current.ts`), so a new course needs new ones. Progress is
 * per course, so the course left keeps everything it had.
 */
export function switchCourse(course: CourseId, storage: ChoiceStorage = window.localStorage, reload: () => void = () => window.location.reload()): void {
  writeChoice(storage, withPrimary(readChoice(storage), course));
  rememberCourse(course);
  reload();
}

/**
 * Whether the learner has ever chosen a course on this device: onboarding asks
 * once (`CourseAsk`). `cookies`: a cookie that names a course counts too (a
 * link, a team's invitation, a cleared storage): the server is serving that
 * course, so nobody is asked again.
 */
export function hasChosen(storage: ChoiceStorage, cookies: string | null = null): boolean {
  if (courseCookieOf(cookies) !== null) return true;
  try {
    return storage.getItem(CHOICE_KEY) !== null;
  } catch {
    return true;
  }
}

/**
 * A cookie's value in a `Cookie` header, or null. A value that does not
 * decode is no value: a request with `heidi-course=%` is in the
 * deployment's own course, not a 500.
 */
export function cookieOf(header: string | null, name: string): string | null {
  for (const part of (header ?? "").split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key !== name) continue;
    try {
      return decodeURIComponent(rest.join("="));
    } catch {
      return null;
    }
  }
  return null;
}

/** The course cookie's value in a `Cookie` header, or null. */
export function courseCookieOf(header: string | null): string | null {
  return cookieOf(header, COURSE_COOKIE);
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
