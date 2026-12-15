import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { NEWS, NEWS_SOURCES, copiesSource, createRegistry, parseFeed, perDay, plainText, poolLow, runNews, varied, type Candidate, type NewsSource, type NewsStore, type Teller } from "./index.ts";

const NOW = new Date("2026-12-06T05:00:00Z");
const FEATURED = NEWS.sourceOf("wikipedia-de-featured")!;
const OWN = NEWS.sourceOf("watson-fun")!;

const wiki = (day: number, name: string) => `<item>
  <title>Am ${day}. Dezember auf Wikipedia exzellenter Artikel</title>
  <link>https://de.wikipedia.org/wiki/Spezial:Feedobjekt/featured/202612${String(day).padStart(2, "0")}000000/de</link>
  <description>&lt;style&gt;.mw-parser-output .x{color:red}&lt;/style&gt;&lt;a href="/wiki/Datei:Bild.jpg"&gt;Bild&lt;/a&gt; &lt;b&gt;&lt;a href="/wiki/${name}"&gt;${name.replace(/_/g, " ")}&lt;/a&gt;&lt;/b&gt; ist ein Ort am See. Er hat &amp;amp; viele Häuser.</description>
</item>`;
const WIKI = `<?xml version="1.0"?><rss version="2.0"><channel>${wiki(4, "Wädenswil")}${wiki(5, "Rapperswil-Jona")}${wiki(6, "Uetliberg")}${wiki(7, "Zürichsee")}</channel></rss>`;
const BODY = "Der ganze Artikel steht hier und darf nie gelesen werden, kein einziges Wort davon.";
const entry = (h: string, at: string) =>
  `<entry><published>${at}</published><title>${h}</title><link rel="alternate" href="https://www.watson.ch/x/${encodeURIComponent(h)}"/><content type="html">&lt;h4&gt;Ein Hund fährt allein mit dem Tram bis an den See und steigt dort wieder aus.&lt;/h4&gt;&lt;p&gt;${BODY}&lt;/p&gt;</content></entry>`;
const ATOM = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">${entry("Hund im Tram", "2026-12-05T08:00:00Z")}${entry("Käse im Weltall", "2026-12-06T07:00:00Z")}</feed>`;

describe("the source rules", () => {
  test("verbatim: an allowed licence passes, others are refused, an unknown source is refused", () => {
    assert.deepEqual(NEWS.licenceDecision("wikipedia-de-featured", "CC-BY-SA-4.0"), { store: true, licence: "CC-BY-SA-4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" });
    assert.deepEqual(NEWS.licenceDecision("wikipedia-de-featured", "CC-BY-2.5"), { store: false, reason: "not-allowed" });
    assert.deepEqual(NEWS.licenceDecision("wikipedia-de-featured", "CC-BY-NC-4.0"), { store: false, reason: "no-licence" });
    assert.deepEqual(NEWS.licenceDecision("wikipedia-de-featured", undefined), { store: false, reason: "no-licence" });
    assert.deepEqual(NEWS.licenceDecision("somewhere", "CC-BY-SA-4.0"), { store: false, reason: "unknown-source" });
    assert.deepEqual(NEWS.retellDecision("somewhere", null), { retell: false, reason: "unknown-source" });
  });

  test("retell-own-words: the outlets may be told in own words, and are still refused for full-text republication", () => {
    const outlets = ["srf-news", "srf-sport", "srf-kultur", "20min", "nzz-local", "nzz-feuilleton", "tagi-local", "tagi-sport", "watson-fun", "watson-food"];
    for (const id of outlets) {
      const s = NEWS.sourceOf(id)!;
      assert.equal(s.use, "retell-own-words", id);
      assert.deepEqual(NEWS.retellDecision(id, s.licence), { retell: true, mode: "own-words" }, id);
      assert.deepEqual(s.allow, [], `${id}: no licence, so nothing verbatim`);
      assert.equal(NEWS.licenceDecision(id, "CC-BY-SA-4.0").store, false, `${id}: a claimed licence does not make it verbatim`);
      assert.equal(NEWS.republishAllowed(id, "CC-BY-SA-4.0"), false, `${id}: never shown in full`);
    }
  });

  test("the sources that are not used stay refused for everything", () => {
    for (const id of ["admin-ch", "stadt-zuerich", "gutenberg"]) {
      assert.deepEqual(NEWS.retellDecision(id, "CC-BY-SA-4.0"), { retell: false, reason: "not-used" }, id);
      assert.equal(NEWS.licenceDecision(id, "CC-BY-SA-4.0").store, false, id);
    }
  });

  test("what a run reads, and that nothing is republished in full", () => {
    const read = NEWS.readable().map((s) => s.id);
    assert.ok(read.includes("wikipedia-de-featured") && read.includes("watson-food") && read.includes("srf-news"));
    assert.ok(!read.includes("admin-ch") && !read.includes("wikinews-de") && !read.includes("swi"), "no feed or not used: not read");
    for (const s of NEWS_SOURCES) {
      assert.equal(s.republish, false, s.id);
      assert.match(s.terms, /^(https:\/\/|docs\/reading-sources\.md#)/, `${s.id} names the terms it was judged by`);
      assert.match(s.read, /^\d{4}-\d{2}-\d{2}$/);
    }
  });

  test("an app may bring its own list", () => {
    const mine: NewsSource = { ...OWN, id: "mine" };
    assert.deepEqual(createRegistry([mine]).readable().map((s) => s.id), ["mine"]);
  });
});

describe("reading a feed", () => {
  test("a licensed wiki feed: newest first, named after the article, with the licence", () => {
    const got = parseFeed(WIKI, FEATURED, NEWS, NOW);
    assert.deepEqual(got.map((c) => c.title), ["Zürichsee", "Uetliberg", "Rapperswil-Jona"]);
    assert.equal(got[0]!.link, "https://de.wikipedia.org/wiki/Zürichsee");
    assert.equal(got[0]!.licence, "CC-BY-SA-4.0");
    assert.match(got[0]!.contentHash, /^[0-9a-f]{64}$/);
    assert.match(got[0]!.id, /^a-[0-9a-f]{16}$/);
    assert.doesNotMatch(got[0]!.excerpt, /mw-parser-output|<|&amp;/);
    assert.deepEqual(parseFeed(WIKI, FEATURED, NEWS, NOW), got, "the same every time");
  });

  test("an own-words Atom feed: headline and teaser only, never the body; linked to the outlet", () => {
    const got = parseFeed(ATOM, OWN, NEWS, NOW);
    assert.deepEqual(got.map((c) => c.title), ["Käse im Weltall", "Hund im Tram"], "newest first by date");
    for (const c of got) {
      assert.equal(c.licence, "retell-own-words");
      assert.match(c.link, /^https:\/\/www\.watson\.ch\/x\//);
      assert.equal(c.licenceUrl, c.link);
      assert.match(c.excerpt, /Ein Hund fährt allein/);
      assert.doesNotMatch(c.excerpt, /ganze Artikel/, "the article body is never kept");
      assert.ok(c.excerpt.length <= 300);
    }
  });

  test("the source's publication date is kept as publishedAt; a feed without one leaves it out", () => {
    const own = parseFeed(ATOM, OWN, NEWS, NOW);
    assert.deepEqual(own.map((c) => c.publishedAt), ["2026-12-06T07:00:00.000Z", "2026-12-05T08:00:00.000Z"]);
    const rss = `<rss><channel><item><title>Zug</title><link>https://www.watson.ch/x/zug</link><pubDate>Sat, 05 Dec 2026 09:30:00 +0100</pubDate><description>&lt;h4&gt;Ein Zug fährt.&lt;/h4&gt;</description></item></channel></rss>`;
    assert.equal(parseFeed(rss, OWN, NEWS, NOW)[0]!.publishedAt, "2026-12-05T08:30:00.000Z");
    for (const c of parseFeed(WIKI, FEATURED, NEWS, NOW)) assert.equal("publishedAt" in c, false, "no date in the feed: none invented, never the retrieval time");
    const garbled = ATOM.replace("2026-12-05T08:00:00Z", "bald");
    assert.equal(parseFeed(garbled, OWN, NEWS, NOW).find((c) => c.title === "Hund im Tram")!.publishedAt, undefined);
  });

  test("a refused source yields nothing, even with a feed in hand", () => {
    assert.deepEqual(parseFeed(WIKI, { ...NEWS.sourceOf("admin-ch")!, feed: "https://example.org/rss" }, NEWS, NOW), []);
  });

  test("plain text drops styles and tags", () => {
    assert.equal(plainText("<style>a{}</style><p>Grüezi <b>mitenand</b></p>"), "Grüezi mitenand");
  });
});

describe("the batch rules", () => {
  test("copying six words in a row of the outlet is copying; names and short phrases are not", () => {
    const teaser = "Ein Hund fährt allein mit dem Tram bis an den See";
    assert.equal(copiesSource(["De Hund fährt ganz eleigge mit em Tram."], teaser), false);
    assert.equal(copiesSource(["Stell dir vor: ein Hund fährt allein mit dem Tram!"], teaser), true);
  });

  test("a batch takes one story per source in turn", () => {
    const items = ["a", "a", "a", "b", "c", "c"].map((source, i) => ({ article: { source }, i }));
    assert.deepEqual(varied(items).map((x) => x.article.source), ["a", "b", "c", "a", "c", "a"]);
  });

  test("the day's batch: default when unset, off at 0, capped", () => {
    const o = { fallback: 6, cap: 12 };
    assert.equal(perDay(undefined, o), 6);
    assert.equal(perDay("", o), 6);
    assert.equal(perDay("0", o), 0);
    assert.equal(perDay("x", o), 0);
    assert.equal(perDay("3", o), 3);
    assert.equal(perDay("500", o), 12);
  });

  test("the free pool is low at half a day's allowance, or any empty counter", () => {
    assert.equal(poolLow([]), false, "no reading yet: unknown, not low");
    assert.equal(poolLow([{ window: "day", limit: 1000, remaining: 900 }]), false);
    assert.equal(poolLow([{ window: "day", limit: 1000, remaining: 500 }]), true);
    assert.equal(poolLow([{ window: "minute", limit: 30, remaining: 0 }]), true);
    assert.equal(poolLow([{ window: "unknown", limit: null, remaining: 3 }]), false);
  });
});

type A = Candidate & { n?: number };
function memory() {
  const articles = new Map<string, A>();
  const told: { id: string; level: number }[] = [];
  let before = 0;
  const store: NewsStore<A, number> = {
    hasHash: async (h) => [...articles.values()].some((a) => a.contentHash === h),
    saveArticle: async (c) => void articles.set(c.id, c),
    unretold: async (limit) =>
      [...articles.values()].map((article) => ({ article, missing: [1, 2].filter((l) => !told.some((t) => t.id === article.id && t.level === l)) })).filter((x) => x.missing.length).slice(0, limit),
    retoldSince: async () => before,
  };
  return { store, articles, told, setBefore: (n: number) => (before = n) };
}
const twoFeeds = [FEATURED, OWN];
const fetchText = async (url: string) => (url.includes("watson") ? ATOM : WIKI);

describe("the run", () => {
  test("stores each story once and tells nothing without a teller", async () => {
    const m = memory();
    const first = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller: null, perDay: 6, now: NOW });
    const again = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller: null, perDay: 6, now: NOW });
    assert.equal(first.stored, 5);
    assert.equal(again.stored, 0);
  });

  test("the day's batch, less what was told today, varied, easy level first", async () => {
    const m = memory();
    m.setBefore(2);
    const calls: string[] = [];
    const teller: Teller<A, number> = {
      tell: async (a, level) => {
        calls.push(`${a.source}:${level}`);
        return { lines: ["Öppis ganz Eigets."], save: async () => void m.told.push({ id: a.id, level }) };
      },
    };
    const report = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller, perDay: 6, now: NOW });
    assert.equal(report.retold, 4, "6 a day, 2 already told");
    assert.deepEqual(calls.slice(0, 2).map((c) => c.split(":")[0]).sort(), ["watson-fun", "wikipedia-de-featured"], "one per source first");
    assert.ok(calls.every((c) => c.endsWith(":1")), "every story at the easy level before any second level");
  });

  test("stops when the pool is low, and at the first failed call", async () => {
    const m = memory();
    let n = 0;
    const low = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller: { tell: async () => (n++, null) }, perDay: 6, poolLow: () => true, now: NOW });
    assert.equal(low.skipped, "pool-low");
    assert.equal(n, 0);
    const failing = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller: { tell: async () => (n++, Promise.reject(new Error("429"))) }, perDay: 6, now: NOW });
    assert.equal(n, 1, "no second call after a refusal");
    assert.deepEqual(failing.failed, ["model"]);
  });

  test("an own-words telling that copies the outlet is refused; a licensed one may quote its excerpt", async () => {
    const m = memory();
    const saved: string[] = [];
    const teller: Teller<A, number> = { tell: async (a) => ({ lines: [`${a.excerpt}`], save: async () => void saved.push(a.source) }) };
    const report = await runNews({ registry: NEWS, sources: twoFeeds, fetchText, store: m.store, teller, perDay: 12, levelsPerStory: 1, now: NOW });
    assert.ok(!saved.includes("watson-fun"), "copied teaser: not kept");
    assert.ok(saved.includes("wikipedia-de-featured"));
    assert.equal(report.gated, 2);
  });
});

test("the folder imports nothing from the app: only itself and node", () => {
  const dir = new URL(".", import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const text = readFileSync(new URL(file, dir), "utf8");
    for (const m of text.matchAll(/from\s+"([^"]+)"/g)) assert.match(m[1]!, /^(\.\/|node:)/, `${file} imports ${m[1]}`);
  }
});
