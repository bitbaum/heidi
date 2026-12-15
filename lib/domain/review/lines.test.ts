import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { MAX_ORIGIN, MAX_SUGGESTION, allReviews, readReader, readReview, readVia, saveOrigin, saveReview, standingOf } from "./lines.ts";
import { DEFAULT_COURSE } from "../../course/registry.ts";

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

test("an invitation is a short code, never free text", () => {
  for (const ok of ["sonnweid", "team-3", "a"]) assert.equal(readVia(ok), ok);
  for (const bad of ["", "Sonnweid", "anna meier", "a".repeat(41), "-x", "x@y", 3, null]) assert.equal(readVia(bad), null, String(bad));
  assert.equal(readReview({ scene: "handover", line: 0, verdict: "ok", via: "team-3" }, lineOf)?.via, "team-3");
  assert.equal(readReview({ scene: "handover", line: 0, verdict: "ok", via: "<b>" }, lineOf)?.via, undefined);
});

test("where a line stands: two voices, and `other` is agreement", () => {
  const at = (ok: number, other: number, wrong: number) => standingOf({ ok, other, wrong });
  assert.equal(at(1, 0, 0), "thin");
  assert.equal(at(0, 0, 1), "thin", "one reader who rejects it is one voice");
  assert.equal(at(2, 0, 0), "confirmed");
  // One says it like this, one says it differently but hears nothing false: the line stands.
  assert.equal(at(1, 1, 0), "confirmed");
  assert.equal(at(0, 0, 2), "rejected");
  assert.equal(at(1, 0, 1), "disputed");
  assert.equal(at(3, 1, 1), "disputed");
  assert.equal(at(1, 0, 2), "rejected");
  assert.equal(at(2, 0, 2), "disputed");
});

describe("the verdicts", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const NOW = new Date("2026-11-28T12:00:00.000Z");
  const review = (line: number, verdict: string, more: object = {}) => readReview({ scene: "handover", line, verdict, ...more }, lineOf)!;
  const C = "33333333-3333-4333-8333-3333333333cc";

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  test("several readers, one line: counted apart, disagreements first, no reader named", async () => {
    await saveReview(run, DEFAULT_COURSE.id, A, review(0, "ok", { via: "home-a" }), NOW);
    await saveReview(run, DEFAULT_COURSE.id, A, review(1, "ok", { via: "home-a" }), NOW);
    // A changes their mind about the second line: replaced, not added.
    await saveReview(run, DEFAULT_COURSE.id, A, review(1, "wrong", { suggestion: "better line", via: "home-a" }), NOW);
    await saveReview(run, DEFAULT_COURSE.id, B, review(1, "other", { suggestion: "my way" }), NOW);
    await saveReview(run, DEFAULT_COURSE.id, B, review(0, "ok"), NOW);
    await saveReview(run, DEFAULT_COURSE.id, C, review(0, "unsure", { via: "home-a" }), NOW);
    // B says where they are from at the end: written onto what they already answered.
    await saveOrigin(run, B, "  Winterthur ");

    const all = await allReviews(run, DEFAULT_COURSE.id);
    assert.equal(all.readers, 3);
    assert.deepEqual(all.invitations, { "home-a": 2, "(direct)": 1 });
    assert.deepEqual(all.lines, [
      {
        scene: "handover", line: 1, shown: ["second line"], ok: 0, other: 1, wrong: 1, unsure: 0, standing: "disputed",
        wordings: [{ text: "better line", verdict: "wrong" }, { text: "my way", verdict: "other", origin: "Winterthur" }],
        origins: ["Winterthur"],
      },
      { scene: "handover", line: 0, shown: ["first line"], ok: 2, other: 0, wrong: 0, unsure: 1, standing: "confirmed", wordings: [], origins: ["Winterthur"] },
    ]);
    for (const id of [A, B, C]) assert.ok(!JSON.stringify(all).includes(id));
  });
});
