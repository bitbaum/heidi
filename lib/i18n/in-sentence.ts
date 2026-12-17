import type { Locale } from "./locales.ts";

/**
 * A label (a tile's «Sport», «Семья») as it reads inside a sentence: German
 * and Swiss German capitalise nouns anyway, every other interface language
 * writes it small. «Short texts about Sport» and «о темах: Семья, Для
 * детей» were the tile's capital letters, mid-sentence.
 */
export function inSentence(label: string, locale: Locale): string {
  if (locale === "de" || locale === "gsw" || !label) return label;
  return label.charAt(0).toLocaleLowerCase(locale) + label.slice(1);
}
