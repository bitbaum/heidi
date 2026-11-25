import type { SituationPack } from "../../situations/pack.ts";
import type { GlossSet } from "../../variety/gloss.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { PracticeItem, QuestionItem, QuestionKind } from "../practice/types.ts";

/**
 * What a gloss set is expected to cover, and how much of it one does.
 *
 * Three kinds of bridge form reach a learner as a meaning: the gloss of a
 * word, the translation of a scene line, and the meaning texts of the
 * hand-written questions (an answer option that is a meaning, the sentence a
 * transformation starts from, what a heard phrase means). A gloss set has one
 * section for each, keyed by the bridge form.
 *
 * Shared by the test that refuses a key nothing refers to and the script
 * that prints coverage, so the two cannot disagree about what "all" is.
 */
export type GlossSection = "vocabulary" | "phrases" | "authored";

export const GLOSS_SECTIONS: readonly GlossSection[] = ["vocabulary", "phrases", "authored"];

export type Glossable = Readonly<Record<GlossSection, ReadonlySet<string>>>;

export function glossable(
  pack: VarietyPack,
  situations: readonly SituationPack[],
  items: readonly PracticeItem[],
): Glossable {
  const vocabulary = new Set((pack.vocabulary ?? []).map((w) => w.bridge));
  const phrases = new Set(situations.flatMap((p) => p.situations).flatMap((s) => s.phrases.map((l) => l.bridge)));
  const authored = new Set<string>();
  const add = (text: string | undefined) => {
    if (text && !vocabulary.has(text) && !phrases.has(text)) authored.add(text);
  };
  for (const item of items) {
    // Only a question (`QuestionItem`) carries meaning texts of its own.
    if (!isQuestion(item)) continue;
    if (item.optionsIn === "bridge") item.options.forEach(add);
    add(item.german);
    add(item.listen?.means);
  }
  return { vocabulary, phrases, authored };
}

const QUESTION_KINDS: readonly QuestionKind[] = ["reply", "gist", "transform", "clock", "meaning"];

function isQuestion(item: PracticeItem): item is QuestionItem {
  return (QUESTION_KINDS as readonly string[]).includes(item.kind);
}

export type Coverage = { section: GlossSection; glossed: number; total: number };

export function coverageOf(set: GlossSet, expected: Glossable): Coverage[] {
  return GLOSS_SECTIONS.map((section) => ({
    section,
    glossed: [...expected[section]].filter((bridge) => Object.hasOwn(set[section], bridge)).length,
    total: expected[section].size,
  }));
}

/** Keys of a set that no entry of the course carries any more. */
export function orphans(set: GlossSet, expected: Glossable): string[] {
  return GLOSS_SECTIONS.flatMap((section) =>
    Object.keys(set[section])
      .filter((bridge) => !expected[section].has(bridge))
      .map((bridge) => `${section}: ${bridge}`),
  );
}
