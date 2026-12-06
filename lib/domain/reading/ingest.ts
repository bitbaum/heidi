import { createHash } from "node:crypto";
import { decodeEntities } from "../../channels/youtube.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import type { Interest } from "../../listening/interests.ts";
import { interestsOfText, type Fields } from "./feed.ts";
import { licenceDecision, type Licence, type ReadingSource } from "./sources.ts";
import type { ReadingSentence } from "./text.ts";
import { writeText, type Ask, type Reader } from "./written.ts";

/**
 * The sourced-article ingest: read the allowed feeds, keep what the licence
 * filter lets through, and retell a few articles at the reading levels, a
 * small batch at a time. Run by the cron route (`/api/cron/reading`) or the
 * script beside it, never by a page.
 *
 * DETERMINISTIC UP TO THE MODEL. The feed is parsed, filtered and hashed the
 * same way every time; an article already stored (same content hash) is not
 * stored twice; a retelling is cached per article and level and never made
 * again. The only model call is the retelling, through `writeText`: the same
 * purity gate and doubt check as every text Heidi writes, one retry, and a
 * text the gate still doubts is not stored.
 *
 * THE BUDGET IS THE CALLER'S. `retell` says how many (article, level) pairs
 * may be retold in this run; 0 reads and stores and calls no model at all.
 *
 * Pure apart from the hash: fetch, store and model are handed in.
 */
export const LEVELS = [1, 2, 3] as const;
/** What a retelling is made from, at most: a few paragraphs, a small prompt. */
export const EXCERPT_CHARS = 1200;
/** Items read per feed per run: a feed of the day has one new item a day. */
export const ITEMS_PER_FEED = 3;

export type ArticleCandidate = {
  id: string;
  source: string;
  title: string;
  link: string;
  licence: Licence;
  licenceUrl: string;
  retrievedAt: string;
  contentHash: string;
  excerpt: string;
};

export type StoredArticle = ArticleCandidate & { interests: Interest[] };

export type Retelling = { articleId: string; level: 1 | 2 | 3; title: string; sentences: ReadingSentence[] };

export type ArticleStore = {
  hasHash: (hash: string) => Promise<boolean>;
  saveArticle: (article: ArticleCandidate) => Promise<void>;
  /** Articles that lack a retelling at some level, newest first, with the levels they lack. */
  unretold: (limit: number) => Promise<{ article: StoredArticle; missing: (1 | 2 | 3)[] }[]>;
  saveRetelling: (retelling: Retelling, interests: Interest[]) => Promise<void>;
};

const sha = (text: string) => createHash("sha256").update(text).digest("hex");

function field(item: string, tag: string): string {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  if (!match) return "";
  return match[1]!.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

/** HTML as plain text: styles and scripts dropped, tags removed, entities decoded, spaces folded. */
export function plainText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<(br|\/p|\/li|\/div)\b[^>]*>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

/** The first link to an article of the same wiki in an item's HTML: the article the feed item is about. */
function articleLink(html: string, base: string): string | null {
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const href = decodeEntities(m[1]!);
    const path = href.startsWith("/wiki/") ? href : href.startsWith(`${base}/wiki/`) ? href.slice(base.length) : null;
    if (!path) continue;
    const name = path.slice("/wiki/".length);
    if (!name || name.includes(":") || name.includes("#")) continue;
    return `${base}${path}`;
  }
  return null;
}

/**
 * The newest items of a feed as candidates, each through the licence filter:
 * an item the filter refuses is not returned at all. The item's own text is
 * the excerpt (decoded twice: RSS carries escaped HTML).
 */
export function feedCandidates(xml: string, source: ReadingSource, now: Date): ArticleCandidate[] {
  const decision = licenceDecision(source.id, source.licence);
  if (!decision.store || !source.feed) return [];
  const base = new URL(source.feed).origin;
  const out: ArticleCandidate[] = [];
  for (const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) {
    const item = match[1]!;
    const html = decodeEntities(field(item, "description"));
    const excerpt = plainText(html).slice(0, EXCERPT_CHARS);
    const link = articleLink(html, base) ?? decodeEntities(field(item, "link"));
    if (!excerpt || !/^https:\/\//.test(link)) continue;
    const named = link.includes("/wiki/") && !link.includes("Spezial:") ? decodeURIComponent(link.split("/wiki/")[1]!).replace(/_/g, " ") : "";
    const title = (named || plainText(decodeEntities(field(item, "title")))).slice(0, 200);
    if (!title) continue;
    const contentHash = sha(`${source.id}\n${excerpt}`);
    out.push({
      id: `a-${contentHash.slice(0, 16)}`,
      source: source.id,
      title,
      link,
      licence: decision.licence,
      licenceUrl: decision.licenceUrl,
      retrievedAt: now.toISOString(),
      contentHash,
      excerpt,
    });
  }
  // A feed of the day lists the oldest first; the newest few are what a run takes.
  return out.reverse().slice(0, ITEMS_PER_FEED);
}

export type IngestReport = { read: number; stored: number; refused: number; retold: number; gated: number; failed: string[] };

export async function ingest(opts: {
  sources: readonly ReadingSource[];
  fetchText: (url: string) => Promise<string | null>;
  store: ArticleStore;
  /** The model, or null when retelling is off. */
  model: Ask | null;
  /** (article, level) pairs that may be retold in this run. */
  retell: number;
  pack: VarietyPack;
  published: readonly string[];
  fields: Fields;
  readers: readonly Reader[];
  now: Date;
}): Promise<IngestReport> {
  const report: IngestReport = { read: 0, stored: 0, refused: 0, retold: 0, gated: 0, failed: [] };
  for (const source of opts.sources) {
    if (!source.feed) continue;
    if (!licenceDecision(source.id, source.licence).store) {
      report.refused += 1;
      continue;
    }
    let xml: string | null = null;
    try {
      xml = await opts.fetchText(source.feed);
    } catch {
      xml = null;
    }
    if (!xml) {
      report.failed.push(source.id);
      continue;
    }
    for (const candidate of feedCandidates(xml, source, opts.now)) {
      report.read += 1;
      if (await opts.store.hasHash(candidate.contentHash)) continue;
      await opts.store.saveArticle(candidate);
      report.stored += 1;
    }
  }

  if (!opts.model || opts.retell <= 0) return report;
  let left = opts.retell;
  for (const { article, missing } of await opts.store.unretold(opts.retell)) {
    for (const level of missing) {
      if (left <= 0) return report;
      left -= 1;
      const out = await writeText({
        ask: { kind: "news", item: { headline: article.title, link: article.link, teaser: article.excerpt }, level, readers: opts.readers },
        model: opts.model,
        pack: opts.pack,
        published: opts.published,
        id: `${article.id}-${level}`,
      });
      // No title in the dialect is no text: the article's own (German) title is never shown in its place.
      if (!out.ok || !out.text.title) {
        report.gated += 1;
        continue;
      }
      const interests = interestsOfText(out.text.sentences, opts.fields, article.interests);
      await opts.store.saveRetelling({ articleId: article.id, level, title: out.text.title, sentences: [...out.text.sentences] }, interests);
      report.retold += 1;
    }
  }
  return report;
}
