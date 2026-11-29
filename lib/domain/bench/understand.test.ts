import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { SCENES } from "../../situations/display.ts";
import {
  UNDERSTAND_CASES,
  judgePrompt,
  readVerdicts,
  recentUnderstand,
  runUnderstand,
  saveUnderstand,
  summariseUnderstand,
  understandCases,
  type UnderstandCase,
} from "./understand.ts";

test("the cases: fixed, spread over the situations, lines the other person says", () => {
  const cases = understandCases(SCENES);
  assert.equal(cases.length, UNDERSTAND_CASES);
  assert.deepEqual(understandCases(SCENES), cases, "the same course gives the same cases");
  assert.equal(new Set(cases.map((c) => c.scene)).size, UNDERSTAND_CASES, "one per situation");
  const heard = new Map(SCENES.flatMap((s) => s.phrases.map((p) => [p.target, p] as const)));
  for (const c of cases) {
    const phrase = heard.get(c.line)!;
    assert.equal(phrase.direction, "hear");
    assert.notEqual(phrase.speaker, "learner");
    assert.equal(c.meaning, phrase.bridge);
    assert.ok(c.line.split(/\s+/).length >= 5);
  }
});

test("each case is the least German-looking line of its situation", () => {
  const tokens = (t: string) => t.toLocaleLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  const likeness = (p: { target: string; bridge: string }) => {
    const b = new Set(tokens(p.bridge));
    const own = tokens(p.target);
    return own.filter((w) => b.has(w)).length / own.length;
  };
  for (const c of understandCases(SCENES)) {
    const scene = SCENES.find((s) => s.id === c.scene)!;
    const others = scene.phrases.filter((p) => p.direction === "hear" && p.speaker !== "learner" && p.bridge?.trim() && p.target.split(/\s+/).length >= 5);
    const mine = likeness({ target: c.line, bridge: c.meaning });
    assert.ok(others.every((p) => likeness(p) >= mine), c.line);
  }
});

test("verdicts are read strictly; anything else is no verdict", () => {
  assert.deepEqual(readVerdicts("A: SAME\nB: wrong"), { a: "same", b: "wrong" });
  assert.deepEqual(readVerdicts("**A:** PARTLY\n**B:** SAME"), { a: "partly", b: "same" });
  assert.deepEqual(readVerdicts("I think both are fine"), { a: "none", b: "none" });
});

test("the judge does not know which explanation is Heidi's, and the order alternates", async () => {
  const cases: UnderstandCase[] = [
    { line: "l1", meaning: "m1", scene: "s1" },
    { line: "l2", meaning: "m2", scene: "s2" },
  ];
  const shown: string[] = [];
  const results = await runUnderstand(cases, {
    heidi: async () => "EXPLANATION-ONE",
    raw: async () => "EXPLANATION-TWO",
    judge: async (prompt) => {
      assert.doesNotMatch(prompt.system + prompt.user, /heidi/i);
      shown.push(prompt.user.includes("A: EXPLANATION-ONE") ? "heidi-first" : "raw-first");
      // A judge that always calls A right and B wrong.
      return "A: SAME\nB: WRONG";
    },
    bridgeName: "German",
    sleep: async () => {},
  });
  assert.deepEqual(shown, ["heidi-first", "raw-first"]);
  // So a judge leaning to A cannot lean to Heidi: one each.
  assert.deepEqual(results.map((r) => [r.heidi, r.raw]), [["same", "wrong"], ["wrong", "same"]]);
});

test("no answer is never judged right", async () => {
  const [result] = await runUnderstand([{ line: "l", meaning: "m", scene: "s" }], {
    heidi: async () => null,
    raw: async () => "something",
    judge: async () => "A: SAME\nB: SAME",
    bridgeName: "German",
    sleep: async () => {},
  });
  assert.equal(result!.heidi, "none");
  assert.equal(result!.raw, "same");
  assert.equal(judgePrompt({ line: "l", meaning: "m", scene: "s" }, "", "x", "German").user.includes("(no explanation)"), true);
});

describe("the runs", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("are kept and summed", async () => {
    await saveUnderstand(run, {
      ranAt: "2026-11-29T17:00:00.000Z",
      results: [
        { line: "a", meaning: "A", scene: "s", heidi: "same", raw: "wrong" },
        { line: "b", meaning: "B", scene: "s", heidi: "partly", raw: "none" },
      ],
    });
    const [latest] = await recentUnderstand(run);
    const sum = summariseUnderstand(latest!);
    assert.equal(sum.total, 2);
    assert.deepEqual(sum.heidi, { same: 1, partly: 1, wrong: 0, none: 0 });
    assert.deepEqual(sum.raw, { same: 0, partly: 0, wrong: 1, none: 1 });
  });
});
