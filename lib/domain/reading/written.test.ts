import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_SENTENCES, firstItem, gatedQuestions, readWritten, writeText, writtenKey, writtenPrompt, type Ask } from "./written.ts";
import { PUBLISHED } from "./shelf.ts";
import { VARIETY } from "../../variety/active.ts";

/** Five lines the course itself publishes: they pass the gate by construction. */
const GOOD = PUBLISHED.filter((line) => line.split(" ").length >= 3).slice(0, 5);
/** Five lines of words nobody has written: the gate must doubt them. */
const BAD = Array.from({ length: 5 }, (_, i) => `Blorfi wumpli trazzli quobbi zennu ${i}.`);

const answer = (lines: readonly string[]) => JSON.stringify({ title: "", sentences: lines.map((target) => ({ target, bridge: "Satz." })) });

function scripted(...answers: string[]): { model: Ask; calls: Parameters<Ask>[0][] } {
  const calls: Parameters<Ask>[0][] = [];
  return {
    calls,
    model: async (messages) => {
      calls.push([...messages]);
      const next = answers.shift();
      if (next === undefined) throw new Error("asked more often than scripted");
      return next;
    },
  };
}

const ask = { kind: "interest", topic: "Food and cooking", words: ["Zmorge", "Chäs"], level: 1 } as const;

test("a text the gate passes is shown at once, as machine-written and not reviewed", async () => {
  const { model, calls } = scripted(answer(GOOD));
  const out = await writeText({ ask, model, pack: VARIETY, published: PUBLISHED, id: "w1" });
  assert.equal(out.ok, true);
  assert.equal(calls.length, 1);
  if (!out.ok) return;
  assert.deepEqual(out.text.origin, { kind: "machine" });
  assert.equal(out.text.reviewed, false);
  assert.equal(out.text.sentences.length, 5);
  assert.ok(out.text.words > 0);
});

test("a doubtful text gets one second try, told by name what to change", async () => {
  const { model, calls } = scripted(answer(BAD), answer(GOOD));
  const out = await writeText({ ask, model, pack: VARIETY, published: PUBLISHED, id: "w2" });
  assert.equal(out.ok, true);
  assert.equal(out.ok && out.tries, 2);
  assert.equal(calls.length, 2);
  const correction = calls[1]!.at(-1)!.content;
  assert.match(correction, /COULD NOT BE CHECKED/);
  assert.match(correction, /blorfi/i);
});

test("a text still doubtful after the second try is refused, not shown", async () => {
  const { model, calls } = scripted(answer(BAD), answer(BAD));
  const out = await writeText({ ask, model, pack: VARIETY, published: PUBLISHED, id: "w3" });
  assert.equal(out.ok, false);
  assert.equal(!out.ok && out.reason, "gate");
  assert.equal(calls.length, 2, "never a third call");
});

test("an answer that is not a text is asked for once more, then given up", async () => {
  const { model, calls } = scripted("no json here", JSON.stringify({ sentences: [{ target: "Hoi" }] }));
  const out = await writeText({ ask, model, pack: VARIETY, published: PUBLISHED, id: "w4" });
  assert.equal(out.ok, false);
  assert.equal(!out.ok && out.reason, "unreadable");
  assert.equal(calls.length, 2);
});

test("fewer than five sentences is not a text; more than eight are cut", () => {
  assert.equal(readWritten(answer(GOOD.slice(0, 4))), null);
  const many = Array.from({ length: 12 }, () => GOOD[0]!);
  assert.equal(readWritten(answer(many))!.sentences.length, MAX_SENTENCES);
});

test("the prompt names the pack's language, the level, and for news the headline, never a made-up fact", () => {
  const news = writtenPrompt(VARIETY, { kind: "news", item: { headline: "Der Zürichsee friert zu", link: "https://example.org/a", teaser: "Kalt." }, level: 2 });
  assert.match(news.system, new RegExp(VARIETY.name));
  assert.match(news.system, /Invent no facts/);
  assert.match(news.user, /Der Zürichsee friert zu/);
  assert.match(news.user, /add nothing/);
  const topic = writtenPrompt(VARIETY, ask);
  assert.match(topic.user, /Zmorge, Chäs/);
});

const FEED = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>SRF News</title>
<item><title>Ohne Link</title></item>
<item><title><![CDATA[Bundesrat &amp; Parlament einigen sich]]></title><link>https://www.srf.ch/news/schweiz/abc</link>
<description>&lt;img src="https://img.srf.ch/x.jpg" /&gt;&lt;br/&gt;Die beiden Räte haben sich geeinigt.</description></item>
</channel></rss>`;

test("the feed's first item with a link: headline and link as they are, the picture dropped from the teaser", () => {
  assert.deepEqual(firstItem(FEED), {
    headline: "Bundesrat & Parlament einigen sich",
    link: "https://www.srf.ch/news/schweiz/abc",
    teaser: "Die beiden Räte haben sich geeinigt.",
  });
  assert.equal(firstItem("<rss></rss>"), null);
});

test("each outcome is counted under its own key", () => {
  assert.equal(writtenKey("news", true), "go:written:news:passed");
  assert.equal(writtenKey("interest", false), "go:written:interest:refused");
});

test("a reader without German gets every sentence's meaning in their own language, asked for by name", async () => {
  const reader = { tag: "ru", name: "Russian" };
  const prompt = writtenPrompt(VARIETY, { ...ask, readers: [reader] });
  assert.match(prompt.system, /meaning in Russian/);
  assert.doesNotMatch(writtenPrompt(VARIETY, ask).system, /"meaning"/, "a German reader is not asked for a third language");
  const raw = JSON.stringify({ title: "", sentences: GOOD.map((target) => ({ target, bridge: "Satz.", meaning: "Предложение." })) });
  const { model } = scripted(raw);
  const out = await writeText({ ask: { ...ask, readers: [reader] }, model, pack: VARIETY, published: PUBLISHED, id: "w-ru" });
  assert.equal(out.ok, true);
  if (!out.ok) return;
  assert.deepEqual(out.text.sentences[0]!.meanings, { ru: "Предложение." });
  assert.equal(readWritten(raw)!.sentences[0]!.meanings, undefined, "without a reader no meaning is kept");
});

test("a cached retelling asks every reader language at once, by code", async () => {
  const readers = [
    { tag: "en", name: "English" },
    { tag: "ru", name: "Russian" },
  ];
  assert.match(writtenPrompt(VARIETY, { ...ask, readers }).system, /English \("en"\), Russian \("ru"\)/);
  const raw = JSON.stringify({ title: "", sentences: GOOD.map((target) => ({ target, bridge: "Satz.", meanings: { en: "A sentence.", ru: "Предложение.", xx: "no" } })) });
  const draft = readWritten(raw, readers)!;
  assert.deepEqual(draft.sentences[0]!.meanings, { en: "A sentence.", ru: "Предложение." });
});

test("a story asks for its questions in the same answer; the licensed news retelling does not", () => {
  const item = { headline: "Fondue auf dem Gipfel", link: "https://example.org/x", teaser: "Ein Koch serviert Fondue." };
  const story = writtenPrompt(VARIETY, { kind: "story", item, level: 1 });
  const news = writtenPrompt(VARIETY, { kind: "news", item, level: 1 });
  assert.match(story.system, /"questions"/);
  assert.match(story.system, /playful title/);
  assert.match(story.user, /own words/);
  assert.doesNotMatch(news.system, /"questions"/);
  assert.match(news.user, /Retell this news report/, "the news button's prompt is unchanged");
});

test("story questions: whole ones are read, broken ones dropped, and the gate keeps only clean ones", () => {
  const sentences = GOOD.map((target) => ({ target, bridge: "Satz." }));
  const raw = JSON.stringify({
    title: "",
    sentences,
    questions: [
      { q: GOOD[0], options: GOOD.slice(0, 4) },
      { q: GOOD[1], options: GOOD.slice(0, 3) },
      { q: GOOD[2], options: [GOOD[0], GOOD[0], GOOD[1], GOOD[2]] },
      { q: GOOD[3], options: GOOD.slice(1, 5) },
      { q: GOOD[4], options: GOOD.slice(0, 4) },
    ],
  });
  const read = readWritten(raw)!;
  assert.equal(read.questions?.length, 3, "three options or a repeated answer: not a question");
  assert.equal(gatedQuestions(read.questions, VARIETY, PUBLISHED).length, 3);
  const doubtful = read.questions!.map((q, i) => (i === 0 ? { ...q, q: "Blorfi wumpli trazzli quobbi?" } : q));
  assert.deepEqual(gatedQuestions(doubtful, VARIETY, PUBLISHED), [], "fewer than three left clean: none, the screen makes its own");
});
