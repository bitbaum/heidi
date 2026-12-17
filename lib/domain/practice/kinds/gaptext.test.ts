import { test } from "node:test";
import assert from "node:assert/strict";
import { gapMarks } from "./gaptext.ts";

test("a wrong gap shows the word placed and the word that belongs there", () => {
  const item = { bank: ["isch", "Chind", "Händ"], answer: [0, 1, 2] };
  const marks = gapMarks(item, [2, 1, 0]);
  assert.deepEqual(marks[0], { placed: "Händ", right: "isch", correct: false });
  assert.deepEqual(marks[1], { placed: "Chind", right: "Chind", correct: true });
  assert.deepEqual(marks[2], { placed: "isch", right: "Händ", correct: false });
});

test("an empty gap is not right, and still knows its word", () => {
  assert.deepEqual(gapMarks({ bank: ["a", "b"], answer: [1] }, [null]), [{ placed: null, right: "b", correct: false }]);
});
