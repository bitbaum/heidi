import type { ReadingSentence } from "./text.ts";
import type { Reader } from "./written.ts";

/**
 * The language a reader is shown a sentence's meaning in.
 *
 * GERMAN ONLY FOR GERMAN READERS (two languages per screen: the dialect and
 * the reader's own). A reader of German or Zurich German reads the bridge
 * line; every other reader reads the line in their own language, written with
 * the text (`ReadingSentence.meanings`), and where the text has none in their
 * language, nothing: never German in its place.
 *
 * Light on purpose: the browser imports it.
 */
const READER_NAMES: Readonly<Record<string, string>> = { en: "English", fr: "French", it: "Italian", rm: "Romansh", ru: "Russian" };

/** The language a sentence's meaning is written in for this reader, or undefined where it is the bridge. */
export function readerOf(locale: string): Reader | undefined {
  const name = READER_NAMES[locale];
  return name ? { tag: locale, name } : undefined;
}

/** A sentence's meaning for this reader, or undefined. */
export function lineFor(sentence: Pick<ReadingSentence, "bridge" | "meanings">, locale: string): string | undefined {
  if (!readerOf(locale)) return sentence.bridge;
  return sentence.meanings?.[locale];
}
