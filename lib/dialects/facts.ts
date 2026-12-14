import { VARIETY } from "../variety/active.ts";
import type { AreaFact } from "../variety/pack.ts";

/** The facts of one area, in the pack's order; none for an area without any. */
export function factsOf(area: string): readonly AreaFact[] {
  return VARIETY.family?.facts?.[area] ?? [];
}

/** A fact's text in the reader's language, or German where none was written by hand. */
export function factText(fact: AreaFact, locale: string): { text: string; lang: string } {
  const own = fact.text[locale];
  return own ? { text: own, lang: locale } : { text: fact.text.de, lang: "de" };
}
