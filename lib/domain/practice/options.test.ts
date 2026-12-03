import { test } from "node:test";
import assert from "node:assert/strict";
import { measure, solveLike, solveShape, solveUnlike, verifyRow, type Row } from "../../../scripts/audit/options.ts";

/**
 * Every chosen-answer question, measured against readers who know no Zurich
 * German (`scripts/audit/options.ts`). Owner, 2026-12-03, from a phone:
 * "ridiculously easy", "the options just don't make sense".
 *
 * Before that day, measured: «How do you say this in Zurich German?» in a
 * run was answered by the option most like the German 99% of the time
 * (chance 33%); «Stimmt das?» by how much line and claim look alike 96%
 * (chance 50%). The bounds hold the rebuilt questions near chance, with room
 * for a course that grows.
 */
const report = measure();
const row = (kind: string): Row => {
  const found = report.rows.find((r) => r.kind === kind);
  assert.ok(found, `no row for ${kind}`);
  return found;
};

test("«say it in Zurich German»: neither the most nor the least German-looking option gives the line away", () => {
  const r = row("run: say it in Zurich");
  assert.ok(r.n >= 600, `${r.n} questions`);
  assert.ok(r.like! <= 0.4, `most like the German: ${r.like}`);
  assert.ok(r.unlike! <= 0.45, `least like the German: ${r.unlike}`);
  assert.ok(r.shape <= 0.4 && r.longest <= 0.4, `shape ${r.shape}, longest ${r.longest}`);
});

test("«say it in Zurich German»: the wrong options are near misses of the line for most lines; the rest are counted", () => {
  const { backNear, backFallback } = report.coverage;
  assert.ok(backNear / (backNear + backFallback) >= 0.7, `${backNear} near misses, ${backFallback} fallbacks`);
});

test("«which one is Zurich German»: no better than a guess by looks", () => {
  const r = row("run: which is Zurich");
  assert.ok(r.like! <= 0.4 && r.unlike! <= 0.5, `like ${r.like}, unlike ${r.unlike}`);
});

test("«Stimmt das?»: a false claim is never another line, and resemblance tells true from false far less", () => {
  const { verifyFalseOther, verifyFalseNear } = report.coverage;
  assert.equal(verifyFalseOther, 0);
  assert.ok(verifyFalseNear >= 200, `${verifyFalseNear} false claims`);
  for (const kind of ["verify (true/false)", "run: verify (true/false)"]) {
    const r = row(kind);
    // The best threshold in hindsight, an upper bound on any reader by looks.
    assert.ok(r.like! <= 0.7, `${kind}: by resemblance ${r.like}`);
    assert.ok(r.shape <= 0.62, `${kind}: by shape or the commoner answer ${r.shape}`);
  }
});

test("«what does this word mean?», asked from Zurich German: near chance by looks either way", () => {
  const r = row("meaning");
  assert.ok(r.like! <= 0.4 && r.unlike! <= 0.35, `like ${r.like}, unlike ${r.unlike}`);
});

test("«what is meant?»: more lines have a wrong meaning that is almost right", () => {
  const { meantOne, heard } = report.coverage;
  // 145 of 680 before 2026-12-03.
  assert.ok(meantOne / heard >= 0.4, `${meantOne} of ${heard}`);
});

test("«Find the German word»: the ending, the length and the odd one out do not find it", () => {
  const r = row("spot (find the German word)");
  assert.ok(r.n >= 600, `only ${r.n}`);
  // A German reader who taps any word their own German writes: about twice
  // chance, because Zurich lines share many words with German («Sie», «das»).
  assert.ok(r.like! <= 0.45, `a German word ${r.like}`);
  assert.ok(r.unlike! <= 0.32, `the lone -en ${r.unlike}`);
  assert.ok(r.shape <= 0.25 && r.longest <= 0.25, `shape ${r.shape}, longest ${r.longest}`);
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
