import { VARIETY } from "../../variety/active.ts";
import { sittingPool } from "../practice/pool.ts";
import type { PracticeItem } from "../practice/types.ts";
import { runScene } from "../situations/scenes.ts";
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

const ARTICLE = new Map<string, string | undefined>((VARIETY.vocabulary ?? []).map((e) => [e.target, e.article]));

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
export function sceneSubject(id: string): Subject {
  const items = sittingPool({ kind: "scene", id });
  const taught = (runScene(id)?.follow ?? []).flatMap((f) => (f.words ?? []).map((w) => w.word));
  const words = wordsOf(items, taught);
  return { key: `scenes:${id}`, keys: [`scenes:${id}`, ...wordKeys(items)], items, words, topics: topicsOf(items) };
}

/** One grammar topic: its own examples and the scene lines that use it. */
export function topicSubject(id: string): Subject {
  const items = sittingPool({ kind: "topic", id });
  return { key: `topics:${id}`, keys: [`topics:${id}`, ...wordKeys(items)], items, words: wordsOf(items), topics: [id] };
}

/** One group of the word list. */
export function groupSubject(id: string): Subject {
  const items = sittingPool({ kind: "group", id });
  // By word only: a word's answer also counts toward its group, and must not count twice.
  return { key: `groups:${id}`, keys: wordKeys(items), items, words: wordsOf(items), topics: topicsOf(items) };
}

/** Everything the course asks. */
export function courseSubject(): Subject {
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
export function subjectFor(key: string): Subject | null {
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

const PLANS = new Map<string, Plan | null>();

/** The plan for a key, built once per process (the packs do not change while it runs). */
export function planFor(key: string): Plan | null {
  if (!PLANS.has(key)) {
    const subject = subjectFor(key);
    PLANS.set(key, subject ? planOf(subject) : null);
  }
  return PLANS.get(key)!;
}
