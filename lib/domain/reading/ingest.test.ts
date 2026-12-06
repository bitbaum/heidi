import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, ingest, type ArticleCandidate, type ArticleStore, type Retelling, type StoredArticle } from "./ingest.ts";
import { NEWS } from "../../server/news/index.ts";
import { PUBLISHED } from "./shelf.ts";
import { VARIETY } from "../../variety/active.ts";
import { FIELDS } from "../interests/fields.ts";
import type { Ask } from "./written.ts";

/**
 * Heidi's teller in the news plumbing (`lib/server/news/`, tested there for
 * the feeds, the source rules, the batch and the pool): the gate, the
 * meanings, the questions from the same call, and the interests.
 */
const NOW = new Date("2026-12-06T05:00:00Z");

const item = (day: number, name: string) => `<item>
  <title>Am ${day}. Dezember auf Wikipedia exzellenter Artikel</title>
  <link>https://de.wikipedia.org/wiki/Spezial:Feedobjekt/featured/202612${String(day).padStart(2, "0")}000000/de</link>
  <description>&lt;b&gt;&lt;a href="/wiki/${name}"&gt;${name}&lt;/a&gt;&lt;/b&gt; ist ein Ort am See. Er hat viele Häuser.</description>
</item>`;
const FEED = `<?xml version="1.0"?><rss version="2.0"><channel>${item(4, "Wädenswil")}${item(5, "Rapperswil-Jona")}${item(6, "Uetliberg")}${item(7, "Zürichsee")}</channel></rss>`;
const ATOM = `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"><entry><published>2026-12-06T07:00:00Z</published><title>Fondue auf dem Gipfel</title><link href="https://www.watson.ch/food/x"/><summary>Ein Koch serviert Fondue auf einem Berggipfel, mitten im Schnee.</summary></entry></feed>`;

function memoryStore() {
  const articles = new Map<string, StoredArticle>();
  const retellings: Retelling[] = [];
  const store: ArticleStore = {
    hasHash: async (hash) => [...articles.values()].some((a) => a.contentHash === hash),
    saveArticle: async (a: ArticleCandidate) => void articles.set(a.id, { ...a, interests: [] }),
    unretold: async (limit) =>
      [...articles.values()]
        .map((article) => ({ article, missing: LEVELS.filter((l) => !retellings.some((r) => r.articleId === article.id && r.level === l)) }))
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
  sources: [NEWS.sourceOf("wikipedia-de-featured")!],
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
    const report = await ingest({ ...base({ sources: [NEWS.sourceOf("wikipedia-de-featured")!, NEWS.sourceOf("wikipedia-de-onthisday")!], fetchText: async (url) => (url.includes("feed=featured&") ? null : FEED) }), store });
    assert.deepEqual(report.failed, ["wikipedia-de-featured"]);
    assert.equal(report.stored, 3);
  });

  test("an outlet's story is told in own words at two levels, with its questions from the same call and its topic as an interest", async () => {
    const { store, retellings, articles } = memoryStore();
    const prompts: string[] = [];
    const questions = [0, 1, 2].map((i) => ({ q: GOOD[i]!, options: GOOD.slice(0, 4) }));
    const model: Ask = async (messages) => {
      prompts.push(messages.map((m) => m.content).join("\n"));
      return JSON.stringify({ title: TITLE, sentences: GOOD.map((target) => ({ target, bridge: "Satz.", meanings: { en: "A sentence.", ru: "Предложение." } })), questions });
    };
    const report = await ingest({ ...base({ sources: [NEWS.sourceOf("watson-food")!], fetchText: async () => ATOM, model, retell: 6 }), store });
    assert.equal(report.stored, 1);
    assert.equal(report.retold, LEVELS.length, "one story, two levels, no more");
    assert.equal(prompts.length, 2, "one call per level: the questions come with the story");
    assert.match(prompts[0]!, /in your own words/);
    assert.match(prompts[0]!, /Fondue auf dem Gipfel/);
    assert.doesNotMatch(prompts[0]!, /Retell this news report/, "not the licensed retelling");
    assert.deepEqual([...articles.values()][0]!.interests.includes("food"), true);
    for (const r of retellings) assert.equal(r.questions?.length, 3, "the questions are kept with the retelling");
  });
});
