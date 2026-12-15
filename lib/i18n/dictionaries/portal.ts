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
