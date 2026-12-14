import { FORM_CATEGORIES, type WordClass } from "../../variety/pack.ts";

/** What `wordClassOf` reads: the fields a vocabulary row has wherever it is shown. */
export interface ClassedWord {
  target: string;
  article?: string;
  forms?: readonly { label: string }[];
  wordClass?: WordClass;
}

/**
 * The word class of a vocabulary entry, so a learner can practise only the
 * nouns or only the verbs.
 *
 * ONE RULE, ONE PLACE. A class written on the entry wins. Otherwise it is read
 * off what the entry already says: a row with person forms (ich/du/er…) is a
 * verb, a row with an article or a plural is a noun, and so is one capitalised
 * word (the written dialect capitalises nouns as German does). Those two cover most of
 * the list, so only the small words (adverbs, particles, pronouns) and the
 * capitalised greetings («Salü», «Tschau») carry the class by hand. `word-class.test.ts` holds every entry to having one.
 */
export function wordClassOf(word: ClassedWord): WordClass | undefined {
  if (word.wordClass) return word.wordClass;
  const labels = (word.forms ?? []).map((f) => f.label);
  const persons = labels.filter((l) => !(FORM_CATEGORIES as readonly string[]).includes(l));
  if (persons.length > 0) return "verb";
  if (word.article || labels.includes("plural")) return "noun";
  /** German capitalises nouns and so does the written dialect: «Znüni», «Spital». */
  if (/^\p{Lu}\p{Ll}+$/u.test(word.target)) return "noun";
  return undefined;
}
