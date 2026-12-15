import { intlDate } from "../dates.ts";
import { DEFAULT_LOCALE, isLocale, type Locale } from "../locales.ts";

/**
 * The executive portal's words (`/manage/money/...`), one file per part,
 * every part in all seven interface languages. Each part is a
 * `Record<Locale, T>`, so a missing language is a type error, not a
 * fallback nobody notices.
 */
export type PerLocale<T> = Record<Locale, T>;

export function pick<T>(table: PerLocale<T>, locale: string): T {
  return table[isLocale(locale) ? locale : DEFAULT_LOCALE];
}

/** "2026-11" as the reader reads it ("nov. 26", "Nov 26"): the kit's views take month names from the app. */
export function monthNamer(locale: string): (key: string) => string {
  const format = intlDate(isLocale(locale) ? locale : DEFAULT_LOCALE, { month: "short", year: "2-digit", timeZone: "UTC" });
  return (key) => format.format(new Date(`${key}-01T00:00:00.000Z`));
}
