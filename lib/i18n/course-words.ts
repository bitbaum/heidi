import type { Course } from "../course/registry.ts";
import { JOINED } from "./dictionaries/joined.ts";

/**
 * The course's name inside the interface's sentences.
 *
 * WHY. «Welches davon ist Züridütsch?» was written into seven dictionaries
 * about eighty times each, so a Bernese course would have asked a Bernese
 * learner which option was Zurich German. The dictionaries now say
 * `{variety}` and `{varietyIn}` (and, where a language declines, the forms
 * its course names declare: `{varietyPrep}`, `{theVariety}` …), each also
 * capitalised for the start of a sentence (`{Variety}`), and the active
 * course fills them once per locale, here.
 */
export type CourseWords = Readonly<Record<string, string>>;

const capital = (s: string, locale: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export function courseWords(course: Pick<Course, "names">, locale: string): CourseWords {
  const names = course.names[locale] ?? course.names.en;
  const base: Record<string, string> = { variety: names.name, varietyIn: names.in, ...(names.forms ?? {}) };
  const out: Record<string, string> = { ...base };
  for (const [k, v] of Object.entries(base)) out[capital(k, "en")] = capital(v, locale);
  // «Combien de anglais»: before a vowel French joins the small word to the name.
  if (/^[aeiouhéè]/i.test(names.name))
    for (const [small, joined] of Object.entries(JOINED[locale] ?? {})) {
      out[`${small} variety`] = joined + names.name;
      out[`${capital(small, locale)} variety`] = capital(joined, locale) + names.name;
    }
  return out;
}

/** «and» between the last two of a list. Written out: a browser without Romansh data would join it in another language than the server did. */
const AND: Readonly<Record<string, string>> = { de: "und", gsw: "und", fr: "et", it: "e", rm: "e", en: "and", ru: "и" };

/**
 * Which courses are open and which are being written, named for a locale:
 * `{openCourses}` and `{nextCourses}`. Seven dictionaries used to type both
 * lists in five places each, so opening a course meant finding thirty-five
 * sentences, and one of them (Swiss German) had already missed English.
 * Now the list of courses (`course/registry.ts`) is the only place.
 */
export function courseListWords(courses: readonly Pick<Course, "names" | "status">[], locale: string): CourseWords {
  const list = (building: boolean) => {
    const names = courses.filter((c) => (c.status === "building") === building).map((c) => (c.names[locale] ?? c.names.en).name);
    const last = names.pop() ?? "";
    // Romansh says «ed» before a vowel.
    const and = locale === "rm" && /^[aeiou]/i.test(last) ? "ed" : (AND[locale] ?? AND.en!);
    return names.length ? `${names.join(", ")} ${and} ${last}` : last;
  };
  return { openCourses: list(false), nextCourses: list(true) };
}

/** Every token a dictionary string can hold. */
export const COURSE_TOKEN = /\{([vV]ariety\w*|[tT]heVariety\w*|[oO]fTheVariety\w*|openCourses|nextCourses)\}/g;

/** A token with the small word in front of it, which some names swallow (`JOINED`). */
const TOKEN_AFTER_WORD = new RegExp(`(?:(?<!\\p{L})(\\p{L}{2,3}) )?${COURSE_TOKEN.source}`, "gu");

/**
 * Every string of a dictionary with the course tokens filled; everything else
 * untouched. A part with no token comes back as the SAME object, so parts two
 * dictionaries share (Swiss German's mail is the German mail) stay shared.
 */
export function withCourse<T>(value: T, words: CourseWords): T {
  if (typeof value === "string")
    return (value.includes("{") ? value.replace(TOKEN_AFTER_WORD, (whole, small: string | undefined, k: string) => (small && words[`${small} ${k}`]) || `${small ? `${small} ` : ""}${words[k] ?? `{${k}}`}`) : value) as T;
  if (Array.isArray(value)) {
    const out = value.map((v) => withCourse(v, words));
    return (out.every((v, i) => v === value[i]) ? value : out) as T;
  }
  if (value && typeof value === "object") {
    if (Object.getPrototypeOf(value) !== Object.prototype) return value;
    let changed = false;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = withCourse(v, words);
      if (out[k] !== v) changed = true;
    }
    return (changed ? out : value) as T;
  }
  return value;
}

/**
 * `base` with `own` laid over it: each string `own` holds replaces the one at
 * the same place, everything else is `base`'s. A part `own` does not touch
 * comes back as the SAME object, like `withCourse`, so the filled
 * dictionaries still share what they do not change. A course's own words
 * (`dictionaries/course-text.ts`) go over the shared ones this way.
 *
 * A list is laid over element by element, so a course can give the chat's
 * example messages in its own language and keep the shared «write it for
 * me» request between them (`{}` leaves an element as it is).
 */
export function overlay<T>(base: T, own: unknown): T {
  if (own === undefined) return base;
  if (typeof base === "string" || typeof own === "string") return (typeof own === "string" ? own : base) as T;
  if (!base || typeof base !== "object" || !own || typeof own !== "object") return base;
  if (Array.isArray(base)) {
    const list = base.map((element, i) => overlay(element, (own as Record<string, unknown>)[i]));
    return (list.every((element, i) => element === base[i]) ? base : list) as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  let changed = false;
  for (const [k, v] of Object.entries(own)) {
    out[k] = overlay((base as Record<string, unknown>)[k], v);
    if (out[k] !== (base as Record<string, unknown>)[k]) changed = true;
  }
  return (changed ? out : base) as T;
}

const isPlain = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Two sets of a course's own words as one: `b`'s over `a`'s, key by key, and
 * a key only one of them has is kept (`overlay` keeps only what its base
 * has). A list is `b`'s whole. How a course's own sentences are laid over the
 * words it shares with its kind (`course-text-from-zero.ts`,
 * `course-text-dialect.ts`).
 */
export function merged<T extends object>(a: T, b: T | undefined): T {
  if (!b) return a;
  const out: Record<string, unknown> = { ...(a as Record<string, unknown>) };
  for (const [key, value] of Object.entries(b)) out[key] = isPlain(value) && isPlain(out[key]) ? merged(out[key] as object, value) : value;
  return out as T;
}
