import { domainOf, sceneById } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { sameWords, tilesOf } from "./kinds/build.ts";
import { lookAlike } from "./kinds/question.ts";
import type { TranslateItem } from "./types.ts";

/**
 * A typed question answered by TAPPING: the course sentence's own words,
 * shuffled by the screen, and a few real words that are not in it.
 *
 * THE OWNER, 2026-12-03, on a «How do you say that in Zurich German?» asked
 * for the second time: "If they don't feel like typing, can they just click
 * and then some words appear that they can actually click and then throw it
 * into that bucket? … We already have that technology." The build kind is
 * that technology; this gives every typed sentence its tiles.
 *
 * THE DECOYS ARE THE COURSE'S OWN WORDS, never made up: words of the other
 * lines of the same scene, the other examples of the same grammar topic, or
 * the other words of the same vocabulary group — and only when those run
 * short, the next shelf out (the scene's domain, every topic, every word).
 * Among them, the ones that LOOK like a word of the sentence first
 * (`lookAlike`, the measure the meaning question ranks its wrong answers by):
 * «nämed» beside «nimm» asks for knowledge, «Spital» beside «Glas» does not.
 *
 * MARKED BY THE MACHINE, unlike typing. Tiles can only rebuild the course's
 * own spelling, so comparing the order with the course line (case and the
 * punctuation around words ignored, `sameWords`) cannot tell somebody their
 * spelling is wrong — the reason typed answers are never graded (§6) does not
 * arise.
 */
export type Tiles = {
  /** The sentence's words, in order, punctuation kept on its word (`tilesOf`). */
  words: string[];
  /** Words that are not in the sentence. */
  extra: string[];
};

/** How many decoys: two for a short line, three from five words on. */
export function decoyCount(words: readonly string[]): number {
  return words.length <= 4 ? 2 : 3;
}

const bare = (word: string) => word.replace(/^[«»„“"'(]+|[«»„“"'),.!?;:—–…]+$/g, "");

/** A small stable number from a string, so the same question gets the same decoys. */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/**
 * Up to `count` words from `shelves` (nearest first) that are not in
 * `sentence`, the most look-alike first on each shelf. A shelf is only reached
 * when the nearer ones have run out.
 *
 * Left out: words of fewer than three letters (an «es» for an «e» is a
 * second right answer more often than a wrong one), any word the sentence
 * already has (case and punctuation ignored), and any word that differs from
 * one of the sentence's only by accents.
 */
export function decoysFrom(
  sentence: string,
  shelves: readonly (readonly string[])[],
  { count, seed, locale }: { count: number; seed: string; locale: string },
): string[] {
  const own = tilesOf(sentence).map(bare).filter(Boolean);
  const lower = new Set(own.map((w) => w.toLocaleLowerCase(locale)));
  const taken = new Set<string>();
  const out: string[] = [];
  for (const shelf of shelves) {
    if (out.length >= count) break;
    const ranked = shelf
      .flatMap((line) => tilesOf(line))
      .map(bare)
      .filter((word) => {
        const key = word.toLocaleLowerCase(locale);
        if ([...word].length < 3 || !/\p{L}/u.test(word) || lower.has(key) || taken.has(key)) return false;
        taken.add(key);
        return true;
      })
      .map((word) => ({ word, score: Math.max(0, ...own.map((w) => lookAlike(word, w))), turn: hash(`${seed}:${word}`) }))
      // Same letters once accents are folded: a homograph, not a wrong word.
      .filter((c) => c.score < 1)
      .sort((a, b) => b.score - a.score || a.turn - b.turn);
    for (const { word } of ranked) {
      if (out.length >= count) break;
      out.push(word);
    }
  }
  return out;
}

/** The sentences next to a translate question, nearest shelf first. */
function shelvesOf(item: TranslateItem): string[][] {
  const vocabulary = DISPLAY.vocabulary;
  const everyWord = vocabulary.map((entry) => entry.target);
  const source = item.source;
  if (source.kind === "situation") {
    const scene = sceneById(source.scene);
    if (!scene) return [everyWord];
    const domain = domainOf(scene);
    return [
      scene.phrases.filter((_, index) => index !== source.line).map((phrase) => phrase.target),
      (domain?.scenes ?? []).filter((other) => other.id !== scene.id).flatMap((other) => other.phrases.map((phrase) => phrase.target)),
      everyWord,
    ];
  }
  if (source.kind === "grammar") {
    const topic = DISPLAY.grammar.find((g) => g.id === source.topic);
    return [
      (topic?.examples ?? []).map((example) => example.target).filter((target) => target !== item.answer),
      DISPLAY.grammar.flatMap((g) => g.examples.map((example) => example.target)),
      everyWord,
    ];
  }
  if (source.kind === "word") {
    const group = vocabulary.filter((entry) => entry.group === source.group && entry.target !== source.word);
    return [
      group.flatMap((entry) => [entry.target, ...(entry.example ? [entry.example.target] : [])]),
      everyWord,
    ];
  }
  return [everyWord];
}

/** The tiles for a translate question: its words, and the decoys next to it. */
export function tilesFor(item: TranslateItem): Tiles {
  const words = tilesOf(item.answer);
  const locale = DISPLAY.spelling.locale;
  return { words, extra: decoysFrom(item.answer, shelvesOf(item), { count: decoyCount(words), seed: item.id, locale }) };
}

/** Whether the tiles put down are the course line, in order. */
export function tapsRight(placed: readonly string[], answer: string, locale: string): boolean {
  return sameWords(placed, tilesOf(answer), locale);
}
