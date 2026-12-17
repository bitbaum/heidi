import type { EntryMode } from "../../course/registry.ts";
import { SITUATIONS } from "../../situations/active.ts";
import type { SituationPack } from "../../situations/pack.ts";
import { COURSE, VARIETY } from "../../variety/active.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { readingFor, type ReadingPack } from "../../variety/reading.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { meaningItems } from "../practice/kinds/question.ts";
import type { PracticeItem, QuestionItem } from "../practice/types.ts";
import type { RunScene } from "../situations/scene.ts";
import { RUN_SCENES } from "../situations/scenes.ts";
import { wordMeanings } from "./gloss.ts";
import { questionsFor } from "./questions.ts";
import { purityProblems, type Problem } from "../../variety/purity.ts";
import { exchangeLevelFor, ordered, situationTexts, sourcedTexts, type ReadingText } from "./text.ts";

/**
 * The texts a course offers — the reading seam.
 *
 * EVERY CANDIDATE GOES THROUGH THE GATE HERE, when the course's shelf is
 * built (`shelfOf`; the default course's at module load, another course's
 * the first time a page in it asks, `courseData`): a text with a single
 * finding is not on the shelf. So a line added to a situation that
 * the gate refuses takes its text off the page rather than onto it, and
 * `REFUSED` says which and why (a test prints it and fails on a sourced
 * passage that was let in by hand).
 */
export type Shelf = {
  /**
   * The course's own lines in the variety beyond the pack's: every situation
   * line. With the pack's, what the house spelling demonstrably is.
   */
  published: readonly string[];
  /** What the gate finds in a text: empty for a text the shelf may hold. */
  problemsOf(text: Pick<ReadingText, "sentences" | "title">): Problem[];
  refused: readonly { text: ReadingText; problems: Problem[] }[];
  meaningItems: readonly QuestionItem[];
  /**
   * The vocabulary's other meaning questions, asked only by a text that no
   * question in `meaningItems` can end (`QuestionSources.fallback`). A course
   * learnt from zero asks its words by card and translation, so it practises
   * few meaning questions, and every one of its texts waited off the shelf
   * for the word question it ends on. These are the same questions practice
   * builds from the course's glossed words (`meaningItems`): distractors of
   * the word's own field, no cognate asked by its spelling, a lesson for each
   * wrong answer.
   */
  fallbackMeanings: readonly QuestionItem[];
  unaskable: readonly string[];
  shelf: readonly ReadingText[];
  harvest: ReadingPack["harvest"];
  wordMeanings: ReturnType<typeof wordMeanings>;
};

/**
 * A course's shelf, from its pack, situations, asked questions and guided
 * runs; `entry` says how its texts are levelled (`exchangeLevelFor`). Pure;
 * `courseData` keeps it.
 */
export function shelfOf(
  pack: VarietyPack,
  situations: readonly SituationPack[],
  asked: readonly PracticeItem[],
  runScenes: readonly RunScene[],
  entry: EntryMode,
): Shelf {
  const reading = readingFor(pack);
  const published = situations.flatMap((domain) => domain.situations.flatMap((s) => s.phrases.map((p) => p.target)));
  const problemsOf = (text: Pick<ReadingText, "sentences" | "title">): Problem[] =>
    [...(text.title ? [text.title] : []), ...text.sentences.map((s) => s.target)].flatMap((line) => purityProblems(line, pack, published));
  const candidates: readonly ReadingText[] = ordered([...situationTexts(runScenes, exchangeLevelFor(entry, pack, situations)), ...sourcedTexts(reading)]);
  const refused = candidates.map((text) => ({ text, problems: problemsOf(text) })).filter((r) => r.problems.length > 0);
  const refusedIds = new Set(refused.map((r) => r.text.id));

  /**
   * The vocabulary's meaning questions, for the word question after a text.
   *
   * Practice no longer asks a word whose meaning gives itself away by its
   * spelling («scho», schon: `meaningItems`). A SOURCED text is different: its
   * editor named the one word most likely to stop a reader, and it is asked in
   * its sentence, about the sense it has there. So the words the sourced texts
   * name keep their question here, and only here.
   */
  const named = new Set(reading.sourced.map((text) => text.word));
  // Only those asked from the variety: a cognate is asked from the bridge in
  // practice (`meaningItems`), and a text asks what its word means.
  const practisedItems = asked.filter((item): item is QuestionItem => item.kind === "meaning" && item.optionsIn === "bridge");
  const practised = new Set(practisedItems.map((item) => item.id));
  const lines = situations.flatMap((d) => d.situations.flatMap((scene) => scene.phrases));
  const meanings: readonly QuestionItem[] = [
    ...practisedItems,
    ...meaningItems(pack, { giveaways: true, lines }).filter((item) => !practised.has(item.id) && item.source.kind === "word" && named.has(item.source.word)),
  ];
  const kept = new Set(meanings.map((item) => item.id));
  // Asked from the variety only: a cognate is asked the other way round in practice, and a text asks what its word means.
  const fallbackMeanings = meaningItems(pack, { lines }).filter((item) => item.optionsIn === "bridge" && !kept.has(item.id));

  /**
   * A situation text whose lines hold no vocabulary word in the sense its own
   * translation gives it cannot end on the word question every text ends on,
   * so it waits off the shelf (`post-office`, 2026-11-26) rather than asking
   * about a word in a sense the sentence may not have. A sourced text likewise
   * waits when its named word has no fair question: «wo» in
   * `chloschter-eisidle` had only «nicht» and «auch» beside its answer
   * (2026-12-03), and is not asked with filler.
   */
  const unaskable = candidates
    .filter((text) => questionsFor(text, { scenes: runScenes, meanings, fallback: fallbackMeanings, authored: () => 0 }).at(-1)?.kind !== "word")
    .map((text) => text.id);

  return {
    published,
    problemsOf,
    refused,
    meaningItems: meanings,
    fallbackMeanings,
    unaskable,
    shelf: candidates.filter((text) => !refusedIds.has(text.id) && !unaskable.includes(text.id)),
    harvest: reading.harvest,
    wordMeanings: wordMeanings(pack),
  };
}

/** The default course's shelf; a page reads its own course's (`courseData(…).reading`). */
export const DEFAULT_SHELF: Shelf = shelfOf(VARIETY, SITUATIONS, ASKED_ITEMS, RUN_SCENES, COURSE.entry);

export const PUBLISHED = DEFAULT_SHELF.published;
export const problemsOf = DEFAULT_SHELF.problemsOf;
export const REFUSED = DEFAULT_SHELF.refused;
export const MEANING_ITEMS = DEFAULT_SHELF.meaningItems;
export const UNASKABLE = DEFAULT_SHELF.unaskable;
export const SHELF = DEFAULT_SHELF.shelf;
export const HARVEST = DEFAULT_SHELF.harvest;
export const WORD_MEANINGS = DEFAULT_SHELF.wordMeanings;

/** One text of a shelf by id, or undefined so a route can answer 404. */
export function readingText(id: string, shelf: readonly ReadingText[] = SHELF): ReadingText | undefined {
  return shelf.find((text) => text.id === id);
}
