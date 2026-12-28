import { learnerLanguage } from "../domain/meaning/meaning.ts";
import { READ_IN, READS_WHEN_UNWRITTEN } from "../i18n/locales.ts";
import { glossLocales } from "../variety/packs/glosses/index.ts";
import { courseById, type CourseId } from "./registry.ts";

/**
 * THE ONE LANGUAGE A COURSE IS EXPLAINED IN, FOR ONE READER.
 *
 * A learner makes two choices and no third: WHAT THEY LEARN (the course) and
 * THE LANGUAGE HEIDI SPEAKS TO THEM IN (the site's). Buttons, meanings,
 * lesson goals, grammar rules and the chat's explanations all follow the
 * second. This file answers what happens where a course is not written in
 * it: the reader then gets ONE other language, the same for every kind of
 * text, and the screen says which (`CourseLine`, the course menus).
 *
 * WHY IT IS ONE FUNCTION. It was four rules that never met: meanings fell
 * back to the course's bridge language (`use-meaning.ts`), hand-written
 * texts to German or English by the reader's language (`hand-written.ts`),
 * grammar rules to English (`course-topics.ts`), the chat to the site's
 * language. A Russian reader of the English course read Russian buttons, the
 * lesson goals and grammar rules in English and every translation in German
 * (walked on the live site, 2026-12-28), and nothing said why.
 *
 * THE ANCHOR IS THE MEANINGS: they are the bulk of a course and what an
 * exercise asks for. A course has them in its bridge language (the `bridge`
 * of the registry, which is its pack's) and in every language it has a set
 * for (`glossLocales`). The reader gets their own where it is one of those,
 * as `learnerLanguage` already decides; otherwise the bridge. Everything
 * else a course writes by hand is read in that same language when the
 * reader's own is missing (`unwrittenIn`).
 *
 * No pack is imported: this is read by the browser.
 */
export type ReadIn = {
  /** The language the course's meanings, goals and rules reach this reader in. */
  language: string;
  /** Whether that is the reader's own: the page's, or the one its readers write (`READ_IN`). */
  own: boolean;
};

export function readIn(course: CourseId, page: string): ReadIn {
  const language = learnerLanguage(page, glossLocales(course)) ?? courseById(course)?.bridge ?? "en";
  return { language, own: language === page || READ_IN[page] === language };
}

/** The languages a course is explained in: its bridge, then every set of meanings it has. */
export function writtenIn(course: CourseId): readonly string[] {
  const bridge = courseById(course)?.bridge;
  return [...new Set([...(bridge ? [bridge] : []), ...glossLocales(course)])];
}

/**
 * Where a text the course writes by hand (`hand-written.ts`, a grammar
 * topic's words) does not exist in the reader's language: the language it is
 * read in instead. The one the meanings are in, so a screen carries one other
 * language and never two. German or English, which every such text has.
 */
export function unwrittenIn(course: CourseId, page: string): "de" | "en" {
  const { language } = readIn(course, page);
  if (language === "de" || language === "en") return language;
  return (READS_WHEN_UNWRITTEN as Readonly<Record<string, "de" | "en">>)[page] ?? "en";
}

/** For a text that exists in German and English only: the reader's own of the two, else `unwrittenIn`. */
export function germanOrEnglish(course: CourseId, page: string): "de" | "en" {
  return page === "de" || page === "en" ? page : unwrittenIn(course, page);
}
