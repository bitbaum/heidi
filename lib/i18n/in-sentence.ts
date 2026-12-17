import { LOCALE_GROUP, type Locale } from "./locales.ts";

/**
 * A label (a tile's «Sport», «Семья») as it reads inside a sentence: German,
 * and the dialect the site teaches, capitalise nouns anyway; every other
 * interface language writes it small. «Short texts about Sport» and «о
 * темах: Семья, Для детей» were the tile's capital letters, mid-sentence.
 */
export function inSentence(label: string, locale: Locale): string {
  if (locale === "de" || LOCALE_GROUP[locale] === "dialect" || !label) return label;
  return label.charAt(0).toLocaleLowerCase(locale) + label.slice(1);
}
