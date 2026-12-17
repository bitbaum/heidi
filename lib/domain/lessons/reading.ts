import type { RunScene } from "../situations/scene.ts";
import type { PracticeItem } from "../practice/types.ts";
import { saysWord } from "../../text/words.ts";
import { resembles } from "../../text/look-alike.ts";

/** A word of the course's vocabulary: its form in the variety and its meaning. */
export type VocabularyWord = { target: string; bridge: string };

/**
 * Whether the line's German says the meaning: «mir» is «wir» in «Mir händ
 * …» and «mir» in «Mir isch chalt», «si» is «sein» or «sie». A word from a
 * list (not asked in this line by the run) is named only where its meaning
 * is a word of the line's German, so it is never named in its other sense.
 */
function shownIn(bridge: string, means: string): boolean {
  return means.split(/[,;]/).some((part) => {
    const word = part.trim().split(/\s+/).pop();
    return Boolean(word) && saysWord(bridge, word!);
  });
}

/** As like its German as this, a word is read off it and not worth a line of the reading (`questions/standard.ts`). */
const COGNATE = 0.7;

/** One thing to notice: a word of the situation, what it means, and the line it is said in. */
export type ReadingPoint = { word: string; means: string; target: string; bridge: string };

/** How many words a reading names: a couple of minutes, not a chapter. */
export const READING_WORDS = 5;

/**
 * WHAT A LESSON'S READING SAYS, from the course's own data only.
 *
 * The words of the situation that a reader of German does not get for free
 * (the run asks exactly these, `WordAsk` in `scene.ts`), each with its
 * meaning and the first line it is said in, line and German side by side.
 * Nothing is written for the lesson, so nothing can be made up, and every
 * situation of every course has a reading the day it has a run. A lesson
 * that wants more (a story, a rule) adds it beside this, not instead.
 */
export function readingOf(scene: RunScene, meanings: readonly PracticeItem[] = [], vocabulary: readonly VocabularyWord[] = [], most = READING_WORDS): ReadingPoint[] {
  const out: ReadingPoint[] = [];
  const seen = new Set<string>();
  for (const entry of scene.follow) {
    const line = scene.lines[entry.line];
    if (!line) continue;
    for (const ask of entry.words ?? []) {
      const key = ask.word.toLocaleLowerCase("de");
      if (seen.has(key) || ask.contrast) continue;
      seen.add(key);
      out.push({ word: ask.word, means: ask.means, target: line.target, bridge: line.bridge });
      if (out.length >= most) return out;
    }
  }
  // Then the course's own meaning questions for words said in the situation
  // (`meaning:<word>`): a scene whose run asks no word in its line still
  // has words a reader of German does not know.
  for (const item of meanings) {
    if (item.kind !== "meaning" || !item.focus) continue;
    const key = item.focus.toLocaleLowerCase("de");
    if (seen.has(key)) continue;
    const means = item.options[item.answer];
    if (!means) continue;
    const line = scene.lines.find((l) => l.direction === "hear" && saysWord(l.target, item.focus!) && shownIn(l.bridge, means));
    if (!line) continue;
    seen.add(key);
    out.push({ word: item.focus, means, target: line.target, bridge: line.bridge });
    if (out.length >= most) return out;
  }
  // Last, the vocabulary: a word of the course said in the situation, not a
  // look-alike of its German («Zmorge», not «Kafi»).
  for (const word of vocabulary) {
    const key = word.target.toLocaleLowerCase("de");
    if (seen.has(key) || word.target.includes(" ") || resembles(word.target, word.bridge) >= COGNATE) continue;
    const line = scene.lines.find((l) => saysWord(l.target, word.target) && shownIn(l.bridge, word.bridge));
    if (!line) continue;
    seen.add(key);
    out.push({ word: word.target, means: word.bridge, target: line.target, bridge: line.bridge });
    if (out.length >= most) break;
  }
  return out;
}

/** The points of a reading said in one line: the line once, its words together. */
export type ReadingLine = { target: string; bridge: string; words: { word: string; means: string }[] };

/**
 * The reading by line, in the order the lines first come. Two words of one
 * line («no» and «öppis» in «Isch no öppis Bsunders?») printed the line
 * twice, one under the other (walked 2026-12-16).
 */
export function byLine(points: readonly ReadingPoint[]): ReadingLine[] {
  const lines = new Map<string, ReadingLine>();
  for (const p of points) {
    const line = lines.get(p.target) ?? { target: p.target, bridge: p.bridge, words: [] };
    line.words.push({ word: p.word, means: p.means });
    lines.set(p.target, line);
  }
  return [...lines.values()];
}

