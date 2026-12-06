import type { VarietyPack } from "../../variety/pack.ts";
import { decodeInterests, type Interest } from "../../listening/interests.ts";
import { NEWS, runNews, type Candidate, type NewsSource, type NewsStore, type Registry, type RunReport, type Teller } from "../../server/news/index.ts";
import { interestsOfText, type Fields } from "./feed.ts";
import type { ReadingSentence } from "./text.ts";
import { writeText, type Ask, type Reader, type StoryQuestion } from "./written.ts";

/**
 * Heidi's half of the daily story batch. The plumbing (feeds, the source
 * rules with the own-words class, dedupe, the day's cap, the free-pool guard,
 * the copy check) is `lib/server/news/`; what is Heidi's is here and plugs in
 * as its `Teller`: the retelling in the variety at a learner's level, with
 * meanings for the readers and the questions from the same call, through the
 * same purity gate and doubt check as every other text (`writeText`).
 *
 *   licensed (Wikipedia)    retold from its excerpt (`kind: "news"`)
 *   own words (outlets)     told from headline and teaser only, lively, with
 *                           3-5 questions in the same answer (`kind: "story"`)
 */

/**
 * The levels a story is told at: two, easy and middle (2026-12-06, «don't
 * waste tokens»). A reader who follows most of it gets the middle one, the
 * nearest (`retoldArticle`).
 */
export const LEVELS = [1, 2] as const;
export type StoryLevel = 1 | 2 | 3;

export type ArticleCandidate = Candidate;
export type StoredArticle = Candidate & { interests: Interest[] };
export type Retelling = { articleId: string; level: StoryLevel; title: string; sentences: ReadingSentence[]; questions?: StoryQuestion[] };
export type ArticleStore = NewsStore<StoredArticle, StoryLevel> & {
  saveRetelling: (retelling: Retelling, interests: Interest[]) => Promise<void>;
};

/** The source's own topic as an interest, when it names one. */
const topicOf = (registry: Registry, sourceId: string): Interest[] => decodeInterests([registry.sourceOf(sourceId)?.topic]) ?? [];

/** Heidi's teller: one story, one level, one model call (two when the gate asks again). */
export function heidiTeller(opts: {
  model: Ask;
  store: ArticleStore;
  pack: VarietyPack;
  published: readonly string[];
  fields: Fields;
  readers: readonly Reader[];
  registry?: Registry;
}): Teller<StoredArticle, StoryLevel> {
  const registry = opts.registry ?? NEWS;
  return {
    async tell(article, level) {
      const item = { headline: article.title, link: article.link, teaser: article.excerpt };
      const out = await writeText({
        ask: article.licence === "retell-own-words" ? { kind: "story", item, level, readers: opts.readers } : { kind: "news", item, level, readers: opts.readers },
        model: opts.model,
        pack: opts.pack,
        published: opts.published,
        id: `${article.id}-${level}`,
      });
      // No title in the dialect is no text: the outlet's own (German) title is never shown in its place.
      if (!out.ok || !out.text.title) return null;
      const title = out.text.title;
      const sentences = [...out.text.sentences];
      const questions = out.questions ?? [];
      const lines = [title, ...sentences.flatMap((s) => [s.target, s.bridge ?? "", ...Object.values(s.meanings ?? {})]), ...questions.flatMap((q) => [q.q, ...q.options])];
      const interests = interestsOfText(sentences, opts.fields, [...article.interests, ...topicOf(registry, article.source)]);
      return { lines, save: () => opts.store.saveRetelling({ articleId: article.id, level, title, sentences, questions }, interests) };
    },
  };
}

export type IngestReport = RunReport;

/** One run: the plumbing with Heidi's teller, or with none when there is no model or no budget. */
export async function ingest(opts: {
  sources?: readonly NewsSource[];
  fetchText: (url: string) => Promise<string | null>;
  store: ArticleStore;
  /** The model, or null when telling is off. */
  model: Ask | null;
  /** The day's batch. */
  retell: number;
  poolLow?: () => boolean;
  pack: VarietyPack;
  published: readonly string[];
  fields: Fields;
  readers: readonly Reader[];
  now: Date;
  registry?: Registry;
}): Promise<IngestReport> {
  const registry = opts.registry ?? NEWS;
  return runNews({
    registry,
    ...(opts.sources ? { sources: opts.sources } : {}),
    fetchText: opts.fetchText,
    store: opts.store,
    teller: opts.model ? heidiTeller({ model: opts.model, store: opts.store, pack: opts.pack, published: opts.published, fields: opts.fields, readers: opts.readers, registry }) : null,
    perDay: opts.retell,
    ...(opts.poolLow ? { poolLow: opts.poolLow } : {}),
    levelsPerStory: LEVELS.length,
    now: opts.now,
  });
}
