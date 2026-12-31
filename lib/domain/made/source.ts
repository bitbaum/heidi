/**
 * WHAT SOMEBODY HANDS IN about the work they need the language for: words, a
 * link, or both, exactly as pasted.
 *
 * A link is read once, on their press, through the checked reader
 * (`lib/kits/crm/fetch-page.ts`: public addresses only, a size and a time
 * limit), and what the page says is put beside their own words. Nothing of it
 * is kept. A page that cannot be read is said by name, because the way on is
 * easy: copy its text.
 *
 * Pure but for the reader handed in.
 */
export const SOURCE_MAX = 12_000;
/** What the plan reads of it: a job advertisement is some 3000 letters, a page about a laboratory rarely more than this. */
export const READ_MAX = 7_000;
export const LINKS_MAX = 2;

const LINK = /\bhttps?:\/\/[^\s<>"'«»()]+|\bwww\.[^\s<>"'«»()]+/giu;

/** The links in a text, without what punctuation follows them, each once. */
export function linksIn(text: string): string[] {
  const found = (text.match(LINK) ?? []).map((raw) => raw.replace(/[.,;:!?…]+$/u, "")).map((raw) => (/^https?:/i.test(raw) ? raw : `https://${raw}`));
  return [...new Set(found)].slice(0, LINKS_MAX);
}

export const hostOf = (link: string): string => {
  try {
    return new URL(link).hostname.replace(/^www\./, "");
  } catch {
    return link;
  }
};

/** The text somebody handed in, bounded; null when there is nothing to read. */
export function cleanSource(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\r/g, "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, SOURCE_MAX);
  return text.length >= 3 ? text : null;
}

const ENTITIES: Readonly<Record<string, string>> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", laquo: "«", raquo: "»", rsquo: "’" };
/** A letter with its mark by name, as pages write them («auml», «eacute»). */
const MARKS: Readonly<Record<string, string>> = { uml: "\u0308", acute: "\u0301", grave: "\u0300", circ: "\u0302", cedil: "\u0327", tilde: "\u0303" };
const marked = (name: string) => {
  const [, letter, mark] = /^([a-z])(uml|acute|grave|circ|cedil|tilde)$/i.exec(name) ?? [];
  return letter && mark ? `${letter}${MARKS[mark]}`.normalize("NFC") : undefined;
};

function decoded(text: string): string {
  const point = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "");
  return text
    .replace(/&#(\d+);/g, (_, n: string) => point(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => point(Number.parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (all, name: string) => (ENTITIES[name] ?? marked(name)) ?? all);
}

/**
 * What a page says, without its menus, scripts and forms: its title, its own
 * description, then its text. The description is read because many company
 * pages draw their text with a script and leave little else in the page.
 */
export function readable(html: string): string {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "";
  const meta = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).find((tag) => /(?:name|property)=["'](?:description|og:description)["']/i.test(tag));
  const description = meta ? (/content="([^"]*)"|content='([^']*)'/i.exec(meta)?.slice(1).find(Boolean) ?? "") : "";
  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|template|nav|header|footer|form|iframe|head)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article|dd|dt)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, " ");
  return decoded([title, description, body].join("\n"))
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line, i, all) => line.length > 1 && all.indexOf(line) === i)
    .join("\n");
}

/** Fewer letters than this is a page that shows its text only to a browser. */
const PAGE_MIN = 120;

export type ReadPage = (address: string) => Promise<{ ok: true; html: string } | { ok: false }>;

export type Gathered = {
  /** The learner's words and what their links say, as the plan reads them; empty when there is nothing but links that could not be read. */
  text: string;
  /** The hosts read, and the ones that could not be. */
  read: string[];
  unread: string[];
};

export async function gather(source: string, readPage: ReadPage): Promise<Gathered> {
  const links = linksIn(source);
  const pages = await Promise.all(links.map(async (link) => {
    const page = await readPage(link).catch(() => ({ ok: false }) as const);
    const text = page.ok ? readable(page.html) : "";
    return { host: hostOf(link), text: text.length >= PAGE_MIN ? text : "" };
  }));
  const own = links.reduce((text, link) => text.replaceAll(link, " ").replaceAll(link.replace(/^https:\/\//, ""), " "), source).replace(/[ \t]+/g, " ").trim();
  const read = pages.filter((p) => p.text);
  // Their own words come first and whole; the pages share what room is left.
  const room = Math.max(0, READ_MAX - own.length);
  const each = read.length > 0 ? Math.floor(room / read.length) : 0;
  return {
    text: [own.slice(0, READ_MAX), ...read.map((p) => p.text.slice(0, each))].filter((part) => part.length > 2).join("\n\n"),
    read: read.map((p) => p.host),
    unread: pages.filter((p) => !p.text).map((p) => p.host),
  };
}
