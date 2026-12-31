import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { EMPTY_MODEL } from "../practice/model.ts";
import { NO_MEMORY } from "../practice/memory.ts";
import { leanPlan, masteryOf, type Ledger } from "./mastery.ts";
import { planFor, subjectFor } from "./subjects.ts";

/**
 * ONE MODEL, FOUR SURFACES. The situation page (panel), Home («Wo stehe
 * ich?», via `/api/mastery/all`), the vocabulary page (one row per group) and
 * the grammar page (panel) all get their topic from `planFor(key)` and their
 * number from `masteryOf`. Here one fixture learner is put through each
 * surface's path and the numbers are pinned (a snapshot): they cannot drift
 * apart without this test changing.
 */
const DAY = Math.floor(Date.UTC(2026, 11, 5) / 86_400_000);

function fixture(): Ledger {
  const apero = planFor("scenes:apero")!;
  const words = Object.fromEntries(apero.words.slice(0, 8).map((w) => [w.target, { asked: 6, missed: 1 }]));
  const lines = Object.fromEntries(apero.lines.slice(0, 10).map((l) => [l.key, { asked: 4, missed: 0 }]));
  const area = { top: { cloze: 0, translate: 2, reply: 1 } as const, days: [[DAY - 9, 8, 0], [DAY - 4, 7, 0], [DAY, 9, 1]] as const };
  return {
    model: { ...EMPTY_MODEL, words, lines, topics: { articles: { asked: 6, missed: 0 } } },
    memory: NO_MEMORY,
    evidence: { all: area, "scenes:apero": area, "topics:articles": area, ...Object.fromEntries(apero.words.map((w) => [`words:${w.target}`, area])) },
    now: new Date(Date.UTC(2026, 11, 5, 18)),
  };
}

const KEYS = ["scenes:apero", "topics:articles", "groups:everyday", "all"];

test("every key every surface uses resolves, the same plan each time", () => {
  for (const key of KEYS) {
    assert.ok(subjectFor(key), key);
    assert.equal(planFor(key), planFor(key), `${key}: one plan per process`);
  }
  assert.equal(planFor("scenes:nowhere"), null);
  assert.equal(planFor("bogus"), null);
});

test("SNAPSHOT: the same fixture, the same % on all four surfaces", () => {
  const ledger = fixture();
  const situationPage = masteryOf(planFor("scenes:apero")!, ledger).percent;
  // Home reads the plan as JSON from the route; the number survives the trip.
  const home = masteryOf(JSON.parse(JSON.stringify(planFor("all")!)), ledger).percent;
  const homeApero = masteryOf(JSON.parse(JSON.stringify(planFor("scenes:apero")!)), ledger).percent;
  // The vocabulary page passes lean plans: same number.
  const vocabulary = masteryOf(leanPlan(planFor("groups:everyday")!), ledger).percent;
  const vocabularyFull = masteryOf(planFor("groups:everyday")!, ledger).percent;
  const grammarPage = masteryOf(planFor("topics:articles")!, ledger).percent;
  assert.equal(homeApero, situationPage);
  assert.equal(vocabulary, vocabularyFull);
  const snapshot = { situationPage, home, vocabulary, grammarPage };
  console.log(`DHE-21 mastery snapshot: ${JSON.stringify(snapshot)}`);
  assert.deepEqual(snapshot, SNAPSHOT);
});

test("the four surfaces all call the one function", () => {
  const read = (p: string) => readFileSync(fileURLToPath(new URL(`../../../${p}`, import.meta.url)), "utf8");
  assert.match(read("app/[locale]/situations/[id]/page.tsx"), /planFor\(`scenes:/);
  assert.match(read("app/[locale]/grammar/[topic]/page.tsx"), /planFor\(`topics:/);
  assert.match(read("app/[locale]/vocabulary/(list)/page.tsx"), /planFor\(`groups:/);
  assert.match(read("app/[locale]/_components/mastery/course-mastery.tsx"), /\/api\/mastery\/all/);
  assert.match(read("app/api/mastery/[key]/route.ts"), /planFor\(/);
  for (const c of ["mastery-panel.tsx", "mastery-list.tsx", "course-mastery.tsx"]) {
    assert.match(read(`app/[locale]/_components/mastery/${c}`), /masteryOf|useMastery/);
  }
});

// 2026-12-14: 39→38 and 20→19 when true claims without a near-miss line left
// the pool (`askedAlone`): fewer questions, the same fixture answers a smaller share.
// 2026-12-16: 19→20 when the questions a reader with no Zurich German solves
// (the hub solver, German endings) left the pool: the same fixture, a larger share.
// 2026-12-16: home 16→15 when the «swiss» questions (how Switzerland writes) joined the bank: more questions, the same fixture.
// 2026-12-17: grammarPage 20→21 when «find the German word» stopped carrying its
// line's grammar topic (`kinds/spot.ts`): the articles topic holds fewer questions.
// 2026-12-31: grammarPage 21→23 when the industry and exam conversations took the seats beside the articles questions.
const SNAPSHOT = { situationPage: 38, home: 15, vocabulary: 24, grammarPage: 23 };
