import { unwrittenIn } from "../../course/read-in.ts";
import type { Locale } from "../locales.ts";
import { DE_CH_TOPICS } from "./topics/de-ch.ts";
import { EN_TOPICS } from "./topics/en.ts";
import { FR_CH_TOPICS } from "./topics/fr-ch.ts";
import { IT_CH_TOPICS } from "./topics/it-ch.ts";
import { RM_TOPICS } from "./topics/rm.ts";

/**
 * A COURSE'S GRAMMAR TOPICS IN WORDS: the title, the rule and where it
 * catches a learner, by interface language.
 *
 * WHY NOT IN THE SEVEN DICTIONARIES. Zurich's topics are there
 * (`grammar.topics`), typed by their ids, so a second course's grammar meant
 * seven files and a type to change. A topic's words are course content: they
 * live with the course, one small file each (`topics/<course>.ts`), and
 * `getDictionary` lays them where every page already reads
 * (`dict.grammar.topics[id]`). Adding a course's grammar is its pack's topics
 * and drills (`variety/packs/`, `variety/drill-kit.ts`) and this file's row.
 *
 * ENGLISH IS REQUIRED, the rest optional: a topic missing in the reader's
 * language reads in the language the course's meanings reach that reader in
 * (`course/read-in.ts`), else in English, rather than as a heading over
 * nothing. It read in English always, so a Russian reader of the English
 * course had the rules in English beside translations in German. Swiss German
 * reads the German first. A course that has meanings in a language has its
 * topics in it (`course/read-in.test.ts`).
 *
 * Small on purpose: dictionaries reach the browser, packs do not.
 */
export type TopicWords = { title: string; rule: string; watch: string };
export type CourseTopics = { en: Readonly<Record<string, TopicWords>> } & Partial<Record<Locale, Readonly<Record<string, TopicWords>>>>;

export const COURSE_TOPICS: Readonly<Record<string, CourseTopics>> = {
  "de-ch": DE_CH_TOPICS,
  "fr-ch": FR_CH_TOPICS,
  "it-ch": IT_CH_TOPICS,
  rm: RM_TOPICS,
  en: EN_TOPICS,
};

/** Where a locale's missing topic is read instead, in order. */
const FALLBACK: Partial<Record<Locale, readonly Locale[]>> = { gsw: ["de"] };

/** The course's topics in one interface language, or undefined for a course that keeps its words in the dictionaries. */
export function topicWords(course: string, locale: Locale): Readonly<Record<string, TopicWords>> | undefined {
  const own = COURSE_TOPICS[course];
  if (!own) return undefined;
  const order = [locale, ...(FALLBACK[locale] ?? []), unwrittenIn(course, locale)];
  return Object.fromEntries(Object.entries(own.en).map(([id, english]) => [id, order.map((l) => own[l]?.[id]).find(Boolean) ?? english]));
}

/**
 * Is this title or rule nothing but the taught language («ich bin, du bist …»)? Then it reads the
 * same in every language the topic is written in, and the page has to say which language it is.
 */
export function inTaughtLanguage(course: string, id: string, part: keyof TopicWords): boolean {
  const written = Object.values(COURSE_TOPICS[course] ?? {}).flatMap((topics) => topics[id]?.[part] ?? []);
  return written.length > 1 && new Set(written).size === 1;
}
