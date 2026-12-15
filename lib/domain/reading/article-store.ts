import { and, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { readingArticles, readingRetellings } from "../../db/schema.ts";
import { decodeInterests, type Interest } from "../../listening/interests.ts";
import type { ArticleCandidate, ArticleStore, Retelling, StoredArticle } from "./ingest.ts";
import { LEVELS } from "./ingest.ts";
import { isLicence } from "../../server/news/index.ts";
import type { ReadingSentence } from "./text.ts";
import { STORY_QUESTIONS, type StoryQuestion } from "./written.ts";

/**
 * The retold articles in Postgres (`reading_articles`, `reading_retellings`).
 * Every statement about them is here.
 */
const iso = (d: Date | string): string => (d instanceof Date ? d.toISOString() : d);
const level = (n: number): 1 | 2 | 3 => (n === 2 || n === 3 ? n : 1);

function article(row: typeof readingArticles.$inferSelect): StoredArticle {
  return {
    id: row.id,
    source: row.source,
    title: row.title,
    link: row.link,
    // Anything not a licence on the list is read as own words: never as a licence it does not have.
    licence: isLicence(row.licence) ? row.licence : "retell-own-words",
    licenceUrl: row.licenceUrl,
    retrievedAt: iso(row.retrievedAt),
    ...(row.publishedAt ? { publishedAt: iso(row.publishedAt) } : {}),
    contentHash: row.contentHash,
    excerpt: row.excerpt,
    interests: decodeInterests(row.interests) ?? [],
  };
}

function sentences(value: unknown): ReadingSentence[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((s): ReadingSentence[] => {
    const v = (s ?? {}) as Record<string, unknown>;
    if (typeof v.target !== "string" || !v.target) return [];
    const meanings = v.meanings && typeof v.meanings === "object" ? Object.fromEntries(Object.entries(v.meanings).filter((e): e is [string, string] => typeof e[1] === "string")) : {};
    return [{ target: v.target, ...(typeof v.bridge === "string" && v.bridge ? { bridge: v.bridge } : {}), ...(Object.keys(meanings).length ? { meanings } : {}) }];
  });
}

export const articleStore: ArticleStore = {
  async hasHash(hash) {
    const rows = await db.select({ id: readingArticles.id }).from(readingArticles).where(eq(readingArticles.contentHash, hash)).limit(1);
    return rows.length > 0;
  },
  async saveArticle(a: ArticleCandidate) {
    await db
      .insert(readingArticles)
      .values({ ...a, retrievedAt: new Date(a.retrievedAt), publishedAt: a.publishedAt ? new Date(a.publishedAt) : null, interests: [] })
      .onConflictDoNothing();
  },
  async unretold(limit) {
    const rows = await db
      .select({ a: readingArticles, n: sql<number>`count(${readingRetellings.level})::int` })
      .from(readingArticles)
      .leftJoin(readingRetellings, eq(readingRetellings.articleId, readingArticles.id))
      .groupBy(readingArticles.id)
      .having(sql`count(${readingRetellings.level}) < ${LEVELS.length}`)
      .orderBy(desc(readingArticles.retrievedAt))
      .limit(Math.max(1, limit));
    if (rows.length === 0) return [];
    const done = await db
      .select({ id: readingRetellings.articleId, level: readingRetellings.level })
      .from(readingRetellings)
      .where(inArray(readingRetellings.articleId, rows.map((r) => r.a.id)));
    return rows.map((r) => ({
      article: article(r.a),
      missing: LEVELS.filter((l) => !done.some((d) => d.id === r.a.id && d.level === l)),
    }));
  },
  async saveRetelling(r: Retelling, interests: Interest[]) {
    await db.insert(readingRetellings).values({ articleId: r.articleId, level: r.level, title: r.title, sentences: r.sentences, questions: r.questions ?? [] }).onConflictDoNothing();
    await db.update(readingArticles).set({ interests }).where(eq(readingArticles.id, r.articleId));
  },
};

/** Retellings made since this moment: what the daily budget is counted against. */
export async function retoldSince(since: Date): Promise<number> {
  const rows = await db.select({ n: sql<number>`count(*)::int` }).from(readingRetellings).where(gte(readingRetellings.createdAt, since));
  return rows[0]?.n ?? 0;
}

export type RetoldArticle = StoredArticle & { level: 1 | 2 | 3; retoldTitle: string; sentences: ReadingSentence[]; questions: StoryQuestion[] };

/** Stored questions as written; anything not whole is left out. */
function questions(value: unknown): StoryQuestion[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((x): StoryQuestion[] => {
    const v = (x ?? {}) as { q?: unknown; options?: unknown };
    const options = Array.isArray(v.options) ? v.options.filter((o): o is string => typeof o === "string" && o.length > 0) : [];
    return typeof v.q === "string" && v.q && options.length === STORY_QUESTIONS.options ? [{ q: v.q, options }] : [];
  });
}

/** The newest retold articles, each at the level nearest `wanted` (the easier on a tie). */
export async function retoldArticles(wanted: 1 | 2 | 3, limit = 20): Promise<RetoldArticle[]> {
  const rows = await db
    .select({ a: readingArticles, r: readingRetellings })
    .from(readingRetellings)
    .innerJoin(readingArticles, eq(readingRetellings.articleId, readingArticles.id))
    .orderBy(desc(readingArticles.retrievedAt))
    .limit(limit * LEVELS.length);
  const best = new Map<string, RetoldArticle>();
  for (const { a, r } of rows) {
    const candidate: RetoldArticle = { ...article(a), level: level(r.level), retoldTitle: r.title, sentences: sentences(r.sentences), questions: questions(r.questions) };
    const held = best.get(a.id);
    const far = (x: RetoldArticle) => Math.abs(x.level - wanted) * 2 + (x.level > wanted ? 1 : 0);
    if (!held || far(candidate) < far(held)) best.set(a.id, candidate);
  }
  return [...best.values()].slice(0, limit);
}

/** One retold article at the level nearest `wanted`, or null. */
export async function retoldArticle(id: string, wanted: 1 | 2 | 3): Promise<RetoldArticle | null> {
  const rows = await db
    .select({ a: readingArticles, r: readingRetellings })
    .from(readingRetellings)
    .innerJoin(readingArticles, eq(readingRetellings.articleId, readingArticles.id))
    .where(and(eq(readingArticles.id, id)));
  let best: RetoldArticle | null = null;
  for (const { a, r } of rows) {
    const candidate: RetoldArticle = { ...article(a), level: level(r.level), retoldTitle: r.title, sentences: sentences(r.sentences), questions: questions(r.questions) };
    const far = (x: RetoldArticle) => Math.abs(x.level - wanted) * 2 + (x.level > wanted ? 1 : 0);
    if (!best || far(candidate) < far(best)) best = candidate;
  }
  return best;
}
