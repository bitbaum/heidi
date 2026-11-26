import type { VarietyPack } from "./pack.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { SOURCED } from "./packs/reading/gsw-zh-sourced.ts";

/**
 * What a course has to READ, by pack — a seam, like `authored.ts`.
 *
 * A reading text is one course's content, and for a variety with no official
 * spelling it is the content with the highest cost of being wrong: a learner
 * who reads a page of mixed forms learns the mixture. So the pack's side of
 * reading is the passages written by native writers, taken verbatim from a
 * work whose licence allows it, each with the revision it was read at, and
 * the record of how many were looked at.
 *
 * What a text must not contain is not here: every line the course prints is
 * held to the one purity gate (`lib/variety/purity.ts`), which reads the
 * pack's rules, leaks, house marks and distinct spellings.
 */

/** Where a sourced passage comes from: enough to find the exact text again and to credit it. */
export type TextSource = {
  /** The work, as its licence asks to be named. */
  work: string;
  /** The page inside the work. */
  page: string;
  /** The exact revision the passage was read at. */
  revision: number;
  /** A link to that revision. */
  url: string;
  /** A link to the page's history, which lists its authors: the credit a collaborative work asks for. */
  authors: string;
  licence: string;
  licenceUrl: string;
  /** When it was fetched, ISO date. */
  retrieved: string;
};

export type SourcedText = {
  /** Stable, lowercase, hyphenated: a URL segment and a dictionary key. */
  id: string;
  /** The page's own title in the variety, as its writers set it. */
  title: string;
  /**
   * The passage, sentence by sentence, VERBATIM and in the source's order.
   * A sentence the gate refused is left out, never rewritten; `whole` says
   * whether anything between the first and the last was left out.
   */
  sentences: readonly string[];
  /** Where each paragraph after the first begins, as sentence indexes. */
  paragraphs: readonly number[];
  /** False when sentences of the source between these were left out. */
  whole: boolean;
  source: TextSource;
  /**
   * The one vocabulary headword the page asks about after the text, CHOSEN BY
   * READING THE SENTENCE: a sourced line has no translation beside it, so
   * nothing can check by machine that a word is used in the sense the
   * vocabulary gives («si» is "to be" there and "they" in a sentence).
   */
  word?: string;
  /** The situation this text belongs with, when one of the course's does. */
  scene?: string;
};

/** What became of the passages that were looked at, so the shelf's size is a recorded fact. */
export type Harvest = {
  /** When the pages were read. */
  date: string;
  /** Pages marked as this variety by their writers. */
  pagesMarked: number;
  /** Pages actually fetched and read by the gate. */
  pagesRead: number;
  /** Sentences the gate was run over. */
  sentences: number;
  /** Sentences with no finding. */
  sentencesClean: number;
  /** Paragraphs of at least two sentences looked at as candidate passages. */
  passages: number;
  /** Candidate passages with no finding at all. */
  passagesClean: number;
  /** Why sentences were refused: the kind of finding, and how many sentences had it. */
  refused: Readonly<Record<string, number>>;
};

export type ReadingPack = {
  sourced: readonly SourcedText[];
  harvest?: Harvest;
};

export const NO_READING: ReadingPack = { sourced: [] };

const BY_PACK: ReadonlyMap<string, ReadingPack> = new Map([[ZURICH_GERMAN.tag, { sourced: SOURCED.texts, harvest: SOURCED.harvest }]]);

export function readingFor(pack: Pick<VarietyPack, "tag">): ReadingPack {
  return BY_PACK.get(pack.tag) ?? NO_READING;
}
