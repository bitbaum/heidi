import { VARIETY } from "../../variety/active.ts";
import { DEFAULT_POOL, type Pool } from "../practice/pool.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { RunScene } from "../situations/scene.ts";
import type { PracticeItem } from "../practice/types.ts";
import { runScene as defaultRunScene } from "../situations/scenes.ts";
import { planOf, type Plan, type Subject } from "./mastery.ts";

/**
 * WHAT EACH SURFACE MEASURES, built from the packs, once.
 *
 * A situation page, a grammar page, a vocabulary group and Home all ask
 * `masteryOf` the same question about a different subject. The subject is
 * what is ASKED (`sittingPool`, so «Stimmt das?» claims and unaskable lines
 * are not counted against anyone), the words with their Zurich article from
 * the word list, and the grammar points those questions carry.
 *
 * Server-side: these read the packs, which do not travel to the browser. A
 * page passes the subject down; the browser adds the learner's records.
 */

/** What one course's mastery subjects are read from: its words' articles, its pools and its runs. */
export type MasterySource = {
  vocabulary: VarietyPack["vocabulary"];
  sittingPool: Pool["sittingPool"];
  runScene: (id: string) => RunScene | undefined;
};

export type Mastery = ReturnType<typeof masteryOf>;

/** A course's subjects and plans (`courseData(id).mastery`); the exports below are the build's own course's. */
export function masteryOf({ vocabulary, sittingPool, runScene }: MasterySource) {
  const ARTICLE = new Map<string, string | undefined>((vocabulary ?? []).map((e) => [e.target, e.article]));

  function topicsOf(items: readonly PracticeItem[]): string[] {
    const out = new Set<string>();
    for (const item of items) {
      if (item.source.kind === "grammar") out.add(item.source.topic);
      if (item.source.kind === "situation" && item.source.topic) out.add(item.source.topic);
    }
    return [...out].sort();
  }

  function wordsOf(items: readonly PracticeItem[], extra: readonly string[] = []): { target: string; article?: string }[] {
    const out = new Set<string>(extra);
    for (const item of items) if (item.source.kind === "word") out.add(item.source.word);
    return [...out].filter((w) => ARTICLE.has(w)).map((target) => ({ target, ...(ARTICLE.get(target) ? { article: ARTICLE.get(target) } : {}) }));
  }

  /** The word keys of the word questions among these: where their answers are kept (`evidence.ts`). */
  function wordKeys(items: readonly PracticeItem[]): string[] {
    return [...new Set(items.flatMap((i) => (i.source.kind === "word" ? [`words:${i.source.word}`] : [])))];
  }

  /** One situation: its questions, the words its lines teach, the grammar points its lines carry. */
  function sceneSubject(id: string): Subject {
    const items = sittingPool({ kind: "scene", id });
    const taught = (runScene(id)?.follow ?? []).flatMap((f) => (f.words ?? []).map((w) => w.word));
    const words = wordsOf(items, taught);
    return { key: `scenes:${id}`, keys: [`scenes:${id}`, ...wordKeys(items)], items, words, topics: topicsOf(items) };
  }

  /** One grammar topic: its own examples and the scene lines that use it. */
  function topicSubject(id: string): Subject {
    const items = sittingPool({ kind: "topic", id });
    return { key: `topics:${id}`, keys: [`topics:${id}`, ...wordKeys(items)], items, words: wordsOf(items), topics: [id] };
  }

  /** One group of the word list. */
  function groupSubject(id: string): Subject {
    const items = sittingPool({ kind: "group", id });
    // By word only: a word's answer also counts toward its group, and must not count twice.
    return { key: `groups:${id}`, keys: wordKeys(items), items, words: wordsOf(items), topics: topicsOf(items) };
  }

  /** Everything the course asks. */
  function courseSubject(): Subject {
    const items = sittingPool({ kind: "all" });
    return { key: "all", keys: ["all"], items, words: wordsOf(items), topics: topicsOf(items) };
  }

  /**
   * THE ONE WAY A SURFACE GETS A TOPIC: by its key. The situation page, Home,
   * the vocabulary page and the grammar page all resolve `scenes:…`,
   * `groups:…`, `topics:…` or `all` here, so a topic shown in two places is the
   * same plan, and `masteryOf` makes it the same number (`surfaces.test.ts`).
   * Null for a key that names nothing this course teaches.
   */
  function subjectFor(key: string): Subject | null {
    const [kind, ...rest] = key.split(":");
    const id = rest.join(":");
    if (kind === "all" && !id) return courseSubject();
    if (!id) return null;
    if (kind === "scenes") return runScene(id) ? sceneSubject(id) : null;
    if (kind === "topics" || kind === "groups") {
      const subject = kind === "topics" ? topicSubject(id) : groupSubject(id);
      return subject.items.length > 0 ? subject : null;
    }
    return null;
  }

  const PLANS = new Map<string, Plan>();

  /**
   * The plan for a key, built once per process (the packs do not change while
   * it runs). Only a real subject's plan is kept: the key arrives in a URL
   * (`/api/mastery/[key]`), and keeping a null for every key anybody typed
   * kept about 38 MB of heap per 200,000 made-up keys, in every course.
   */
  function planFor(key: string): Plan | null {
    const known = PLANS.get(key);
    if (known) return known;
    const subject = subjectFor(key);
    if (!subject) return null;
    const plan = planOf(subject);
    PLANS.set(key, plan);
    return plan;
  }

  return { sceneSubject, topicSubject, groupSubject, courseSubject, subjectFor, planFor };
}

/** The build's own course's. */
export const DEFAULT_MASTERY = masteryOf({ vocabulary: VARIETY.vocabulary, sittingPool: DEFAULT_POOL.sittingPool, runScene: defaultRunScene });
export const { sceneSubject, topicSubject, groupSubject, courseSubject, subjectFor, planFor } = DEFAULT_MASTERY;
