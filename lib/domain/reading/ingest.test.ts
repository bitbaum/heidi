import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { feedCandidates, ingest, plainText, type ArticleCandidate, type ArticleStore, type Retelling, type StoredArticle } from "./ingest.ts";
import { READING_SOURCES, licenceDecision, readableSources, sourceOf, type ReadingSource } from "./sources.ts";
import { PUBLISHED } from "./shelf.ts";
import { VARIETY } from "../../variety/active.ts";
import { FIELDS } from "../interests/fields.ts";
import type { Ask } from "./written.ts";

const NOW = new Date("2026-12-06T05:00:00Z");
const FEATURED = sourceOf("wikipedia-de-featured")!;

const item = (day: number, name: string) => `<item>
  <title>Am ${day}. Dezember auf Wikipedia exzellenter Artikel</title>
  <link>https://de.wikipedia.org/wiki/Spezial:Feedobjekt/featured/202612${String(day).padStart(2, "0")}000000/de</link>
  <description>&lt;style&gt;.mw-parser-output .x{color:red}&lt;/style&gt;&lt;a href="/wiki/Datei:Bild.jpg"&gt;Bild&lt;/a&gt; &lt;b&gt;&lt;a href="/wiki/${name}"&gt;${name.replace(/_/g, " ")}&lt;/a&gt;&lt;/b&gt; ist ein Ort am See. Er hat &amp;amp; viele Häuser.</description>
</item>`;
const FEED = `<?xml version="1.0"?><rss version="2.0"><channel><title>Die Artikel des Tages</title>${item(4, "Wädenswil")}${item(5, "Rapperswil-Jona")}${item(6, "Uetliberg")}${item(7, "Zürichsee")}</channel></rss>`;

describe("the licence filter decides what is stored and shown", () => {
  test("an allowed licence from an allowed source is stored, with its licence URL", () => {
    assert.deepEqual(licenceDecision("wikipedia-de-featured", "CC-BY-SA-4.0"), { store: true, licence: "CC-BY-SA-4.0", licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/" });
  });

  test("a licence the source does not allow is refused", () => {
    assert.deepEqual(licenceDecision("wikipedia-de-featured", "CC-BY-2.5"), { store: false, reason: "not-allowed" });
  });

  test("an unknown or missing licence is refused", () => {
    assert.deepEqual(licenceDecision("wikipedia-de-featured", "CC-BY-NC-4.0"), { store: false, reason: "no-licence" });
    assert.deepEqual(licenceDecision("wikipedia-de-featured", undefined), { store: false, reason: "no-licence" });
    assert.deepEqual(licenceDecision("wikipedia-de-featured", ""), { store: false, reason: "no-licence" });
  });

  test("an unknown source is refused, whatever licence it claims", () => {
    assert.deepEqual(licenceDecision("tagesanzeiger", "CC-BY-SA-4.0"), { store: false, reason: "unknown-source" });
  });

  test("the sources whose terms reserve their rights allow nothing", () => {
    for (const id of ["admin-ch", "stadt-zuerich", "srg-srf", "swi", "gutenberg"]) {
      const source = sourceOf(id)!;
      assert.deepEqual(source.allow, [], id);
      assert.equal(licenceDecision(id, "CC-BY-SA-4.0").store, false, id);
    }
  });

  test("only sources with a feed and an allowed licence are read; nothing is republished in full", () => {
    assert.deepEqual(
      readableSources().map((s) => s.id),
      ["wikipedia-de-featured", "wikipedia-de-onthisday"],
    );
    for (const s of READING_SOURCES) {
      assert.equal(s.republish, false, s.id);
      assert.match(s.terms, /^(https:\/\/|docs\/reading-sources\.md#)/, `${s.id} names the terms page it was judged by`);
      assert.match(s.read, /^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("reading a feed", () => {
  test("takes the newest items, names the article, and keeps what attribution needs", () => {
    const got = feedCandidates(FEED, FEATURED, NOW);
    assert.equal(got.length, 3);
    assert.deepEqual(
      got.map((c) => c.title),
      ["Zürichsee", "Uetliberg", "Rapperswil-Jona"],
    );
    const first = got[0]!;
    assert.equal(first.link, "https://de.wikipedia.org/wiki/Zürichsee");
    assert.equal(first.licence, "CC-BY-SA-4.0");
    assert.equal(first.licenceUrl, "https://creativecommons.org/licenses/by-sa/4.0/");
    assert.equal(first.retrievedAt, NOW.toISOString());
    assert.match(first.contentHash, /^[0-9a-f]{64}$/);
    assert.match(first.id, /^a-[0-9a-f]{16}$/);
    assert.doesNotMatch(first.excerpt, /mw-parser-output|<|&amp;/, "styles, tags and entities are gone");
    assert.match(first.excerpt, /ist ein Ort am See/);
  });

  test("is the same every time", () => {
    assert.deepEqual(feedCandidates(FEED, FEATURED, NOW), feedCandidates(FEED, FEATURED, NOW));
  });

  test("a refused source yields nothing, even with a feed in hand", () => {
    const refused: ReadingSource = { ...sourceOf("admin-ch")!, feed: "https://www.newsd.admin.ch/newsd/feeds/rss" };
    assert.deepEqual(feedCandidates(FEED, refused, NOW), []);
  });

  test("plain text drops styles and tags", () => {
    assert.equal(plainText("<style>a{}</style><p>Grüezi <b>mitenand</b></p>"), "Grüezi mitenand");
  });
});

function memoryStore() {
  const articles = new Map<string, StoredArticle>();
  const retellings: Retelling[] = [];
  const store: ArticleStore = {
    hasHash: async (hash) => [...articles.values()].some((a) => a.contentHash === hash),
    saveArticle: async (a: ArticleCandidate) => void articles.set(a.id, { ...a, interests: [] }),
    unretold: async (limit) =>
      [...articles.values()]
        .map((article) => ({ article, missing: ([1, 2, 3] as const).filter((l) => !retellings.some((r) => r.articleId === article.id && r.level === l)) }))
        .filter((x) => x.missing.length > 0)
        .slice(0, limit),
    saveRetelling: async (r, interests) => {
      retellings.push(r);
      articles.set(r.articleId, { ...articles.get(r.articleId)!, interests });
    },
  };
  return { store, articles, retellings };
}

const GOOD = PUBLISHED.filter((line) => line.split(" ").length >= 3).slice(0, 5);
const TITLE = PUBLISHED.find((line) => line.split(" ").length <= 3 && !/[.?!]$/.test(line)) ?? GOOD[0]!.split(" ").slice(0, 2).join(" ");
const answer = (title: string) => JSON.stringify({ title, sentences: GOOD.map((target) => ({ target, bridge: "Satz.", meanings: { en: "A sentence.", ru: "Предложение." } })) });

const base = (over: Partial<Parameters<typeof ingest>[0]>) => ({
  sources: readableSources().slice(0, 1),
  fetchText: async () => FEED,
  model: null,
  retell: 0,
  pack: VARIETY,
  published: PUBLISHED,
  fields: FIELDS,
  readers: [
    { tag: "en", name: "English" },
    { tag: "ru", name: "Russian" },
  ],
  now: NOW,
  ...over,
});

describe("the ingest", () => {
  test("stores each article once, however often it runs, and calls no model without a budget", async () => {
    const { store, articles } = memoryStore();
    let calls = 0;
    const model: Ask = async () => {
      calls += 1;
      return answer(TITLE);
    };
    const first = await ingest({ ...base({ model, retell: 0 }), store });
    const again = await ingest({ ...base({ model, retell: 0 }), store });
    assert.equal(first.stored, 3);
    assert.equal(again.stored, 0, "the same content hash is not stored twice");
    assert.equal(articles.size, 3);
    assert.equal(calls, 0);
  });

  test("retells no more than its budget, through the gate, with meanings for the readers", async () => {
    const { store, retellings } = memoryStore();
    let calls = 0;
    const model: Ask = async () => {
      calls += 1;
      return answer(TITLE);
    };
    const report = await ingest({ ...base({ model, retell: 2 }), store });
    assert.equal(report.retold + report.gated, 2);
    assert.ok(calls <= 4, "at most two tries per retelling");
    for (const r of retellings) {
      assert.ok(r.title);
      assert.deepEqual(r.sentences[0]!.meanings, { en: "A sentence.", ru: "Предложение." });
    }
  });

  test("a retelling the gate doubts, or one without a title in the dialect, is not stored", async () => {
    const { store, retellings } = memoryStore();
    const bad = JSON.stringify({ title: "Blorfi", sentences: Array.from({ length: 5 }, (_, i) => ({ target: `Blorfi wumpli trazzli quobbi ${i}.`, bridge: "x" })) });
    const doubtful = await ingest({ ...base({ model: async () => bad, retell: 1 }), store });
    assert.equal(doubtful.gated, 1);
    const untitled = await ingest({ ...base({ model: async () => answer(""), retell: 1 }), store });
    assert.equal(untitled.gated, 1);
    assert.equal(retellings.length, 0);
  });

  test("a feed that cannot be read is reported, and the run goes on", async () => {
    const { store } = memoryStore();
    const report = await ingest({ ...base({ sources: readableSources(), fetchText: async (url) => (url.includes("feed=featured&") ? null : FEED) }), store });
    assert.deepEqual(report.failed, ["wikipedia-de-featured"]);
    assert.equal(report.stored, 3);
  });
});
