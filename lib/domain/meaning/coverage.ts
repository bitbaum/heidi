import type { SituationPack } from "../../situations/pack.ts";
import type { GlossSet } from "../../variety/gloss.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { bridgeTextsOf } from "../practice/glossed.ts";
import type { PracticeItem, QuestionItem, QuestionKind } from "../practice/types.ts";

/**
 * What a gloss set is expected to cover, and how much of it one does.
 *
 * Three kinds of bridge form reach a learner as a meaning: the gloss of a
 * word, the translation of a scene line, and the meaning texts of the
 * hand-written questions (an answer option that is a meaning, the sentence a
 * transformation starts from, what a heard phrase means), and a fourth: the
 * example sentence of a word. A gloss set has one section for each, keyed by
 * the bridge form.
 *
 * Shared by the test that refuses a key nothing refers to and the script
 * that prints coverage, so the two cannot disagree about what "all" is.
 */
export type GlossSection = "vocabulary" | "phrases" | "authored" | "examples";

export const GLOSS_SECTIONS: readonly GlossSection[] = ["vocabulary", "phrases", "authored", "examples"];

export type Glossable = Readonly<Record<GlossSection, ReadonlySet<string>>>;

export function glossable(
  pack: VarietyPack,
  situations: readonly SituationPack[],
  items: readonly PracticeItem[],
  /** The answers of the listening checks people can take (`check/listening.ts`): their wrong meanings are in no scene. */
  heard: readonly string[] = [],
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
  // Every wrong meaning a tight field may offer (`VarietyPack.fieldDecoys`),
  // used or not today: which ones a question picks moves with the fields, and
  // a decoy without its gloss would drop that question for the reader.
  for (const decoy of Object.values(pack.fieldDecoys ?? {}).flat()) add(decoy);
  heard.forEach(add);
  // A word's example sentence: shown under an answer and on the word's page.
  const examples = new Set<string>();
  for (const word of pack.vocabulary ?? []) {
    const bridge = word.example?.bridge;
    if (bridge && !vocabulary.has(bridge) && !phrases.has(bridge) && !authored.has(bridge)) examples.add(bridge);
  }
  // A grammar topic's choice drill prints its sentence's meaning under the
  // gap (`kinds/drill.ts`), and a question whose meaning has no gloss is not
  // asked in that language (`glossed.ts`): without these a reader of the
  // English site would get none of a topic's choices.
  for (const topic of pack.grammar ?? []) {
    for (const drill of topic.drills ?? []) {
      const bridge = drill.bridge;
      if (drill.ask === "choose" && !vocabulary.has(bridge) && !phrases.has(bridge) && !authored.has(bridge)) examples.add(bridge);
    }
  }
  // And whatever else a question prints as a meaning: the session does not ask
  // it in a language that lacks one of these (`glossedOnly`).
  for (const bridge of items.flatMap(bridgeTextsOf)) {
    if (!vocabulary.has(bridge) && !phrases.has(bridge) && !authored.has(bridge)) examples.add(bridge);
  }
  return { vocabulary, phrases, authored, examples };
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
