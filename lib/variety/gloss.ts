import type { Glossary } from "../domain/meaning/meaning.ts";

/**
 * The glosses of one course in one interface language.
 *
 * WHERE THEY LIVE: one file per course and language under
 * `lib/variety/packs/glosses/`, beside the pack they translate. Not in the
 * pack (a pack is one language's facts and is read by every visitor), not in
 * the interface dictionaries (which are the site's own words), not in the
 * database. A file is loaded only for a reader who needs it — see
 * `packs/glosses/index.ts`.
 *
 * KEYED BY THE BRIDGE FORM, the German string a learner would otherwise be
 * shown. The bridge form is the source of truth for the sense: a gloss
 * translates what the course already says the word means, it is not a second
 * opinion about the word. It also means any place that shows a bridge form
 * can look its gloss up without knowing which entry it came from.
 *
 * WHO WROTE THEM is data, the same way a situation pack says whether a native
 * speaker has read it: a page must never suggest a review that did not happen.
 */
export type GlossProvenance = {
  /** Who or what wrote the glosses. */
  by: string;
  /** Whether a person who reads both languages has checked them. */
  reviewed: boolean;
  /** When they were written, ISO date. */
  date: string;
};

export type GlossSet = {
  /** The interface language these are written in. */
  locale: string;
  provenance: GlossProvenance;
  /** Bridge form of a vocabulary entry → gloss. */
  vocabulary: Glossary;
  /** Bridge form of a scene line → gloss. */
  phrases: Glossary;
  /** A meaning text of a hand-written question → gloss. */
  authored: Glossary;
  /**
   * Bridge form of a vocabulary entry's example sentence → gloss. Without it
   * the example under an answer and on a word page fell back to Standard
   * German on `/en` (QA on 9f8de40: «S Tram fahrt hüt nöd.» Das Tram fährt
   * heute nicht.), a third language beside the reader's own.
   */
  examples: Glossary;
};

/** Everything a set glosses, as the one lookup the display rule reads. */
export function glossaryOf(set: GlossSet): Glossary {
  return { ...set.examples, ...set.authored, ...set.phrases, ...set.vocabulary };
}
