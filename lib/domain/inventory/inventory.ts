import type { PracticeItem } from "../practice/types.ts";

/**
 * WHAT THE COURSE HOLDS, counted from the material itself.
 *
 * WHY. "How many words do we have? How many exercises, of which kinds? Do we
 * even know?" (George, 2026-12-03). Nobody did. The practice pool, the word
 * list and the situations were each counted where a page happened to need a
 * figure (`investors.ts`, `paper.ts`, the landing page), three times and
 * never as a whole, so nothing said that a course of 4,816 questions stands
 * on 269 words, or that verb forms are 358 questions and articles 13.
 *
 * ONE COUNT. Everything here is derived from the same packs the pages render
 * and the same items a sitting draws from, so the figures cannot drift from
 * the product, and every other place that states one of them reads it from
 * here (`current.ts`).
 *
 * WHAT IT IS FOR. Deciding what to write next: the thin places are named
 * (`thin`), not left to be noticed. And a second course is measured by the
 * same function on its own pack, so two courses are compared like with like.
 *
 * Pure: material in, counts out. Nothing here names a language.
 */

export type Count = { id: string; n: number };

export type Inventory = {
  /** Everything a sitting could ask. */
  questions: number;
  /** By the kind of question (`PracticeItem["kind"]`). */
  byKind: Count[];
  /** By what a question tests (`kinds/meta.ts`). */
  bySkill: Count[];
  /** By where a question comes from: a situation line, a word, a grammar topic, a sound rule. */
  bySource: Count[];
  /** By how far the taught form is from the bridge language: 1 like it, 2 by a rule, 3 different. */
  byLevel: Count[];
  vocabulary: {
    words: number;
    byGroup: Count[];
    /** Words that carry forms (a verb's persons, a noun's plural), and how many forms in all. */
    withForms: number;
    forms: number;
    withArticle: number;
    withExample: number;
    /** Words that look like a word of the bridge language and mean something else. */
    traps: number;
  };
  grammar: {
    topics: number;
    examples: number;
    /** Questions that practise each topic: its own and the situation lines that turn on it. */
    perTopic: Count[];
  };
  situations: {
    scenes: number;
    lines: number;
    domains: { id: string; scenes: number; lines: number }[];
  };
  /** Texts on the reading shelf. */
  reading: number;
  /** Listening sources in the register. */
  listening: number;
};

export type InventoryInput = {
  items: readonly PracticeItem[];
  /** What a kind of question tests (`kinds/meta.ts`). */
  skillOf: (kind: PracticeItem["kind"]) => string;
  vocabulary: readonly { group: string; forms?: readonly unknown[]; article?: unknown; example?: unknown; mistakenFor?: unknown }[];
  grammar: readonly { id: string; examples: readonly unknown[] }[];
  domains: readonly { id: string; scenes: readonly { phrases: readonly unknown[] }[] }[];
  reading: number;
  listening: number;
};

/** Largest first; equal counts by id, so the same material always lists the same way. */
function tally(ids: readonly string[], order?: readonly string[]): Count[] {
  const counts = new Map<string, number>(order?.map((id) => [id, 0]));
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts].map(([id, n]) => ({ id, n })).sort((a, b) => b.n - a.n || a.id.localeCompare(b.id));
}

/** The topics a question practises: the one it explains and the one its line turns on, once each. */
function topicsOf(item: PracticeItem): string[] {
  const explains = "explains" in item && typeof item.explains === "string" ? item.explains : null;
  const turnsOn = item.source.kind === "grammar" || item.source.kind === "situation" ? (item.source.topic ?? null) : null;
  return [...new Set([explains, turnsOn].filter((t): t is string => Boolean(t)))];
}

export function inventoryOf(input: InventoryInput): Inventory {
  const { items, vocabulary, grammar, domains } = input;
  const lines = (scenes: readonly { phrases: readonly unknown[] }[]) => scenes.reduce((n, scene) => n + scene.phrases.length, 0);
  return {
    questions: items.length,
    byKind: tally(items.map((item) => item.kind)),
    bySkill: tally(items.map((item) => input.skillOf(item.kind))),
    bySource: tally(items.map((item) => item.source.kind)),
    byLevel: tally(items.flatMap((item) => ("level" in item.source && item.source.level ? [String(item.source.level)] : []))).sort((a, b) => a.id.localeCompare(b.id)),
    vocabulary: {
      words: vocabulary.length,
      byGroup: tally(vocabulary.map((word) => word.group)),
      withForms: vocabulary.filter((word) => (word.forms?.length ?? 0) > 0).length,
      forms: vocabulary.reduce((n, word) => n + (word.forms?.length ?? 0), 0),
      withArticle: vocabulary.filter((word) => Boolean(word.article)).length,
      withExample: vocabulary.filter((word) => Boolean(word.example)).length,
      traps: vocabulary.filter((word) => Boolean(word.mistakenFor)).length,
    },
    grammar: {
      topics: grammar.length,
      examples: grammar.reduce((n, topic) => n + topic.examples.length, 0),
      // Every topic is listed, also one no question practises: that zero is the finding.
      perTopic: tally(items.flatMap(topicsOf), grammar.map((topic) => topic.id)),
    },
    situations: {
      scenes: domains.reduce((n, domain) => n + domain.scenes.length, 0),
      lines: domains.reduce((n, domain) => n + lines(domain.scenes), 0),
      domains: domains.map((domain) => ({ id: domain.id, scenes: domain.scenes.length, lines: lines(domain.scenes) })),
    },
    reading: input.reading,
    listening: input.listening,
  };
}

/** Questions under which a grammar topic cannot fill a few sittings without repeating itself. Ours. */
export const THIN_TOPIC = 20;
/** Share of all questions under which a tested skill is hardly practised. Ours. */
export const THIN_SKILL_SHARE = 0.02;
/** Questions per word under which the course leans on few words. A figure to read, not a verdict. */
export function questionsPerWord(inventory: Inventory): number {
  return inventory.vocabulary.words === 0 ? 0 : Math.round(inventory.questions / inventory.vocabulary.words);
}

/** The thin places, named: what to write next. */
export function thin(inventory: Inventory): { topics: Count[]; skills: Count[] } {
  return {
    topics: inventory.grammar.perTopic.filter((topic) => topic.n < THIN_TOPIC).sort((a, b) => a.n - b.n || a.id.localeCompare(b.id)),
    skills: inventory.bySkill.filter((skill) => inventory.questions > 0 && skill.n / inventory.questions < THIN_SKILL_SHARE),
  };
}
