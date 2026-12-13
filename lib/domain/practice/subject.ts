import type { PracticeItem } from "./types.ts";

/**
 * One thing a question is ABOUT: a word, a line of a scene, a rule. Two
 * questions about the same thing in one sitting give each other's answer away
 * («Stimmt das?» on a line, then building the same line), and are also the
 * sameness the learner reported. One per sitting, while there is a choice.
 *
 * Its own module so the answer recorder (`record.ts`, `stats.ts`) can key a
 * word's history by it without importing every question generator.
 */
export function subjectOf(item: Pick<PracticeItem, "id" | "source">): string {
  const source = item.source;
  switch (source.kind) {
    case "word":
      return `word:${source.word}`;
    case "situation":
      return source.line === undefined ? `item:${item.id}` : `line:${source.scene}:${source.line}`;
    case "rule":
      return `rule:${source.rule}`;
    // One concept is one subject: «furzen» and «pupsen» both answer «Blähungen haben».
    case "ladder":
      return `ladder:${source.ladder}`;
    default:
      return `item:${item.id}`;
  }
}
