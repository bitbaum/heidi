import type { Dictionary } from "@/lib/i18n";
import { DEFAULT_LOCALE, LOCALE_GROUP, LOCALE_TAGS, type Locale } from "@/lib/i18n/locales";
import { COURSE_LANG } from "@/lib/domain/exchange/languages";

/**
 * The course's variety, named by the term the dictionaries already use for it
 * (`languages.items[<course>].name`: en «Zurich German», de «Zürichdeutsch»,
 * gsw «Züridütsch»). Never a spelling written here.
 */
export function dialectName(dict: Dictionary): string {
  const items = dict.languages.items as Readonly<Record<string, { name: string }>>;
  return items[COURSE_LANG]?.name ?? COURSE_LANG;
}

/**
 * A language's name for the reader: the variety by `dialectName`, the others
 * by the browser's own list (`Intl.DisplayNames`). Romansh readers and a
 * dialect interface get the default locale's names: no browser carries a full
 * list in either, and a third language on the screen would be worse.
 */
export function langName(code: string, locale: Locale, dialect: string): string {
  if (code === COURSE_LANG) return dialect;
  const tag = locale === "rm" || LOCALE_GROUP[locale] === "dialect" ? LOCALE_TAGS[DEFAULT_LOCALE] : LOCALE_TAGS[locale];
  try {
    return new Intl.DisplayNames([tag], { type: "language" }).of(code) ?? code;
  } catch {
    return code;
  }
}
