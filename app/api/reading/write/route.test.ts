import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { handle } from "./route.ts";
import { PUBLISHED } from "../../../../lib/domain/reading/shelf.ts";
import type { Ask } from "../../../../lib/domain/reading/written.ts";

/**
 * The route that writes a text on request, with a model written here.
 * Practice plan §6: gate pass and fail, the label, the news link, and no
 * model call unless somebody asked.
 */

const GOOD = PUBLISHED.filter((line) => line.split(" ").length >= 3).slice(0, 5);
const BAD = Array.from({ length: 5 }, (_, i) => `Blorfi wumpli trazzli quobbi zennu ${i}.`);
const answer = (lines: readonly string[]) => JSON.stringify({ title: "", sentences: lines.map((target) => ({ target, bridge: "Satz." })) });

const ITEM = { headline: "Bundesrat und Parlament einigen sich", link: "https://www.srf.ch/news/schweiz/abc", teaser: "Die Räte haben sich geeinigt." };

function deps(answers: string[], over: { refused?: Response } = {}) {
  const seen = { calls: 0, counted: [] as string[], fetched: 0 };
  const model: Ask = async () => {
    seen.calls++;
    return answers.shift() ?? "";
  };
  return {
    seen,
    deps: {
      model: () => model,
      news: async () => {
        seen.fetched++;
        return ITEM;
      },
      count: async (key: string) => {
        seen.counted.push(key);
      },
      limits: async () => ({ refused: over.refused ?? null, pass: false }),
    },
  };
}

const post = (body: unknown) =>
  new Request("http://localhost/api/reading/write", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("a text that passes the gate comes back with its label, counted as passed", async () => {
  const { deps: d, seen } = deps([answer(GOOD)]);
  const res = await handle(post({ kind: "interest", interest: "food", locale: "de" }), d);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.label, "Von Heidi geschrieben, nicht von Menschen gelesen");
  assert.equal(body.text.origin.kind, "machine");
  assert.equal(body.text.reviewed, false);
  assert.equal(seen.calls, 1);
  assert.deepEqual(seen.counted, ["go:written:interest:passed"]);
});

test("a text the gate still doubts after one retry is refused and counted as refused", async () => {
  const { deps: d, seen } = deps([answer(BAD), answer(BAD)]);
  const body = await (await handle(post({ kind: "interest", interest: "sport", locale: "en" }), d)).json();
  assert.equal(body.ok, false);
  assert.equal(body.reason, "refused");
  assert.equal(body.text, undefined, "nothing of the text is sent");
  assert.equal(seen.calls, 2);
  assert.deepEqual(seen.counted, ["go:written:interest:refused"]);
});

test("the news retelling carries the report's headline and link, never its text", async () => {
  const { deps: d, seen } = deps([answer(GOOD)]);
  const body = await (await handle(post({ kind: "news", locale: "fr" }), d)).json();
  assert.equal(body.ok, true);
  assert.deepEqual(body.source, { headline: ITEM.headline, link: ITEM.link });
  assert.equal(body.label, "Écrit par Heidi, pas relu par une personne");
  assert.ok(!JSON.stringify(body).includes(ITEM.teaser), "the teaser is the model's input only");
  assert.equal(seen.fetched, 1);
  assert.deepEqual(seen.counted, ["go:written:news:passed"]);
});

test("no model call and no feed fetch without a well-formed request", async () => {
  for (const body of [{}, { kind: "interest" }, { kind: "interest", interest: "chess" }, { kind: "weather" }]) {
    const { deps: d, seen } = deps([answer(GOOD)]);
    const res = await handle(post(body), d);
    assert.equal(res.status, 400);
    assert.equal(seen.calls + seen.fetched, 0);
  }
});

test("a refused allowance stops the request before the model or the feed", async () => {
  const { deps: d, seen } = deps([answer(GOOD)], { refused: new Response("no", { status: 429 }) });
  const res = await handle(post({ kind: "news" }), d);
  assert.equal(res.status, 429);
  assert.equal(seen.calls + seen.fetched, 0);
});

test("the route answers a POST only: no GET, and no timer in it", () => {
  const source = readFileSync(new URL("./route.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /export (async )?function GET\b/);
  assert.doesNotMatch(source, /\bsetInterval\(|\bsetTimeout\(|\bcron\b/i);
});
