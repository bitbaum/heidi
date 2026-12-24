import { glossLocales } from "../variety/packs/glosses/index.ts";
import { bridgeLanguageTag } from "../variety/pack.ts";
import { courseData } from "./data.ts";
import type { CourseId } from "./registry.ts";

/**
 * THE LANGUAGES A COURSE IS EXPLAINED IN, counted from the course: the one its
 * pack is written in, then every set of meanings it has.
 *
 * The organisation pages said «explained in English today» of every course
 * from zero, the English one included (read 2026-12-24).
 */
export function explanationLocales(course: CourseId): readonly string[] {
  const own = bridgeLanguageTag(courseData(course).pack);
  return [...new Set([...(own ? [own] : []), ...glossLocales(course)])];
}

/** Them, named for a reader: «Englisch, Französisch, Italienisch oder Russisch». */
export function explainedIn(course: CourseId, lang: string): string {
  const names = new Intl.DisplayNames([lang], { type: "language" });
  return new Intl.ListFormat(lang, { type: "disjunction" }).format(explanationLocales(course).map((code) => names.of(code) ?? code));
}
