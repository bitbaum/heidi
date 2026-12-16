import { LOCALE_GROUP, isLocale, type Locale } from "./locales.ts";

/**
 * Text a course pack wrote for the learner, not a dictionary string: a path's
 * name, a lesson's goal, a checkpoint's task. Always in German and English,
 * the two explanation languages every pack is held to, and in any interface
 * language somebody has written it in since.
 */
export type Authored = { de: string; en: string } & Partial<Record<Locale, string>>;

/**
 * The explanation language for a reader, before any translation: German for
 * German readers and for readers of the dialect the site teaches (they read
 * Standard German), English for everybody else.
 */
export function explainedLang(locale: string): "de" | "en" {
  return locale === "de" || (isLocale(locale) && LOCALE_GROUP[locale] === "dialect") ? "de" : "en";
}

/**
 * The language a reader gets an authored text in: their own when the pack has
 * it, else the explanation language. A newcomer reading the site in Russian
 * saw every path name and lesson goal in English (walked 2026-12-16).
 */
export function authoredLang(text: Authored, locale: string): Locale {
  return isLocale(locale) && text[locale] ? locale : explainedLang(locale);
}

/** That language's text (`authoredLang`); print it with the same `lang`. */
export function authored(text: Authored, locale: string): string {
  return text[authoredLang(text, locale)] ?? text.en;
}
