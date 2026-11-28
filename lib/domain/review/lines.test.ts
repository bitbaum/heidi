import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { MAX_ORIGIN, MAX_SUGGESTION, allReviews, readReader, readReview, saveReview } from "./lines.ts";

const LINES: Record<string, string[]> = { handover: ["first line", "second line"] };
const lineOf = (scene: string, line: number) => LINES[scene]?.[line];
const A = "a1b2c3d4-1111-4111-8111-11111111abcd";
const B = "22222222-2222-4222-8222-222222222222";

test("a reader is a random id a browser made up, and nothing else", () => {
  assert.equal(readReader(A), A);
  for (const bad of ["", "me", "someone@example.org", A.toUpperCase(), `${A} `, 7, null, undefined]) assert.equal(readReader(bad), null, String(bad));
});

test("only a line that exists can be reviewed, and the wording kept is the server's", () => {
  assert.deepEqual(readReview({ scene: "handover", line: 1, verdict: "ok", shown: "something else" }, lineOf), {
    scene: "handover",
    line: 1,
    verdict: "ok",
    shown: "second line",
  });
  for (const bad of [
    null,
    "ok",
    { scene: "handover", line: 2, verdict: "ok" },
    { scene: "elsewhere", line: 0, verdict: "ok" },
    { scene: "handover", line: 0.5, verdict: "ok" },
    { scene: "handover", line: "0", verdict: "ok" },
    { scene: "handover", line: 0, verdict: "perfect" },
    { scene: "handover", line: 0 },
  ]) {
    assert.equal(readReview(bad, lineOf), null, JSON.stringify(bad));
  }
});

test("what a reader typed is tidied and cut, and dropped where it says nothing", () => {
  const wrong = readReview({ scene: "handover", line: 0, verdict: "wrong", suggestion: `  so   seit me\n das ${"x".repeat(500)}`, origin: `  Züri  Oberland ${"y".repeat(200)}` }, lineOf);
  assert.ok(wrong?.suggestion?.startsWith("so seit me das x"));
  assert.equal(wrong?.suggestion?.length, MAX_SUGGESTION);
  assert.equal(wrong?.origin?.length, MAX_ORIGIN);
  // "That is how we say it" needs no other wording.
  assert.equal(readReview({ scene: "handover", line: 0, verdict: "ok", suggestion: "anything" }, lineOf)?.suggestion, undefined);
  assert.equal(readReview({ scene: "handover", line: 0, verdict: "unsure", suggestion: "   ", origin: 4 }, lineOf)?.suggestion, undefined);
});

describe("the verdicts", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const NOW = new Date("2026-11-28T12:00:00.000Z");
  const review = (line: number, verdict: string, more: object = {}) => readReview({ scene: "handover", line, verdict, ...more }, lineOf)!;

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("one verdict per reader and line; the owner reads disputed lines first", async () => {
    await saveReview(run, A, review(0, "ok"), NOW);
    await saveReview(run, A, review(1, "ok"), NOW);
    // A changes their mind about the second line: replaced, not added.
    await saveReview(run, A, review(1, "wrong", { suggestion: "better line", origin: "Winterthur" }), NOW);
    await saveReview(run, B, review(1, "unsure"), NOW);
    await saveReview(run, B, review(0, "ok"), NOW);

    const all = await allReviews(run);
    assert.equal(all.readers, 2);
    assert.deepEqual(all.lines, [
      { scene: "handover", line: 1, shown: ["second line"], ok: 0, wrong: 1, unsure: 1, suggestions: ["better line"], origins: ["Winterthur"] },
      { scene: "handover", line: 0, shown: ["first line"], ok: 2, wrong: 0, unsure: 0, suggestions: [], origins: [] },
    ]);
    // What the owner reads names no reader.
    assert.ok(!JSON.stringify(all).includes(A) && !JSON.stringify(all).includes(B));
  });
});
