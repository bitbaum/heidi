import { INTERESTS, type Interest } from "../../listening/interests.ts";
import { fieldsFor } from "../../variety/fields.ts";
import { VARIETY } from "../../variety/active.ts";

/**
 * Which of the course's words and situations belong to an interest.
 *
 * The lists are the pack's (`lib/variety/packs/gsw-zh-fields.ts`, where the
 * reason for each choice is written): this file only reads them, so no word
 * of the taught language is written outside the packs. A test holds every
 * word to the vocabulary and every scene to a situation.
 *
 * Pure, and safe in the browser.
 */
export type WordField = {
  /** Vocabulary headwords, as the pack writes them. */
  words: readonly string[];
  /** Situation ids whose scenes are about this interest. */
  scenes: readonly string[];
};

/** Fewer words than this and the page says the field is still small. */
export const THIN = 12;

const OWN = fieldsFor(VARIETY);
export const FIELDS: Record<Interest, WordField> = Object.fromEntries(
  INTERESTS.map((interest) => [interest, OWN[interest] ?? { words: [], scenes: [] }]),
) as Record<Interest, WordField>;

/** The words of a field that a practice link can carry (the `words` scope's own cap). */
export function practiceWords(interest: Interest, max = 30): string[] {
  return [...FIELDS[interest].words].slice(0, max);
}

export function isThin(interest: Interest): boolean {
  return FIELDS[interest].words.length < THIN;
}
