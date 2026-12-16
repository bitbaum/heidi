import { listeningHeld } from "../check/held.ts";
import { wordPattern } from "../../text/words.ts";
import type { PracticeItem, QuestionItem, VerifyItem } from "../practice/types.ts";
import { pickOf, type RunScene } from "../situations/scene.ts";
import type { ReadingText } from "./text.ts";

/**
 * The questions after a text: the gist first, then a detail or two, then one
 * word in its sentence.
 *
 * NOTHING ABOUT THE LANGUAGE IS WRITTEN HERE. For a text made of the course's
 * own lines every question is one the course already has:
 *
 *   where   which situation this is — the scenes' own names;
 *   line    what a line means — the practice engine's question about that
 *           line (`RunScene.follow`), with its own wrong answers;
 *   word    what a word means here — the vocabulary's own meaning question,
 *           shown in the sentence of the text it occurs in.
 *
 * So an answer goes into the same ledger as practice, under the same id
 * (`item`). For a sourced text the gist and the detail cannot be derived:
 * they are written in the interface language, per text, in the dictionaries
 * (`authored`), and are marked as machine-written on the page. They are
 * about what the text says, never in the variety, so they cannot break it.
 *
 * Pure, and deterministic: the same text always asks the same questions in
 * the same order. The view moves the options (`placed`).
 */
export type ReadingQuestion = {
  id: string;
  kind: "where" | "line" | "word" | "authored";
  /** A line of the text the question is about, in the variety. */
  said?: string;
  /** The word inside `said` that is asked about. */
  focus?: string;
  /**
   * The options. Scene ids for `where`, bridge-language meanings for `line`
   * and `word`, and for `authored` the index of the question in the
   * dictionary (its options are there).
   */
  options: readonly string[];
  answer: number;
  /** The practice item this answer is recorded as, when it is one. */
  item?: PracticeItem;
};

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** A fixed shuffle: the order depends on the seed and nothing else. */
export function placed<T>(items: readonly T[], seed: string, key: (item: T) => string): T[] {
  return [...items].sort((a, b) => hash(`${seed}:${key(a)}`) - hash(`${seed}:${key(b)}`));
}

export const WHERE_OPTIONS = 3;
export const LINE_QUESTIONS = 2;

function whereQuestion(text: ReadingText, scenes: readonly Pick<RunScene, "id">[]): ReadingQuestion | null {
  if (!text.scene) return null;
  const others = placed(
    scenes.filter((s) => s.id !== text.scene),
    `${text.id}:where`,
    (s) => s.id,
  ).slice(0, WHERE_OPTIONS - 1);
  if (others.length < WHERE_OPTIONS - 1) return null;
  const options = placed([text.scene, ...others.map((s) => s.id)], `${text.id}:order`, (id) => id);
  return { id: `read:${text.id}:where`, kind: "where", options, answer: options.indexOf(text.scene) };
}

function lineQuestions(text: ReadingText, scene: RunScene | undefined): ReadingQuestion[] {
  if (!scene) return [];
  const inText = new Set(text.sentences.map((s) => s.line).filter((n): n is number => n !== undefined));
  const out: ReadingQuestion[] = [];
  for (const entry of placed(scene.follow.filter((f) => inText.has(f.line)), `${text.id}:lines`, (f) => String(f.line))) {
    if (out.length >= LINE_QUESTIONS) break;
    const said = scene.lines[entry.line]?.target;
    if (!said) continue;
    const authored = entry.items.find((i): i is QuestionItem => i.kind === "gist" && i.optionsIn === "bridge");
    if (authored) {
      out.push({ id: `read:${text.id}:line:${entry.line}`, kind: "line", said, options: authored.options, answer: authored.answer, item: authored });
      continue;
    }
    const verify = entry.items.find((i): i is VerifyItem => i.kind === "verify");
    // Not a line the listening check asks for its meaning (`check/held.ts`).
    const pick = verify && !listeningHeld(scene.id, entry.line) && pickOf(scene.lines, verify);
    if (verify && pick) out.push({ id: `read:${text.id}:line:${entry.line}`, kind: "line", said, options: pick.options, answer: pick.answer, item: verify });
  }
  // In the order the text has them.
  return out.sort((a, b) => text.sentences.findIndex((s) => s.target === a.said) - text.sentences.findIndex((s) => s.target === b.said));
}

/** Whether a line's own translation uses the meaning the vocabulary gives the word. */
function senseHolds(bridge: string | undefined, means: string | undefined): boolean {
  if (!bridge || !means) return false;
  return means.split(/[,;/]/).some((gloss) => gloss.trim() && wordPattern(gloss.trim()).test(bridge));
}

/**
 * One word of the text the vocabulary has a meaning question for.
 *
 * THE SENSE HAS TO BE THE SENTENCE'S. A written form can be two words («si»
 * is "to be" and "they"), so a word is asked about only where something says
 * which one it is: in a line of the course, its own translation uses the
 * vocabulary's meaning; in a sourced text, the pack names the word, chosen by
 * reading. Among the words that qualify, the hardest (by level), then the
 * first — the word most likely to have stopped a reader.
 */
function wordQuestion(text: ReadingText, meanings: readonly QuestionItem[], avoid: ReadonlySet<string>): ReadingQuestion | null {
  let best: { item: QuestionItem; said: string; focus: string; level: number; at: number } | null = null;
  for (const item of meanings) {
    const word = item.source.kind === "word" ? item.source.word : undefined;
    if (!word || /\s/.test(word)) continue;
    if (text.origin.kind !== "situation" && word !== text.word) continue;
    const at = text.sentences.findIndex(
      (s) => !avoid.has(s.target) && wordPattern(word).test(s.target) && (text.origin.kind !== "situation" || senseHolds(s.bridge, item.options[item.answer])),
    );
    if (at < 0) continue;
    const level = item.source.level ?? 1;
    if (best && (best.level > level || (best.level === level && best.at <= at))) continue;
    const said = text.sentences[at]!.target;
    best = { item, said, focus: said.match(wordPattern(word))![0], level, at };
  }
  if (!best) return null;
  return { id: `read:${text.id}:word`, kind: "word", said: best.said, focus: best.focus, options: best.item.options, answer: best.item.answer, item: best.item };
}

export type QuestionSources = {
  scenes: readonly RunScene[];
  /** The vocabulary's meaning questions (`kind: "meaning"`). */
  meanings: readonly QuestionItem[];
  /** How many questions the dictionaries hold for a sourced text. */
  authored: (textId: string) => number;
};

export function questionsFor(text: ReadingText, from: QuestionSources): ReadingQuestion[] {
  const scene = text.origin.kind === "situation" ? from.scenes.find((s) => s.id === text.scene) : undefined;
  const first: ReadingQuestion[] =
    text.origin.kind === "situation"
      ? [whereQuestion(text, from.scenes), ...lineQuestions(text, scene)].filter((q): q is ReadingQuestion => q !== null)
      : Array.from({ length: from.authored(text.id) }, (_, index) => ({
          id: `read:${text.id}:authored:${index}`,
          kind: "authored" as const,
          options: [String(index)],
          answer: 0,
        }));
  // A word already asked about as a whole line is not asked again.
  const word = wordQuestion(text, from.meanings, new Set(first.map((q) => q.said).filter((s): s is string => Boolean(s))));
  return word ? [...first, word] : first;
}
