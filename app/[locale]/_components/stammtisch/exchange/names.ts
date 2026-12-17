import type { Dictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALE_GROUP, LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { VARIETY_LANG } from "@/lib/domain/exchange/languages";
import { displayName, ownDisplayName } from "@/lib/domain/exchange/lang-search";
import { courseName } from "@/lib/course/choice";
import type { Course } from "@/lib/course/registry";

/** The interface language that is the dialect itself: where the variety's own name for itself is read from. */
export const DIALECT_LOCALE: Locale = (Object.keys(LOCALE_GROUP) as Locale[]).find((locale) => LOCALE_GROUP[locale] === "dialect") ?? DEFAULT_LOCALE;

/** A course's language by the term the languages page already uses for it (`languages.items[<id>].name`), when it has one. */
function listedName(dict: Dictionary, id: string): string | undefined {
  return (dict.languages.items as Readonly<Record<string, { name: string } | undefined>>)[id]?.name;
}

/**
 * The exchange's own variety (`VARIETY_LANG`), named by the term the
 * dictionaries already use for it (en «Zurich German», de «Zürichdeutsch»,
 * gsw «Züridütsch»). Never a spelling written here. The same in every course:
 * it names a language somebody speaks, not the page's course.
 */
export function dialectName(dict: Dictionary): string {
  return listedName(dict, VARIETY_LANG) ?? VARIETY_LANG;
}

/**
 * A course's taught language for a sentence about it («fix my …» at a
 * Stammtisch table): the languages page's term where it has one, else the
 * course's name in the reader's locale (`courseName`).
 */
export function varietyName(dict: Dictionary, course: Course, locale: Locale): string {
  return listedName(dict, course.id) ?? courseName(course, locale);
}

/**
 * A language's name for the reader: the variety by `dialectName`, the others
 * by the browser's own list (`Intl.DisplayNames`). Romansh readers and a
 * dialect interface get the default locale's names: no browser carries a full
 * list in either, and a third language on the screen would be worse.
 */
export function langName(code: string, locale: Locale, dialect: string, mandarin?: string): string {
  if (code === VARIETY_LANG) return dialect;
  // «Chinese» is a family; what people learn and speak here is Mandarin, and the list says so.
  if (code === "zh" && mandarin) return mandarin;
  const tag = locale === "rm" || LOCALE_GROUP[locale] === "dialect" ? LOCALE_TAGS[DEFAULT_LOCALE] : LOCALE_TAGS[locale];
  return displayName(code, tag);
}

/**
 * A language's own name, in its own script: «日本語», «עברית», «한국어»,
 * «ትግርኛ». The course's variety is called by its existing term in the
 * dialect interface (`dialectOwn`), never by a name a library has for it. A
 * browser without the name answers the code: never blank.
 */
export function ownName(code: string, dialectOwn: string): string {
  return code === VARIETY_LANG ? dialectOwn : ownDisplayName(code);
}
