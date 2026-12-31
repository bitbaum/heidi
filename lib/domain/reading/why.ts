import { bare, differing } from "../practice/claim.ts";
import { tokensOf } from "../../text/words.ts";
import type { VocabularyEntry } from "../../variety/pack.ts";
import type { Comprehension } from "./comprehension.ts";
import type { ReadingQuestion } from "./questions.ts";
import type { ReadingSentence } from "./text.ts";

/**
 * WHY A WRONG ANSWER IS WRONG, on the reading screen. The house rule is that
 * every question says so; the reading screen said «Not quite.», marked the
 * right option and moved on, in every course (2026-12-17).
 *
 * Nothing is written for it. The reason is made of what the question holds:
 *
 *   a line question   the right meaning, with the words the chosen one
 *                     changed marked. A near miss turns one thing (a day, a
 *                     number, a «not»): that thing IS the reason.
 *   a word question   the sentence's own meaning, with the word's meaning
 *                     marked in it. For a course line, its translation is
 *                     what proves the sense (`questions.ts`, `senseHolds`).
 *
 * and, where the chosen option is the meaning of something else the course
 * or the text has, that thing: «"break" is «Pause»». A question written for
 * a sourced text has no such source, and gets none.
 *
 * Light on purpose: the browser imports it.
 */
export type ReadingWhy = {
  /** The meaning that settles it, as this reader is shown it. */
  meaning: string;
  /** Words of `meaning` to mark, compared bare (`claim.ts`). */
  marked: readonly string[];
  /** What the chosen option is the meaning of instead, where one is known. */
  instead?: Instead;
};

/** Another word of the course or the text, or another line of the text. */
export type Instead = { kind: "word" | "line"; target: string };

export type WhySource = {
  options: readonly string[];
  answer: number;
  /** Written for the text: its options are about the text, not meanings of anything. */
  authored?: boolean;
  /** The line a word question is about, by its meaning: the sentence the word was asked in. */
  line?: string;
  /** Per option, the word or line it is the meaning of, where the course or the text has one. */
  whose?: { kind: Instead["kind"]; of: readonly (string | null)[] };
};

/** Words this short («to», «a», «of») are in most meanings and mark nothing. */
const SHORTEST = 3;

/** The runs of letters in a text, case-folded: «doctor's practice» is doctor, s, practice. */
function runs(text: string): string[] {
  return text.toLocaleLowerCase().match(/\p{L}+/gu) ?? [];
}

/**
 * The reason for choosing `chosen`, or null for the right answer and for a
 * question nothing can be said about. `show` turns a meaning into what this
 * reader reads (`useMeaning().text`); marks are compared on what is shown.
 */
export function whyNot(question: WhySource, chosen: number, show: (meaning: string) => string = (meaning) => meaning): ReadingWhy | null {
  const right = question.options[question.answer];
  const mine = question.options[chosen];
  if (chosen === question.answer || right === undefined || mine === undefined || question.authored) return null;
  const target = question.whose?.of[chosen];
  const instead: Instead | undefined = question.whose && target ? { kind: question.whose.kind, target } : undefined;
  if (question.line) {
    const meaning = show(question.line);
    // A one-word meaning is marked however short («or»); a longer one by its words that say something.
    const words = runs(show(right));
    // «What's» holds «what»: a word of the line is marked when one of its letter runs is the meaning's.
    const markedBy = (means: readonly string[]) => [...new Set(tokensOf(meaning).filter((token) => runs(token).some((run) => means.includes(run))).map(bare))];
    const long = markedBy(words.length === 1 ? words : words.filter((word) => word.length >= SHORTEST));
    // «to do, to make» in «What do I have to do?»: no long word of it is there, so the short one is, without the word it opens with.
    const marked = long.length > 0 ? long : markedBy(words.filter((word) => word !== words[0]));
    return { meaning, marked, ...(instead ? { instead } : {}) };
  }
  const meaning = show(right);
  const changed = differing(meaning, show(mine));
  // The same words in another order («white in the morning, pink in the evening»): what changed places is the reason.
  const marked = changed.length > 0 ? changed : moved(meaning, show(mine));
  return { meaning, marked, ...(instead ? { instead } : {}) };
}

function moved(meaning: string, mine: string): string[] {
  const other = tokensOf(mine).map(bare).filter(Boolean);
  return [...new Set(tokensOf(meaning).map(bare).filter(Boolean).filter((word, i) => word !== other[i]))];
}

/**
 * The words of a text the vocabulary knows, spelled as the text first has
 * them, with their meanings: what a machine text's wrong word options are
 * drawn from (`comprehension.ts`), so each can be named.
 */
export function textWords(sentences: readonly { target: string }[], meanings: Readonly<Record<string, string>>): { target: string; meaning: string }[] {
  const found = new Map<string, { target: string; meaning: string }>();
  for (const sentence of sentences) {
    for (const [form] of sentence.target.matchAll(/\p{L}+/gu)) {
      const key = form.toLocaleLowerCase();
      const meaning = meanings[key];
      if (meaning && !found.has(key)) found.set(key, { target: form, meaning });
    }
  }
  return [...found.values()];
}

/**
 * Per option, the one entry whose meaning it is: the course word a wrong
 * gloss belongs to («break» → «Pause»), or the text's line a wrong meaning
 * is the translation of. None for the answer, for a meaning `skip` names (a
 * false friend's trap, which its lesson already explains) and for one two
 * entries share.
 */
export function whoseMeanings(
  options: readonly string[],
  answer: number,
  entries: readonly { target: string; meaning: string }[],
  skip: readonly string[] = [],
): (string | null)[] {
  const key = (meaning: string) => meaning.trim().toLocaleLowerCase();
  const owners = new Map<string, string[]>();
  for (const entry of entries) owners.set(key(entry.meaning), [...new Set([...(owners.get(key(entry.meaning)) ?? []), entry.target])]);
  const skipped = new Set(skip.map(key));
  return options.map((option, i) => {
    const found = owners.get(key(option));
    return i !== answer && !skipped.has(key(option)) && found?.length === 1 ? found[0]! : null;
  });
}

/** What a question's wrong answers are told, as the reading page hands it to the browser (`ShownQuestion.why`). */
export type Why = Pick<WhySource, "line" | "whose">;

/**
 * For a question about the course's own lines (`questions.ts`). A line
 * question's options say it all: the right meaning beside the near miss. A
 * word question adds the sentence it was asked in, by its meaning, and the
 * course word each wrong meaning belongs to; never the false friend's trap,
 * which the word's lesson explains.
 */
export function questionWhy(sentences: readonly Pick<ReadingSentence, "target" | "bridge">[], question: ReadingQuestion, vocabulary: readonly VocabularyEntry[]): Why | undefined {
  if (question.kind !== "word") return undefined;
  const line = sentences.find((s) => s.target === question.said)?.bridge;
  const trap = question.item && "slots" in question.item ? question.item.slots?.trap : undefined;
  const words = vocabulary.map((entry) => ({ target: entry.target, meaning: entry.bridge }));
  return { ...(line ? { line } : {}), whose: { kind: "word", of: whoseMeanings(question.options, question.answer, words, trap ? [trap] : []) } };
}

/**
 * For a question about a text Heidi wrote (`comprehension.ts`). Every wrong
 * option there is the meaning of something in the text: a word question's,
 * of another of its words; a sentence question's, of another of its
 * sentences. So the reason names it, and a word question shows its sentence
 * in this reader's language (`meaning`).
 */
export function machineWhy(question: Comprehension, sentences: readonly { target: string; meaning?: string }[], meanings: Readonly<Record<string, string>>): Why {
  if (question.kind === "sentence") {
    const lines = sentences.flatMap((s) => (s.meaning ? [{ target: s.target, meaning: s.meaning }] : []));
    return { whose: { kind: "line", of: whoseMeanings(question.options, question.answer, lines) } };
  }
  const line = sentences.find((s) => s.target === question.said)?.meaning;
  return { ...(line ? { line } : {}), whose: { kind: "word", of: whoseMeanings(question.options, question.answer, textWords(sentences, meanings)) } };
}
