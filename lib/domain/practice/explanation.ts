import type { LessonId, PracticeItem } from "./types.ts";
import { linesSayingWord, sceneById, scenesSayingWord, type DisplayPhrase } from "../../situations/display.ts";
import { otherLines, ruleOf, type CourseLine } from "../questions/standard.ts";
import { DISPLAY } from "../../variety/display.ts";

/**
 * What can honestly be said about a question once it has been answered.
 *
 * WHY THIS EXISTS. Reported after a translate item: "when i answer questions,
 * i need to see explanations and be able to practice it. this is not an
 * explanation for that exercise." It was not. The only explanation in the
 * practice UI was one line — a grammar topic's title and rule — and it lived
 * inside the multiple-choice verdict. Translate, reveal and card never rendered
 * it at all, so the reporter, having typed a sentence about modal particles,
 * was told only that Zurich German has no fixed spelling.
 *
 * So the decision "what explains this item" is made here, once, as a pure
 * function over the item and the published packs — and every view renders
 * whatever it returns. Six render sites cannot drift from each other when
 * none of them decides anything.
 *
 * EVERYTHING HERE IS PACK DATA OR POINTS AT IT. Synonyms, opposites, other
 * ways to say a thing and a short text using a word were asked for too, and
 * none of them are in the packs — both packs are still `nativeReviewed:
 * false`, and inventing forty synonyms per word would be unreviewed content
 * presented as reference. Those go to Heidi on one tap instead, where the
 * answer arrives in the chat as the model's, not as the product's.
 */
export type Explanation = {
  /** A grammar topic id that explains the item. */
  topic?: string;
  /** The situation the item came from, and the line in its conversation. */
  scene?: {
    id: string;
    line?: number;
    before?: DisplayPhrase;
    phrase?: DisplayPhrase;
    after?: DisplayPhrase;
  };
  /** The vocabulary entry for the word the item is about, when there is one. */
  word?: (typeof DISPLAY.vocabulary)[number];
  /** Other situations the word is said in — its life outside this question. */
  saidIn: string[];
  /** The whole dialect sentence, un-blanked, when the item has one. */
  sentence?: string;
  /** The single word in focus, when the item has one. */
  term?: string;
  /**
   * The item's own teaching point: a closed key the dictionaries render, and
   * the pack strings its placeholders take. Only template-built items carry
   * one — see `QuestionItem.lesson`.
   */
  lesson?: { id: LessonId; slots: Readonly<Record<string, string>> };
  /** The Zurich word the answer turned on, and its German. */
  listen?: { word: string; means: string };
  /**
   * Other course lines with the same word, with their German (the
   * standard's fourth rule, `questions/standard.ts`): what carries the
   * answer to the next sentence. For a word with two meanings, `other` is a
   * line where it means the other thing.
   */
  also?: { same: readonly CourseLine[]; other: readonly CourseLine[] };
};

const GAP = /_{2,}/;

function fold(s: string): string {
  return s.trim().toLocaleLowerCase();
}

/**
 * Which grammar topic explains this item.
 *
 * Source first, because it is the more specific claim: a cloze cut from
 * `am-progressive` is about `am-progressive`, whatever kind it is. An article
 * question came from a noun, but what explains it is the article system, which
 * the kind carries as `explains`.
 */
export function topicOf(item: PracticeItem): string | undefined {
  const source = item.source;
  if (source.kind === "grammar") return source.topic;
  if (source.kind === "situation") return source.topic;
  return "explains" in item ? item.explains : undefined;
}

/** The word this item is about, if it is about one word. */
function termOf(item: PracticeItem): string | undefined {
  if (item.source.kind === "word") return item.source.word;
  switch (item.kind) {
    case "cloze":
      return item.answer;
    case "card":
      return item.prompt;
    case "article":
      return item.noun;
    case "form":
      return item.word;
    case "pick":
      return item.options[item.answer];
    case "pair":
      // Asked either way round: "which is the Zurich form" or "which is the
      // Standard German one". The dialect word is the answer in the first case
      // and the OTHER option in the second — both are about the same word.
      return item.variety === "target" ? item.options[item.answer] : item.options[item.answer === 0 ? 1 : 0];
    default:
      return undefined;
  }
}

/** The full dialect sentence, with any gap filled back in. */
function sentenceOf(item: PracticeItem, phrase: DisplayPhrase | undefined): string | undefined {
  if (phrase) return phrase.target;
  switch (item.kind) {
    case "cloze":
      return GAP.test(item.prompt) ? item.prompt.replace(GAP, item.answer) : item.prompt;
    case "translate":
    case "build":
      return item.answer;
    case "verify":
      return item.said;
    case "recall":
      return item.prompt;
    // The sentence that WAS the answer, so "other ways to say it" asks about
    // the Zurich line rather than about the German prompt.
    case "transform":
      return item.options[item.answer];
    case "clock":
      return item.said;
    case "meaning":
      return item.said !== item.focus ? item.said : undefined;
    default:
      return undefined;
  }
}

export function explanationFor(item: PracticeItem): Explanation {
  const out: Explanation = { saidIn: [] };

  if ("lesson" in item && !item.relation) {
    const rule = ruleOf({ id: item.lesson, slots: item.slots ?? {} });
    if (rule) out.lesson = rule;
    if (item.listen) out.listen = item.listen;
  }

  const topic = topicOf(item);
  if (topic) out.topic = topic;

  let phrase: DisplayPhrase | undefined;
  if (item.source.kind === "situation") {
    const scene = sceneById(item.source.scene);
    if (scene) {
      const line = item.source.line;
      out.scene = { id: scene.id };
      if (line !== undefined && scene.phrases[line]) {
        phrase = scene.phrases[line];
        out.scene = {
          id: scene.id,
          line,
          before: scene.phrases[line - 1],
          phrase,
          after: scene.phrases[line + 1],
        };
      }
    }
  }

  const sentence = sentenceOf(item, phrase);
  if (sentence) out.sentence = sentence;

  const term = termOf(item);
  if (term && term.trim()) {
    out.term = term.trim();
    const entry = DISPLAY.vocabulary.find((w) => fold(w.target) === fold(term));
    if (entry) out.word = entry;
    out.saidIn = scenesSayingWord(term)
      .map((s) => s.id)
      .filter((id) => id !== out.scene?.id)
      .slice(0, 3);
    // Only a single word: a gap or a form of a sentence is about its line.
    if (!/\s/.test(term.trim())) {
      const sense = DISPLAY.senses[fold(term)];
      const found = otherLines(
        term.trim(),
        linesSayingWord(term).map(({ phrase }) => ({ target: phrase.target, bridge: phrase.bridge })),
        { ...(out.sentence ? { not: out.sentence } : {}), ...(sense ? { cues: sense.cues, otherCues: sense.otherCues } : {}) },
      );
      if (found.same.length > 0 || found.other.length > 0) out.also = found;
    }
  }

  return out;
}

/**
 * The whole line a question showed only part of, with its meaning — for the
 * moment after the answer (`exercises/chrome.tsx`).
 *
 * Only for the kinds whose question is a FRAGMENT: a gap, a word in its
 * sentence, a noun, a verb, a form. A question that already showed a whole
 * line and its meaning (a translation, a «Stimmt das?», a reply) gets
 * nothing: printing the same sentence twice, two fingers apart, was reported
 * from a phone on 2026-11-28 as teaching nothing.
 */
export function wholeLineOf(item: PracticeItem, e: Explanation = explanationFor(item)): { target: string; bridge: string } | undefined {
  const fragment = item.kind === "cloze" || item.kind === "meaning" || item.kind === "article" || item.kind === "form" || item.kind === "pair";
  if (!fragment) return undefined;
  const line = e.scene?.phrase ?? e.word?.example;
  return line && line.target.trim() && line.bridge.trim() ? { target: line.target, bridge: line.bridge } : undefined;
}

/** True when there is nothing at all to show — the case this exists to end. */
export function isEmpty(e: Explanation): boolean {
  return !e.topic && !e.scene && !e.word && !e.sentence && !e.term && !e.lesson;
}
