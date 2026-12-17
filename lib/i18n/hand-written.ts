import { READS_WHEN_UNWRITTEN, isLocale, type Locale } from "./locales.ts";

/**
 * A TEXT A COURSE WRITES BY HAND, not a dictionary key: a path's title, a
 * lesson's goal, a role play, a checkpoint. German and English always (the
 * explanation languages a course's chat prompt is written in); any other
 * interface language where somebody wrote it.
 *
 * WHY NOT TWO LANGUAGES ANY MORE. Every course's goals were `{ de, en }` and
 * the screen picked German for `/de` and English for everything else, so a
 * Swiss French learner on `/fr` read «Understand what you are shown and told
 * on your first day at work» between French buttons, and `/gsw` read English
 * too (walked 2026-12-16).
 *
 * WHICH ONE A READER SEES (`textIn`): their own language where it is written;
 * otherwise the one `READS_WHEN_UNWRITTEN` names (German for Swiss German
 * and Romansh readers, as the assistant explains to them; English for the
 * rest, as before).
 */
export type Texts = Readonly<{ de: string; en: string } & Partial<Record<Locale, string>>>;

/** The text in the reader's language, and the language it is in (for `lang`). */
export function textIn(texts: Texts, locale: string): { text: string; lang: string } {
  if (!isLocale(locale)) return { text: texts.en, lang: "en" };
  const own = texts[locale];
  if (own) return { text: own, lang: locale };
  const other = READS_WHEN_UNWRITTEN[locale];
  return { text: texts[other], lang: other };
}
