import { markableInTest } from "../practice/mode.ts";
import { presented } from "../practice/present.ts";
import { seeded, shuffled } from "../practice/random.ts";
import { drawTest, oneWordFirst } from "../practice/test-run.ts";
import type { PracticeItem, QuestionKind, VerifyItem } from "../practice/types.ts";

/**
 * The questions people play together: a challenge and a live round.
 *
 * ONLY WHAT A TEST MAY ASK (`markableInTest`): marked by a rule or a field of
 * the pack, and answered with one tap. Two people comparing scores is a
 * measurement, so the same reasoning holds as for the test: no typed answers,
 * no self-marked cards, no grids. Every such kind is answered by choosing one
 * of a few options, or by saying whether a meaning is right (`verify`), so a
 * question here always has a small, numbered set of answers and exactly one
 * of them is right. That is what lets the host's screen count who chose what.
 *
 * FIXED, FOR EVERYBODY. The same seed draws the same questions in the same
 * order, and lays each one's options out the same way (`presented`, seeded
 * per question), so the second player of a challenge sees exactly what the
 * first one saw.
 */
export type PlayItem = Extract<PracticeItem, { kind: "pair" | "pick" | "article" | "form" | QuestionKind | "verify" | "spot" }>;

/** How many questions a challenge holds. */
export const CHALLENGE_SIZE = 10;

/** Whether an item can be played together: objective, one decision, a closed set of answers. */
export function isPlayable(item: PracticeItem): item is PlayItem {
  if (!markableInTest(item)) return false;
  if (item.kind === "verify") return true;
  // «Find the German word»: one tap on one of the line's words, in the line's own order.
  if (item.kind === "spot") return item.words.length >= 2;
  return "options" in item && typeof (item as { answer?: unknown }).answer === "number" && item.options.length >= 2;
}

/**
 * The questions for a seed: shuffled by the seed, then spread across the kinds
 * the way a test is (`drawTest`), so ten questions are not ten of whichever
 * kind the pool happens to hold most of.
 */
export function drawQuestions(pool: readonly PracticeItem[], seed: number, size: number): PlayItem[] {
  const playable = pool.filter(isPlayable);
  return drawTest(oneWordFirst(shuffled(playable, seeded(seed))), size);
}

/** One question's own seed: the round's, mixed with its place, so no two questions share a layout by accident. */
function questionSeed(seed: number, index: number): number {
  return (Math.imul(seed ^ 0x9e3779b9, 31) + index * 0x85ebca6b) >>> 0;
}

/** The question as everybody sees it: its options in the order this seed gives them. */
export function laidOut<T extends PlayItem>(item: T, seed: number, index: number): T {
  return presented(item, seeded(questionSeed(seed, index)));
}

/** The right answer, as an index into what the player is shown. `verify` is «yes» (0) or «no» (1). */
export function answerOf(item: PlayItem): number {
  if (item.kind === "verify") return item.correct ? 0 : 1;
  return item.answer;
}

/** How many answers there are to choose from. */
export function optionCount(item: PlayItem): number {
  if (item.kind === "verify") return 2;
  if (item.kind === "spot") return item.words.length;
  return item.options.length;
}

/** Whether an index is one of this question's answers. */
export function isOption(item: PlayItem, index: unknown): index is number {
  return typeof index === "number" && Number.isInteger(index) && index >= 0 && index < optionCount(item);
}

/**
 * The question without its answer, for a phone that has not answered yet.
 *
 * The browser renders it with the same views as a test (`reveal="later"`),
 * which report the option chosen and nothing else, so the answer is not
 * needed there; the server marks it. `listen` and `slots` go too: they belong
 * to the explanation after an answer, and a «what to listen for» line can be
 * the answer itself.
 */
export function blind(item: PlayItem): PlayItem {
  if (item.kind === "verify") {
    const { truth: _truth, ...rest } = item;
    void _truth;
    return { ...rest, truth: "", correct: false } satisfies VerifyItem;
  }
  if ("lesson" in item) {
    const { listen: _listen, slots: _slots, ...rest } = item;
    void _listen;
    void _slots;
    return { ...rest, answer: -1 };
  }
  // A pair's answer is typed 0 | 1; -1 is "not told", which no view reads in a test.
  return { ...item, answer: -1 } as unknown as PlayItem;
}

/**
 * Which answer the player chose, from what a test view reports: the option's
 * text, or for `verify` the «yes» or «no» it printed. -1 when it is neither.
 */
export function chosenIndex(item: PlayItem, chose: string | undefined, words: { yes: string; no: string }): number {
  if (chose === undefined) return -1;
  if (item.kind === "verify") return chose === words.yes ? 0 : chose === words.no ? 1 : -1;
  // «Find the German word» reports the word tapped; a line can hold a word twice, and either is the same tap.
  if (item.kind === "spot") return item.words.indexOf(chose);
  return item.options.indexOf(chose);
}

/** What each answer says, in order: the options, or «yes» and «no». */
/**
 * `read` puts a meaning in the reader's language (`useMeaning().text`): the
 * options stand in the course's bridge language, and a page prints them.
 */
export function optionLabels(item: PlayItem, words: { yes: string; no: string }, read: (bridge: string) => string = (bridge) => bridge): readonly string[] {
  if (item.kind === "verify") return [words.yes, words.no];
  if (item.kind === "spot") return item.words;
  return "optionsIn" in item && item.optionsIn === "bridge" ? item.options.map(read) : item.options;
}

/** The question in one line, for the list at the end of a challenge. */
export function promptLine(item: PlayItem): string {
  switch (item.kind) {
    case "verify":
      return `«${item.said}» = ${item.meaning}`;
    case "pair":
      return item.options.join(" / ");
    case "pick":
      return item.prompt;
    case "article":
      return `___ ${item.noun}`;
    case "form":
      return item.subject ? `${item.subject} ___ (${item.word})` : item.word;
    case "spot":
      return item.words.join(" ");
    default:
      return item.said ? `«${item.said}»` : (item.german ?? item.options.join(" / "));
  }
}
