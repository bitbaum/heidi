import { emailOf, phoneOf, websiteOf } from "./model.ts";

/**
 * QUICK ADD: one box for whatever a person has. A name is enough to be a
 * lead; a website, an e-mail signature, a job ad or rows copied from a
 * spreadsheet each say more. This file decides which it is and takes out
 * what can be read without a model: addresses, phone numbers, links, a
 * page's own name. Only names of people need a model, and those are
 * checked against the text by the caller (`kits/forms`).
 */

export type QuickInput =
  | { kind: "url"; url: string }
  | { kind: "rows"; rows: string[][] }
  | { kind: "name"; name: string }
  | { kind: "text"; text: string };

const DOMAIN = /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i;

export function classify(raw: string): QuickInput | null {
  const text = raw.trim();
  if (!text) return null;
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length === 1 && DOMAIN.test(text) && !text.includes("@")) {
    const url = websiteOf(text);
    if (url) return { kind: "url", url };
  }
  // Rows copied from a spreadsheet arrive tab-separated, the same number of cells on each line.
  if (lines.length >= 2 && lines.every((l) => l.includes("\t"))) {
    const rows = lines.map((l) => l.split("\t").map((c) => c.trim()));
    const width = rows[0]!.length;
    if (rows.filter((r) => r.length === width).length >= lines.length * 0.8) return { kind: "rows", rows };
  }
  // A short single line with nothing else in it is a name.
  // ("Stadt Zürich, Gesundheitszentren für das Alter" is a name; "Wir freuen uns auf Sie." is not.)
  const words = text.split(/\s+/).length;
  if (lines.length === 1 && text.length <= 100 && words <= 10 && !/[@:/]|\d{3}/.test(text) && !/[a-zäöü]{2}[.!?]$/.test(text)) return { kind: "name", name: text.replace(/\s+/g, " ") };
  return { kind: "text", text: text.slice(0, 12_000) };
}

export type Found = { emails: string[]; phones: string[]; websites: string[] };

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,24}/gi;
// Swiss and international numbers as people write them: +41 44 123 45 67, 044 123 45 67, 0041 44 ...
const PHONE = /(?:\+|00)\d{2,3}[\s./-]?\(?0?\)?\d{2}(?:[\s./-]?\d{2,3}){3}|\b0\d{2}[\s./-]?\d{3}[\s./-]?\d{2}[\s./-]?\d{2}\b/g;
const LINK = /\bhttps?:\/\/[^\s<>"')]+|\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s<>"')]*/gi;

/** Each phone number written in a text, as written and in international form. */
export function phoneMentions(text: string, country = "CH"): { raw: string; phone: string }[] {
  return [...text.matchAll(PHONE)].flatMap((m) => {
    const phone = phoneOf(m[0], country);
    return phone ? [{ raw: m[0], phone }] : [];
  });
}

/** Addresses, numbers and links written in a text, each once, in order. */
export function found(text: string, country = "CH"): Found {
  const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => !!x))];
  return {
    emails: uniq([...text.matchAll(EMAIL)].map((m) => emailOf(m[0]))).filter((e) => !/\.(png|jpe?g|gif|svg|webp)$/i.test(e)),
    phones: uniq([...text.matchAll(PHONE)].map((m) => phoneOf(m[0], country))),
    websites: uniq([...text.matchAll(LINK)].map((m) => websiteOf(m[0].replace(/[.,;]+$/, "")))),
  };
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, e: string) =>
    e[0] === "#" ? String.fromCodePoint(e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTITIES[e.toLowerCase()] ?? whole),
  );

export type Page = { name: string | null; text: string; found: Found };

/**
 * What a web page says, as text, with the organisation's own name for
 * itself (its `og:site_name`, else the first part of its title) and the
 * addresses and numbers in it, `mailto:` and `tel:` links included.
 */
export function readPage(html: string, country = "CH", host = ""): Page {
  const meta = (prop: string) => new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*content=["']([^"']+)["']`, "i").exec(html)?.[1];
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  // A title is often "page | organisation": take the part that names the site's own domain, else the first.
  const parts = (title ? decode(title) : "").split(/\s+[|–—·:-]\s+/).map((x) => x.trim()).filter(Boolean);
  const label = host.replace(/^www\./, "").split(".")[0]?.toLowerCase() ?? "";
  const squash = (x: string) => x.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
  const ownPart = label.length >= 3 ? parts.find((x) => squash(x).includes(squash(label)) || squash(label).includes(squash(x))) : undefined;
  const raw = meta("og:site_name") ?? ownPart ?? parts[0];
  const name = raw ? decode(raw).replace(/\s+/g, " ").trim().slice(0, 120) || null : null;
  const links = [...html.matchAll(/href=["'](mailto|tel):([^"'?]+)/gi)].map((m) => decode(decodeURIComponent(m[2]!)));
  const text = decode(
    html
      .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/li|\/h\d|\/tr)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n\s*/g, "\n")
    .trim();
  const f = found(`${text}\n${links.join("\n")}`, country);
  return { name, text: text.slice(0, 12_000), found: f };
}

export type PageLink = { url: string; text: string };

/** The links of a page to other pages of the same site, absolute, each once, with their text. */
export function pageLinks(html: string, base: string): PageLink[] {
  let origin: URL;
  try {
    origin = new URL(base);
  } catch {
    return [];
  }
  const seen = new Set<string>();
  const out: PageLink[] = [];
  for (const m of html.matchAll(/<a\b[^>]*href=["']([^"'#]+)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let url: URL;
    try {
      url = new URL(decode(m[1]!.trim()), origin);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol) || url.hostname.replace(/^www\./, "") !== origin.hostname.replace(/^www\./, "")) continue;
    url.hash = "";
    const key = url.toString().replace(/\/$/, "");
    if (seen.has(key) || key === origin.toString().replace(/\/$/, "")) continue;
    seen.add(key);
    out.push({ url: url.toString(), text: decode(m[2]!.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().slice(0, 80) });
  }
  return out;
}
