/**
 * Where the sourced reading texts come from, and the check that they are what
 * the page says they are.
 *
 *   node --no-warnings --experimental-strip-types scripts/reading-harvest.ts
 *   node --no-warnings --experimental-strip-types scripts/reading-harvest.ts --verify
 *
 * HARVEST (no flag). Lists the pages the Alemannic Wikipedia's writers mark as
 * Zurich German (the category the template `{{Dialekt|Zürichdeutsch|…}}` puts
 * a page in), fetches each page's current text with its revision id, cuts the
 * prose into sentences and runs the reading gate (`lib/domain/reading/purity.ts`)
 * over every sentence. It prints the counts `Harvest` records and writes every
 * paragraph with its verdicts to `candidates.json` in the cache, which is what
 * an editor reads to choose passages. A sentence that lost anything to the
 * markup being removed (a template inside it) is never a candidate: it would
 * not be the sentence its writer wrote.
 *
 * VERIFY (`--verify`). For every passage the pack ships: the revision exists
 * and belongs to the page named, the page carried the Zurich German category
 * at that revision, and every sentence stands verbatim in that revision as
 * the wiki renders it. Run it after changing a passage; it is the only check
 * that the words are the writers' and not ours.
 *
 * Polite by construction: one request at a time, a pause between them, the
 * wiki's own `maxlag`, a back-off on 429, and a cache so a rerun asks again
 * only for what it does not have (`READING_CACHE`, default: the system temp
 * directory).
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PUBLISHED } from "../lib/domain/reading/shelf.ts";
import { purityProblems, type ProblemKind } from "../lib/domain/reading/purity.ts";
import { VARIETY } from "../lib/variety/active.ts";
import { readingFor } from "../lib/variety/reading.ts";

const API = "https://als.wikipedia.org/w/api.php";
const CATEGORY = "Kategorie:Artikel uf Züritüütsch";
const CATEGORY_KEY = "Artikel_uf_Züritüütsch";
const AGENT = "reading-harvest/1.0 (low-volume research script)";
const CACHE = process.env.READING_CACHE ?? join(tmpdir(), "reading-harvest");
const PAUSE_MS = 1500;

mkdirSync(CACHE, { recursive: true });

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let last = 0;
async function api(params: Record<string, string>): Promise<unknown> {
  const query = new URLSearchParams({ ...params, format: "json", formatversion: "2", maxlag: "5" });
  const url = `${API}?${query}`;
  const file = join(CACHE, `${createHash("sha256").update(url).digest("hex").slice(0, 24)}.json`);
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  for (let attempt = 0; attempt < 8; attempt++) {
    const since = Date.now() - last;
    if (since < PAUSE_MS) await wait(PAUSE_MS - since);
    last = Date.now();
    const response = await fetch(url, { headers: { "user-agent": AGENT, "api-user-agent": AGENT } });
    if (response.status === 429 || response.status === 503) {
      const after = Number(response.headers.get("retry-after")) || 30 * (attempt + 1);
      console.error(`  ${response.status}, waiting ${after}s`);
      await wait(after * 1000);
      continue;
    }
    if (!response.ok) throw new Error(`${response.status} for ${url}`);
    const body = (await response.json()) as { error?: { code: string } };
    if (body.error?.code === "maxlag") {
      await wait(10_000);
      continue;
    }
    if (body.error) throw new Error(`${body.error.code} for ${url}`);
    writeFileSync(file, JSON.stringify(body));
    return body;
  }
  throw new Error(`gave up on ${url}`);
}

type Page = { title: string; revision: number; timestamp: string; wikitext: string };

async function categoryTitles(): Promise<string[]> {
  const titles: string[] = [];
  let next: Record<string, string> = {};
  for (;;) {
    const body = (await api({ action: "query", list: "categorymembers", cmtitle: CATEGORY, cmnamespace: "0", cmlimit: "500", ...next })) as {
      query: { categorymembers: { title: string }[] };
      continue?: Record<string, string>;
    };
    titles.push(...body.query.categorymembers.map((m) => m.title));
    if (!body.continue) return titles;
    next = body.continue;
  }
}

async function pages(titles: readonly string[]): Promise<Page[]> {
  const out: Page[] = [];
  for (let at = 0; at < titles.length; at += 50) {
    const body = (await api({ action: "query", prop: "revisions", rvprop: "ids|timestamp|content", rvslots: "main", titles: titles.slice(at, at + 50).join("|") })) as {
      query: { pages: { title: string; missing?: boolean; revisions?: { revid: number; timestamp: string; slots: { main: { content: string } } }[] }[] };
    };
    for (const page of body.query.pages) {
      const revision = page.revisions?.[0];
      if (page.missing || !revision) continue;
      out.push({ title: page.title, revision: revision.revid, timestamp: revision.timestamp, wikitext: revision.slots.main.content });
    }
  }
  return out;
}

/** Marks where markup that would have RENDERED words was taken out of a line. */
const CUT = "␟";

/** Templates and tables out, each leaving a mark where it stood. */
function withoutTemplates(text: string): string {
  let out = "";
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const two = text.slice(i, i + 2);
    if (two === "{{" || two === "{|") {
      if (depth === 0) out += CUT;
      depth++;
      i++;
    } else if ((two === "}}" || two === "|}") && depth > 0) {
      depth--;
      i++;
    } else if (depth === 0) out += text[i];
  }
  return out;
}

const SKIPPED_SECTIONS = /^(weblink|weblinks|literatur|quelle|quellen|fuessnoote|fuessnote|fuessnoote und quelle|lueg au|lueg ou|büecher|einzelnachweise|referänze|isch au no intressant)$/i;

const ENTITIES: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', ndash: "–", mdash: "—", shy: "" };

function plain(wikitext: string): string {
  let t = wikitext.replace(/<!--[\s\S]*?-->/g, "");
  // A footnote renders as a number beside the sentence, not inside it.
  t = t.replace(/<ref[^>]*\/>/g, "").replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "");
  t = t.replace(/<gallery[\s\S]*?<\/gallery>/g, "");
  t = withoutTemplates(t);
  t = t.replace(/\[\[(?:Datei|Bild|File|Image|Kategorie|Category):(?:[^[\]]|\[\[[^\]]*\]\])*\]\]/g, "");
  t = t.replace(/\[\[[a-z-]{2,12}:[^\]]*\]\]/g, "");
  t = t.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").replace(/\[\[([^\]]*)\]\]/g, "$1");
  t = t.replace(/\[https?:\/\/\S+ ([^\]]*)\]/g, "$1").replace(/\[https?:\/\/\S+\]/g, CUT);
  t = t.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "");
  t = t.replace(/'''|''/g, "");
  return t.replace(/&(\w+);/g, (m, name: string) => ENTITIES[name] ?? m).replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)));
}

/** Sentences end at . ! ? before a capital or a quote — not after a number, an initial or a known abbreviation. */
const SENTENCE_END = /(?<=[^\d\s][.!?])(?<!\b\p{Lu}\.)(?<!bzw\.)(?<!ca\.)(?<!Abs\.)(?<!usw\.)(?<!z\.B\.)\s+(?=[\p{Lu}«"])/u;

type Paragraph = { section: string; sentences: string[] };

function paragraphs(wikitext: string): Paragraph[] {
  const out: Paragraph[] = [];
  let section = "";
  for (const block of plain(wikitext).split("\n")) {
    const line = block.trim();
    const heading = line.match(/^=+\s*(.*?)\s*=+$/);
    if (heading) {
      section = heading[1]!.replaceAll(CUT, "").trim();
      continue;
    }
    // A mark at the very start of a line is a box or a template before the prose, not inside it.
    const prose = line.replace(new RegExp(`^[${CUT}\\s]+`), "").replace(/\s+/g, " ");
    if (!prose || "*#:;|!{".includes(prose[0]!) || SKIPPED_SECTIONS.test(section)) continue;
    out.push({ section, sentences: prose.split(SENTENCE_END).map((s) => s.trim()).filter(Boolean) });
  }
  return out;
}

type Verdict = { sentence: string; kinds: ProblemKind[]; forms: string[]; cut: boolean };

function judge(sentence: string): Verdict {
  if (sentence.includes(CUT)) return { sentence, kinds: [], forms: [], cut: true };
  const problems = purityProblems(sentence, VARIETY, PUBLISHED);
  return { sentence, kinds: [...new Set(problems.map((p) => p.kind))], forms: problems.map((p) => p.form), cut: false };
}

async function harvest() {
  const titles = await categoryTitles();
  console.log(`${titles.length} pages in «${CATEGORY}»`);
  const fetched = await pages(titles);
  const rows = fetched.map((page) => ({ ...page, wikitext: undefined, paragraphs: paragraphs(page.wikitext).map((p) => ({ section: p.section, verdicts: p.sentences.map(judge) })) }));

  const verdicts = rows.flatMap((r) => r.paragraphs.flatMap((p) => p.verdicts));
  const judged = verdicts.filter((v) => !v.cut);
  const refused: Record<string, number> = {};
  for (const v of judged) for (const kind of v.kinds) refused[kind] = (refused[kind] ?? 0) + 1;
  const passages = rows.flatMap((r) => r.paragraphs).filter((p) => p.verdicts.length >= 2);
  const counts = {
    date: new Date().toISOString().slice(0, 10),
    pagesMarked: titles.length,
    pagesRead: fetched.length,
    sentences: judged.length,
    sentencesClean: judged.filter((v) => v.kinds.length === 0).length,
    passages: passages.length,
    passagesClean: passages.filter((p) => p.verdicts.every((v) => !v.cut && v.kinds.length === 0)).length,
    refused,
  };
  console.log(`${verdicts.length - judged.length} sentences lost words to the markup and were not judged`);
  console.log(JSON.stringify(counts, null, 2));
  const file = join(CACHE, "candidates.json");
  writeFileSync(file, JSON.stringify(rows, null, 1));
  console.log(`paragraphs with their verdicts: ${file}`);
}

/** What a reader sees of a revision: the rendered prose, footnote numbers out, whitespace as one space. */
function renderedText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<sup[^>]*class="[^"]*reference[^"]*"[\s\S]*?<\/sup>/g, "")
    // A block ends a run of text; an inline element (a link, italics) is part of it.
    .replace(/<\/?(?:p|div|h[1-6]|li|ul|ol|dl|dd|dt|br|table|tr|td|th|caption|figure|figcaption|section)\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(\w+);/g, (m, name: string) => ENTITIES[name] ?? m)
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(Number.parseInt(n, 16)))
    .replace(/[\s ]+/g, " ");
}

async function verify() {
  let failed = 0;
  for (const text of readingFor(VARIETY).sourced) {
    const { page, revision } = text.source;
    const body = (await api({ action: "parse", oldid: String(revision), prop: "text|categories|revid" })) as {
      parse: { title: string; revid: number; text: string; categories: { category: string }[] };
    };
    const problems: string[] = [];
    if (body.parse.revid !== revision) problems.push(`revision ${body.parse.revid}, not ${revision}`);
    if (body.parse.title !== page) problems.push(`the revision belongs to «${body.parse.title}», not «${page}»`);
    if (!body.parse.categories.some((c) => c.category === CATEGORY_KEY)) problems.push(`not in «${CATEGORY}» at this revision`);
    const shown = renderedText(body.parse.text);
    // The title too: it is the writers' words (a heading or a name in the text), never ours.
    for (const line of [text.title, ...text.sentences]) {
      if (!shown.includes(line.replace(/\s+/g, " "))) problems.push(`not verbatim: «${line}»`);
    }
    failed += problems.length;
    console.log(`${problems.length ? "FAIL" : "ok  "} ${text.id} — ${page} @ ${revision}, ${text.sentences.length} sentences`);
    for (const p of problems) console.log(`       ${p}`);
  }
  if (failed) process.exitCode = 1;
}

if (process.argv.includes("--verify")) await verify();
else await harvest();
