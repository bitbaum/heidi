import { test } from "node:test";
import assert from "node:assert/strict";
import { measure, solveLike, solveShape, solveUnlike, verifyRow, type Row } from "../../../scripts/audit/options.ts";
import { BEATS_CHANCE_AT_MOST } from "../questions/standard.ts";

/**
 * Every chosen-answer question, measured against readers who know no Zurich
 * German (`scripts/audit/options.ts`). Owner, 2026-12-03, from a phone:
 * "ridiculously easy", "the options just don't make sense", and then "Are
 * they difficult, or ridiculously simple?"
 *
 * Before the standard (`lib/domain/questions/standard.ts`), measured that
 * day: «what is meant?» in a run answered by the option most like the line
 * 88% of the time (chance 33%), a word asked from German 91% (chance 25%),
 * «which word is missing» 65%, «which sentence says this» 70%. The bound is
 * the standard's: no reader beats chance by more than 15 points, for any
 * kind. The floors keep the bank from passing by having nothing in it.
 */
const report = measure();
const row = (kind: string): Row => {
  const found = report.rows.find((r) => r.kind === kind);
  assert.ok(found, `no row for ${kind}`);
  return found;
};

test("the standard: no reader who knows no Zurich German beats chance by more than 15 points, for any kind", () => {
  const over = report.rows.filter((r) => r.n > 0 && r.worst > BEATS_CHANCE_AT_MOST + 1e-9);
  assert.deepEqual(
    over.map((r) => `${r.kind}: ${Object.entries(r.solvers).map(([id, x]) => `${id} ${x === null ? "–" : Math.round(x * 100)}%`).join(", ")} against ${Math.round(r.chance * 100)}%`),
    [],
  );
});

test("the bank still asks: every kind keeps questions after the standard", () => {
  const floors: Record<string, number> = {
    meaning: 60,
    form: 150,
    pair: 40,
    // 50 until 2026-12-16: 35 changed one easy word per wrong option (a pronoun,
    // «not», a number), so the right sentence was the one sharing most words
    // with the rest (the hub solver). They come back re-authored, with wrong
    // options a speaker has confirmed, not before.
    transform: 15,
    pick: 20,
    "spot (find the German word)": 40,
    "verify (true/false)": 70,
    "run: word in its line": 120,
    "run: which is Zurich": 120,
    "run: say it in Zurich": 120,
  };
  for (const [kind, floor] of Object.entries(floors)) assert.ok(row(kind).n >= floor, `${kind}: ${row(kind).n} questions, fewer than ${floor}`);
});

test("a guided run shows no bare «Stimmt das?» (owner, 2026-12-05): a line it can ask no other way is read", () => {
  assert.equal(row("run: verify (true/false)").n, 0);
});

test("«say it in Zurich German»: the wrong options are always versions of the line itself, never other lines", () => {
  assert.equal(report.coverage.backFallback, 0);
  assert.ok(report.coverage.backNear > 0);
});

test("«Stimmt das?»: a false claim is never another line, and true and false claims are asked as often", () => {
  const { verifyFalseOther, verifyFalseNear, verifyTrue } = report.coverage;
  assert.equal(verifyFalseOther, 0);
  assert.ok(Math.abs(verifyTrue - verifyFalseNear) <= Math.max(2, 0.1 * (verifyTrue + verifyFalseNear)), `${verifyTrue} true, ${verifyFalseNear} false`);
});

test("the solvers themselves: a tie is shared, the odd one out is found", () => {
  assert.equal(solveLike({ prompt: "gehen", options: ["gah", "gä"], answer: 0 }), 1);
  assert.equal(solveUnlike({ prompt: "gehen", options: ["gah", "gä"], answer: 1 }), 1);
  assert.equal(solveLike({ prompt: "x", options: ["a", "b"], answer: 0 }), 0.5);
  assert.equal(solveShape({ prompt: null, options: ["Ja.", "Nein.", "Wie bitte, was meinen Sie damit?"], answer: 2 }), 1);
  const v = verifyRow("v", [
    { said: "Am Sunntig", meaning: "Am Sonntag", truth: "Am Sonntag", correct: true },
    { said: "Am Sunntig", meaning: "Hallo", truth: "Am Sonntag", correct: false },
  ]);
  assert.equal(v.like, 1);
});
