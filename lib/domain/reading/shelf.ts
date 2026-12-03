import { SITUATIONS } from "../../situations/active.ts";
import { VARIETY } from "../../variety/active.ts";
import { readingFor } from "../../variety/reading.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { meaningItems } from "../practice/kinds/question.ts";
import type { QuestionItem } from "../practice/types.ts";
import { RUN_SCENES } from "../situations/scenes.ts";
import { yardstickOf } from "../vocabulary/distance.ts";
import { wordMeanings } from "./gloss.ts";
import { questionsFor } from "./questions.ts";
import { purityProblems, type Problem } from "../../variety/purity.ts";
import { ordered, situationTexts, sourcedTexts, type ReadingText } from "./text.ts";

/**
 * The texts this build offers — the reading seam.
 *
 * EVERY CANDIDATE GOES THROUGH THE GATE HERE, at module load: a text with a
 * single finding is not on the shelf. So a line added to a situation that
 * the gate refuses takes its text off the page rather than onto it, and
 * `REFUSED` says which and why (a test prints it and fails on a sourced
 * passage that was let in by hand).
 */
const READING = readingFor(VARIETY);

/**
 * The course's own lines in the variety beyond the pack's: every situation
 * line. With the pack's, what the house spelling demonstrably is.
 */
export const PUBLISHED: readonly string[] = SITUATIONS.flatMap((pack) => pack.situations.flatMap((s) => s.phrases.map((p) => p.target)));

export function problemsOf(text: Pick<ReadingText, "sentences" | "title">): Problem[] {
  return [...(text.title ? [text.title] : []), ...text.sentences.map((s) => s.target)].flatMap((line) => purityProblems(line, VARIETY, PUBLISHED));
}

const CANDIDATES: readonly ReadingText[] = ordered([...situationTexts(RUN_SCENES, yardstickOf(VARIETY)), ...sourcedTexts(READING)]);

export const REFUSED: readonly { text: ReadingText; problems: Problem[] }[] = CANDIDATES.map((text) => ({ text, problems: problemsOf(text) })).filter((r) => r.problems.length > 0);

const refused = new Set(REFUSED.map((r) => r.text.id));

/**
 * The vocabulary's meaning questions, for the word question after a text.
 *
 * Practice no longer asks a word whose meaning gives itself away by its
 * spelling («scho», schon: `meaningItems`). A SOURCED text is different: its
 * editor named the one word most likely to stop a reader, and it is asked in
 * its sentence, about the sense it has there. So the words the sourced texts
 * name keep their question here, and only here.
 */
const NAMED = new Set(READING.sourced.map((text) => text.word));
// Only those asked from the variety: a cognate is asked from German in practice
// (`meaningItems`), and a text asks what its word means.
const PRACTISED: readonly QuestionItem[] = ASKED_ITEMS.filter((item): item is QuestionItem => item.kind === "meaning" && item.optionsIn === "bridge");
const practised = new Set(PRACTISED.map((item) => item.id));
export const MEANING_ITEMS: readonly QuestionItem[] = [
  ...PRACTISED,
  ...meaningItems(VARIETY, { giveaways: true, lines: SITUATIONS.flatMap((d) => d.situations.flatMap((scene) => scene.phrases)) }).filter(
    (item) => !practised.has(item.id) && item.source.kind === "word" && NAMED.has(item.source.word),
  ),
];

/**
 * A situation text whose lines hold no vocabulary word in the sense its own
 * translation gives it cannot end on the word question every text ends on,
 * so it waits off the shelf (`post-office`, 2026-11-26) rather than asking
 * about a word in a sense the sentence may not have. A sourced text likewise
 * waits when its named word has no fair question: «wo» in
 * `chloschter-eisidle` had only «nicht» and «auch» beside its answer
 * (2026-12-03), and is not asked with filler.
 */
export const UNASKABLE: readonly string[] = CANDIDATES.filter(
  (text) => questionsFor(text, { scenes: RUN_SCENES, meanings: MEANING_ITEMS, authored: () => 0 }).at(-1)?.kind !== "word",
).map((text) => text.id);

export const SHELF: readonly ReadingText[] = CANDIDATES.filter((text) => !refused.has(text.id) && !UNASKABLE.includes(text.id));

export function readingText(id: string): ReadingText | undefined {
  return SHELF.find((text) => text.id === id);
}

export const HARVEST = READING.harvest;

export const WORD_MEANINGS = wordMeanings(VARIETY);
