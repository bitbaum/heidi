import { test } from "node:test";
import assert from "node:assert/strict";
import { bridgeLeaks, chrF, cleanReply, samplePairs, summarize, type Scored } from "./models.ts";

test("chrF: 100 for the same line, 0 for nothing in common, higher for closer", () => {
  assert.equal(Math.round(chrF("Händ Sie e Charte?", "Händ Sie e Charte?")), 100);
  assert.equal(chrF("", "abc"), 0);
  assert.equal(chrF("xyz", "abc"), 0);
  assert.ok(chrF("Händ Si e Charte?", "Händ Sie e Charte?") > chrF("Haben Sie eine Karte?", "Händ Sie e Charte?"));
});

test("chrF needs no spaces: it scores Japanese as readily as Bernese", () => {
  // One particle differs (に/へ); an unrelated sentence shares only «ま» and «す».
  assert.ok(chrF("東京に行きます", "東京へ行きます") > 30);
  assert.ok(chrF("大阪で食べました", "東京へ行きます") < 5);
});

test("bridgeLeaks: a bridge word our line does not have is a word left untranslated", () => {
  const pair = { id: "x", bridge: "Sind Sie verheiratet?", target: "Sind Sie verhüratet?" };
  assert.deepEqual(bridgeLeaks("Sind Sie verheiratet?", pair), ["verheiratet"]);
  assert.deepEqual(bridgeLeaks("Sind Sie verhüratet?", pair), []);
});

test("cleanReply keeps the first line, without quotes or a reasoning block", () => {
  assert.equal(cleanReply("<think>hmm</think>\n«Händ Sie e Charte?»\n(Translation)"), "Händ Sie e Charte?");
});

test("samplePairs: the same lines every run, spread over the whole list, short lines left out", () => {
  const pairs = Array.from({ length: 100 }, (_, i) => ({ id: String(i), target: `eins zwei drei ${i}`, bridge: "b" }));
  const a = samplePairs([{ id: "short", target: "Ja.", bridge: "Ja." }, ...pairs], 10);
  assert.equal(a.length, 10);
  assert.deepEqual(a, samplePairs([{ id: "short", target: "Ja.", bridge: "Ja." }, ...pairs], 10));
  assert.ok(!a.some((p) => p.id === "short"));
  assert.ok(Number(a.at(-1)!.id) >= 80);
});

test("summarize: clean means no rule finding, no foreign form and, for the strict rate, nothing left untranslated", () => {
  const rows: Scored[] = [
    { id: "a", task: "write", ok: true, ms: 100, chrf: 80, ruleFindings: 0, foreign: 0, leaked: [] },
    { id: "b", task: "write", ok: true, ms: 300, chrf: 60, ruleFindings: 0, foreign: 0, leaked: ["verheiratet"] },
    { id: "c", task: "write", ok: false, ms: 50, error: "429" },
    { id: "a", task: "understand", ok: true, ms: 200, chrf: 90 },
  ];
  const s = summarize("m", rows);
  assert.equal(s.answered, 3);
  assert.equal(s.asked, 4);
  assert.equal(s.writeChrf, 70);
  assert.equal(s.writeClean, 1);
  assert.equal(s.writeNoLeak, 0.5);
  assert.equal(s.understandChrf, 90);
});
