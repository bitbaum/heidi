import { createHash } from "node:crypto";
import type { Licence } from "./licences.ts";
import type { NewsSource, Registry } from "./sources.ts";

/** What a licensed (verbatim-class) story is told from, at most: a few paragraphs. */
export const EXCERPT_CHARS = 1200;
/** What an own-words story is told from, at most: the teaser, as the topic, and no more. */
export const TEASER_CHARS = 300;
/** Items taken per feed per run, newest first. */
export const ITEMS_PER_FEED = 3;

/** One story found in a feed, through the source's rules. */
export type Candidate = {
  /** `a-` and the first 16 hex digits of the content hash. */
  id: string;
  source: string;
  title: string;
  link: string;
  /** The licence it is told under, or `retell-own-words`: only its topic is used. */
  licence: Licence | "retell-own-words";
  /** The licence's page; for own words, the outlet's article (the only link there is). */
  licenceUrl: string;
  retrievedAt: string;
  /** When the source published it (the feed's pubDate, published, updated or dc:date), ISO; absent when the feed gives none. A recency claim rests on this, never on `retrievedAt`. */
  publishedAt?: string;
  /** SHA-256 of source, title and excerpt: the dedupe key. */
  contentHash: string;
  /** Licensed: the source text, cut. Own words: the teaser, cut. Never shown as the reading text. */
  excerpt: string;
};

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** HTML entities decoded; anything that is not a character becomes U+FFFD and a NUL is dropped (a feed is somebody else's file). */
export function decodeEntities(text: string): string {
  return text.replace(/\u0000/g, "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code: string) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? Number.parseInt(code.slice(2), 16) : Number.parseInt(code.slice(1), 10);
      return Number.isInteger(n) && n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : "�";
    }
    return ENTITIES[code.toLowerCase()] ?? whole;
  });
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

export const contentHash = (text: string) => createHash("sha256").update(text).digest("hex");

function field(item: string, tag: string): string {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  if (!match) return "";
  return match[1]!.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

/** The first link to an article of the same wiki in an item's HTML: the article a wiki feed item is about. */
function wikiLink(html: string, base: string): string | null {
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

/** At most `max` characters, ending at a word. */
function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  const at = text.lastIndexOf(" ", max);
  return text.slice(0, at > max / 2 ? at : max);
}

/**
 * The newest items of a feed (RSS items or Atom entries) as candidates, each
 * through the registry's rules: a source the rules refuse yields nothing.
 * Own words: the teaser only (a feed that carries the whole article gives its
 * lead), never the body. Deterministic for the same input.
 */
export function parseFeed(xml: string, source: NewsSource, registry: Registry, now: Date): Candidate[] {
  const decision = registry.retellDecision(source.id, source.licence);
  if (!decision.retell || !source.feed) return [];
  const own = decision.mode === "own-words";
  const base = new URL(source.feed).origin;
  const found: (Candidate & { at: number })[] = [];
  for (const match of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const item = match[2]!;
    const html = decodeEntities(field(item, "description") || field(item, "summary") || field(item, "content"));
    const lead = own ? (html.match(/<h4\b[^>]*>([\s\S]*?)<\/h4>/i)?.[1] ?? html) : html;
    const excerpt = cut(plainText(lead), own ? TEASER_CHARS : EXCERPT_CHARS);
    const atomLink = item.match(/<link\b[^>]*href="([^"]+)"/i)?.[1];
    const link = (!own && wikiLink(html, base)) || decodeEntities(field(item, "link") || atomLink || "").trim();
    if (!/^https:\/\//.test(link)) continue;
    const named = !own && link.includes("/wiki/") && !link.includes("Spezial:") ? decodeURIComponent(link.split("/wiki/")[1]!).replace(/_/g, " ") : "";
    const title = (named || plainText(decodeEntities(field(item, "title")))).slice(0, 200);
    if (!title || (!excerpt && !own)) continue;
    const hash = contentHash(`${source.id}\n${title}\n${excerpt}`);
    const date = Date.parse(field(item, "pubDate") || field(item, "published") || field(item, "updated") || field(item, "dc:date"));
    found.push({
      id: `a-${hash.slice(0, 16)}`,
      source: source.id,
      title,
      link,
      licence: decision.mode === "licence" ? decision.licence : "retell-own-words",
      licenceUrl: decision.mode === "licence" ? decision.licenceUrl : link,
      retrievedAt: now.toISOString(),
      contentHash: hash,
      excerpt,
      ...(Number.isNaN(date) ? {} : { publishedAt: new Date(date).toISOString() }),
      at: date,
    });
  }
  // Newest first: by date where every item has one; otherwise a feed of the day, which lists the oldest first.
  const ordered = found.every((c) => !Number.isNaN(c.at)) ? [...found].sort((x, y) => y.at - x.at) : [...found].reverse();
  return ordered.slice(0, ITEMS_PER_FEED).map((c): Candidate => {
    const { at, ...candidate } = c;
    void at;
    return candidate;
  });
}

/** A feed's text, or null. `fetchImpl` is the app's (Heidi hands in its public-address-only fetch). */
export async function fetchFeed(url: string, fetchImpl: (url: string, init: RequestInit) => Promise<Response> = fetch, timeoutMs = 10_000): Promise<string | null> {
  try {
    const response = await fetchImpl(url, { headers: { accept: "application/rss+xml, application/atom+xml, text/xml" }, signal: AbortSignal.timeout(timeoutMs) });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}
