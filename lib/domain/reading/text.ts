import type { EntryMode } from "../../course/registry.ts";
import type { Role, SituationPack } from "../../situations/pack.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { ReadingPack, TextSource } from "../../variety/reading.ts";
import { STEP_OF } from "../practice/levels.ts";
import type { RunScene } from "../situations/scene.ts";
import { sentenceLevel, yardstickOf, type Level, type Yardstick } from "../vocabulary/distance.ts";

/**
 * A text to read: its sentences, where it comes from and how hard it is.
 *
 * THREE ORIGINS, IN THE ORDER THEY ARE TRUSTED.
 *
 *   source     written by a native writer and taken verbatim from a work
 *              whose licence allows it. It has no translation: nobody here
 *              may write one into a speaker's mouth.
 *   situation  the course's own lines, in the order the moment unfolds
 *              (`Situation.phrases`): one part of one scene, read as the
 *              exchange it is. Each line has its meaning.
 *   machine    written new for this course. None exists; the kind is here so
 *              that the day one does, the page has to say so.
 *
 * `reviewed` is false for every text today and the page says it once. It is
 * a field, not a constant, because a review will arrive text by text.
 */
export type ReadingSentence = {
  target: string;
  /** The line in the bridge language, where the course has it. */
  bridge?: string;
  /**
   * The line in a reader's own language, by language tag, for a text Heidi
   * wrote: what a reader who has no German is shown instead of the bridge.
   */
  meanings?: Readonly<Record<string, string>>;
  /** Who says it, in an exchange. */
  speaker?: Role;
  /** The line of the scene it is, for the ledger. */
  line?: number;
};

export type TextOrigin =
  | { kind: "source"; source: TextSource; whole: boolean }
  | { kind: "situation"; scene: string; part: number; parts: number }
  | { kind: "machine" };

export type ReadingText = {
  /** A URL segment. */
  id: string;
  /** Its own title in the variety, when it has one; a situation text takes its scene's name. */
  title?: string;
  /** The situation it belongs with. */
  scene?: string;
  /** The vocabulary headword to ask about, for a text with no translation to check a word against. */
  word?: string;
  sentences: readonly ReadingSentence[];
  /** Where each paragraph after the first begins, as sentence indexes. */
  paragraphs: readonly number[];
  origin: TextOrigin;
  /** Whether a speaker of the variety has read it for this course. */
  reviewed: boolean;
  level: Level;
  words: number;
  minutes: number;
};

const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;

export function wordCount(sentences: readonly Pick<ReadingSentence, "target">[]): number {
  return sentences.reduce((n, s) => n + (s.target.match(WORD)?.length ?? 0), 0);
}

/**
 * Words a minute for somebody reading a language they are learning, slowly
 * and with taps: 40. It makes 120 words three minutes, which is the pace the
 * page is laid out for; it is a planning figure, not a measurement.
 */
export const READING_WPM = 40;

export function minutesFor(words: number): number {
  return Math.max(1, Math.round(words / READING_WPM));
}

function finish(text: Omit<ReadingText, "words" | "minutes">): ReadingText {
  const words = wordCount(text.sentences);
  return { ...text, words, minutes: minutesFor(words) };
}

/** How hard one part of a scene is to read: its lines, by the scene they come from. */
export type ExchangeLevel = (scene: string, sentences: readonly ReadingSentence[]) => Level;

/** The mean of some lines' levels, as one of the three steps; none at all reads as everyday speech (3). */
function meanLevel(levels: readonly Level[]): Level {
  if (levels.length === 0) return 3;
  const mean = levels.reduce((a, b) => a + b, 0 as number) / levels.length;
  return Math.min(3, Math.max(1, Math.round(mean))) as Level;
}

/**
 * MEASURED, for a course entered from a language the learner has: the mean
 * of its lines' levels, each measured the way every exercise's level is
 * (`sentenceLevel`: how much of the line the bridge language gives away).
 */
export function measuredLevel(by: Yardstick): ExchangeLevel {
  return (_scene, sentences) => meanLevel(sentences.filter((s) => s.bridge).map((s) => sentenceLevel(s.target, s.bridge!, by)));
}

/**
 * DECLARED, for a course entered from zero: the mean of the CEFR bands its
 * writer put on each line (`Phrase.level`), as the three steps practice uses
 * (`STEP_OF`). Measured against an English gloss every line came out at 3,
 * so «easiest first» was only «shortest first» (all 18 Swiss French texts,
 * 2026-12-17). A line that declares nothing adds nothing.
 */
export function declaredLevel(situations: readonly SituationPack[]): ExchangeLevel {
  const scenes = new Map(situations.flatMap((pack) => pack.situations).map((scene) => [scene.id, scene]));
  return (scene, sentences) => {
    const phrases = scenes.get(scene)?.phrases ?? [];
    return meanLevel(sentences.flatMap((s) => {
      const band = s.line === undefined ? undefined : phrases[s.line]?.level;
      return band ? [STEP_OF[band]] : [];
    }));
  };
}

/** Measured or declared, by how the course is entered: the choice every exercise's level makes (`levelSourceFor`). */
export function exchangeLevelFor(entry: EntryMode, pack: VarietyPack, situations: readonly SituationPack[]): ExchangeLevel {
  return entry === "sibling" ? measuredLevel(yardstickOf(pack)) : declaredLevel(situations);
}

/**
 * One text per scene: its first part, as the practice run already cuts it
 * (`RunScene.parts`). The lines are the pack's, in the pack's order; nothing
 * is written here.
 */
export function situationTexts(scenes: readonly RunScene[], levelOf: ExchangeLevel): ReadingText[] {
  return scenes.flatMap((scene) => {
    const part = scene.parts[0];
    if (!part) return [];
    const sentences: ReadingSentence[] = scene.lines
      .filter((l) => l.index >= part.from && l.index <= part.to)
      .map((l) => ({ target: l.target, bridge: l.bridge, speaker: l.speaker, line: l.index }));
    if (sentences.length < 2) return [];
    return [
      finish({
        id: scene.id,
        scene: scene.id,
        sentences,
        paragraphs: [],
        origin: { kind: "situation", scene: scene.id, part: 0, parts: scene.parts.length },
        reviewed: scene.lines.every((l) => l.reviewed),
        level: levelOf(scene.id, sentences),
      }),
    ];
  });
}

/**
 * The sourced passages. Level 3 for all of them: real prose about a place,
 * with no line beside it in the bridge language to measure it against.
 */
export function sourcedTexts(pack: Pick<ReadingPack, "sourced">): ReadingText[] {
  return pack.sourced.map((text) =>
    finish({
      id: text.id,
      title: text.title,
      ...(text.scene ? { scene: text.scene } : {}),
      ...(text.word ? { word: text.word } : {}),
      sentences: text.sentences.map((target) => ({ target })),
      paragraphs: text.paragraphs,
      origin: { kind: "source", source: text.source, whole: text.whole },
      reviewed: false,
      level: 3,
    }),
  );
}

/** Easiest first: by level, then the shorter text. Stable, so equal texts keep the pack's order. */
export function ordered(texts: readonly ReadingText[]): ReadingText[] {
  return [...texts].sort((a, b) => a.level - b.level || a.words - b.words);
}

export type Length = "short" | "medium" | "long";

/** Three lengths, by words: up to 60, up to 120, more. */
export function lengthOf(text: Pick<ReadingText, "words">): Length {
  return text.words <= 60 ? "short" : text.words <= 120 ? "medium" : "long";
}

/** The first text that belongs with a scene. */
export function textForScene(texts: readonly ReadingText[], scene: string): ReadingText | undefined {
  return texts.find((text) => text.scene === scene);
}
