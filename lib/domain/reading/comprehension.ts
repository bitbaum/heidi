import { placed } from "./questions.ts";

/**
 * The questions after a text Heidi wrote or retold: three to five, judged by
 * the page, with nothing written for them.
 *
 * A machine text has no authored questions and no scene to ask «where» about,
 * but it has two things a question can be built from honestly:
 *
 *   word      a word of the text the course's vocabulary knows (one meaning
 *             only: `wordMeanings`), asked in its sentence. The wrong answers
 *             are the meanings of OTHER vocabulary words of the same text,
 *             then of the same interest's word field (`pool`): words the
 *             reader has just seen or that belong to the topic, never a
 *             random word from elsewhere.
 *   sentence  what one sentence says, with the text's own meanings of its
 *             other sentences as the wrong answers: the same topic, the same
 *             names, the same length of line, so the question is about
 *             reading the sentence and not about spotting the odd one out.
 *             Only where every option exists in the reader's language
 *             (`meaningOf`), so no third language is put on the screen.
 *
 * Words first (up to `WORD_MAX`), then sentences until there are at least
 * `MIN_QUESTIONS`, never more than `MAX_QUESTIONS`. A text that cannot make
 * `MIN_QUESTIONS` fair questions makes the ones it can.
 *
 * Pure and deterministic: the same text always asks the same questions with
 * the options in the same places (`placed`).
 */
export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 5;
export const WORD_MAX = 3;
export const OPTIONS = 4;

export type Comprehension = {
  id: string;
  kind: "word" | "sentence";
  /** The sentence of the text the question is about, in the variety. */
  said: string;
  /** The word inside `said`, for a word question. */
  focus?: string;
  /** Word questions: meanings in the bridge language (shown through `<Meaning>`). Sentence questions: lines in the reader's language. */
  options: readonly string[];
  answer: number;
  /** For a word question: the word and its meaning, to keep when it was missed. */
  keep?: { target: string; bridge: string };
};

const WORD = /\p{L}+/gu;
/** Words this short are mostly the little words every sentence has. */
const SHORTEST = 4;

function wordQuestions(id: string, sentences: readonly { target: string }[], meanings: ReadonlyMap<string, string>, pool: readonly string[]): Comprehension[] {
  // Every vocabulary word of the text, once, where it first occurs.
  const found = new Map<string, { form: string; said: string; meaning: string }>();
  for (const s of sentences) {
    for (const m of s.target.matchAll(WORD)) {
      const key = m[0].toLocaleLowerCase();
      const meaning = meanings.get(key);
      if (!meaning || key.length < SHORTEST || found.has(key)) continue;
      found.set(key, { form: m[0], said: s.target, meaning });
    }
  }
  const inText = [...new Set([...found.values()].map((f) => f.meaning))];
  const out: Comprehension[] = [];
  const usedSaid = new Set<string>();
  // Longer words first: the likelier to have stopped a reader. Ties keep text order.
  const candidates = [...found.entries()].sort((a, b) => b[0].length - a[0].length);
  for (const [key, f] of candidates) {
    if (out.length >= WORD_MAX) break;
    if (usedSaid.has(f.said)) continue;
    const wrong = [...placed(inText.filter((m) => m !== f.meaning), `${id}:${key}:text`, (m) => m), ...placed(pool, `${id}:${key}:pool`, (m) => m)]
      .filter((m, i, all) => m !== f.meaning && all.indexOf(m) === i && !sameMeaning(m, f.meaning))
      .slice(0, OPTIONS - 1);
    if (wrong.length < 2) continue;
    const options = placed([f.meaning, ...wrong], `${id}:${key}:order`, (m) => m);
    usedSaid.add(f.said);
    out.push({ id: `${id}:word:${key}`, kind: "word", said: f.said, focus: f.form, options, answer: options.indexOf(f.meaning), keep: { target: f.form, bridge: f.meaning } });
  }
  return out;
}

/** Two glosses that share a word («gehen» and «gehen, laufen») are not a fair pair. */
function sameMeaning(a: string, b: string): boolean {
  const words = (s: string) => new Set(s.toLocaleLowerCase().split(/[,;/]\s*|\s+/).filter((w) => w.length >= SHORTEST));
  const x = words(a);
  return [...words(b)].some((w) => x.has(w));
}

function sentenceQuestions(
  id: string,
  sentences: readonly { target: string }[],
  meaningOf: (index: number) => string | undefined,
  avoid: ReadonlySet<string>,
  want: number,
): Comprehension[] {
  const lines = sentences.map((s, i) => ({ said: s.target, meaning: meaningOf(i)?.trim() }));
  if (want <= 0 || lines.some((l) => !l.meaning) || new Set(lines.map((l) => l.meaning)).size < OPTIONS) return [];
  const out: Comprehension[] = [];
  for (const { said, meaning } of placed(lines, `${id}:sentences`, (l) => l.said)) {
    if (out.length >= want) break;
    if (avoid.has(said)) continue;
    // The other lines nearest in length: the closest a wrong answer can be.
    const wrong = lines
      .filter((l) => l.meaning !== meaning)
      .sort((a, b) => Math.abs(a.meaning!.length - meaning!.length) - Math.abs(b.meaning!.length - meaning!.length))
      .slice(0, OPTIONS - 1)
      .map((l) => l.meaning!);
    const options = placed([meaning!, ...wrong], `${id}:${said}:order`, (m) => m);
    out.push({ id: `${id}:sentence:${sentences.findIndex((s) => s.target === said)}`, kind: "sentence", said, options, answer: options.indexOf(meaning!) });
  }
  // In the order of the text.
  return out.sort((a, b) => sentences.findIndex((s) => s.target === a.said) - sentences.findIndex((s) => s.target === b.said));
}

export function comprehensionFor(opts: {
  id: string;
  sentences: readonly { target: string }[];
  /** Lowercased word → its one meaning in the bridge language (`wordMeanings`). */
  meanings: ReadonlyMap<string, string>;
  /** Meanings of the topic's own words, for wrong answers when the text has too few. */
  pool?: readonly string[];
  /** A sentence's meaning in the reader's language, when the text has it. */
  meaningOf: (index: number) => string | undefined;
}): Comprehension[] {
  const words = wordQuestions(opts.id, opts.sentences, opts.meanings, opts.pool ?? []);
  const room = Math.min(MAX_QUESTIONS - words.length, Math.max(MIN_QUESTIONS - words.length, 2));
  const sentences = sentenceQuestions(opts.id, opts.sentences, opts.meaningOf, new Set(words.map((w) => w.said)), room);
  return [...sentences, ...words].slice(0, MAX_QUESTIONS);
}

/** Whether the option picked is the answer. */
export function judged(question: Pick<Comprehension, "answer" | "options">, picked: number): boolean {
  return Number.isInteger(picked) && picked >= 0 && picked < question.options.length && picked === question.answer;
}
