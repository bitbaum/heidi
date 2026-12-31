import { de, type Dictionary } from "./dictionaries/de.ts";
import { en } from "./dictionaries/en.ts";
import { fr } from "./dictionaries/fr.ts";
import { gsw } from "./dictionaries/gsw.ts";
import { it } from "./dictionaries/it.ts";
import { rm } from "./dictionaries/rm.ts";
import { ru } from "./dictionaries/ru.ts";
import { DEFAULT_LOCALE, type Locale } from "./locales.ts";
import { COURSES, type Course } from "../course/registry.ts";
import { currentCourse } from "../course/current.ts";
import { courseListWords, courseWords, overlay, withCourse } from "./course-words.ts";
import { COURSE_TEXT } from "./dictionaries/course-text.ts";
import { topicWords } from "./dictionaries/course-topics.ts";
import { MOMENTS, MOMENT_DOMAINS } from "../situations/moments/index.ts";

/**
 * Every dictionary is loaded statically. There are five of a few kilobytes
 * each and they are needed at render time on the server — an async loader
 * would buy nothing here and cost a suspense boundary on every page.
 */
const DICTIONARIES: Record<Locale, Dictionary> = { de, gsw, en, fr, it, rm, ru };

/**
 * The titles of the situations every course shares (`situations/moments`),
 * under a dictionary's own: a page about no course in particular (a business
 * page, a team's report) names a situation too, and one that only knew the
 * dictionary's list printed «interview-bank» (seen live, 2026-12-31).
 */
function withMoments(dict: Dictionary, locale: Locale): Dictionary {
  const { situations } = dict;
  const scenes = { ...Object.fromEntries(MOMENTS.map((m) => [m.id, m.words[locale]])), ...situations.scenes };
  const domains = { ...Object.fromEntries(MOMENT_DOMAINS.map((d) => [d.id, d.words[locale]])), ...situations.domains };
  return { ...dict, situations: { ...situations, scenes, domains } };
}

/** Filled once per course and locale with the course's name (`course-words.ts`). */
const FILLED = new Map<string, Dictionary>();

/**
 * A locale's dictionary for a course: the course's own words over the shared
 * ones (`dictionaries/course-text.ts`), then `{variety}` and its forms filled
 * in. The deployment's own course unless one is named (on the server) or the
 * page is in another (in the browser, `course/current.ts`). A server page in
 * the request's course passes it (`course/words.ts`, `pageDictionary`).
 */
export function getDictionary(locale: Locale, course: Pick<Course, "id" | "names"> = currentCourse()): Dictionary {
  const key = DICTIONARIES[locale] ? locale : DEFAULT_LOCALE;
  const at = `${course.id}:${key}`;
  let dict = FILLED.get(at);
  if (!dict) {
    dict = withCourse(overlay(withMoments(DICTIONARIES[key], key), COURSE_TEXT[course.id]?.[key]), { ...courseWords(course, key), ...courseListWords(COURSES, key) });
    // A course with grammar topics of its own (`course-topics.ts`) reads THEM where every page looks.
    const topics = topicWords(course.id, key);
    if (topics) dict = { ...dict, grammar: { ...dict.grammar, topics: topics as unknown as Dictionary["grammar"]["topics"] } };
    FILLED.set(at, dict);
  }
  return dict;
}

export type { Dictionary };
export * from "./locales.ts";
