import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

/**
 * The reading page asks a text's questions in the text's own course.
 *
 * A source scan, because the defect compiles and renders: outside its pack's
 * scope a line question is judged by the default course's standard, and 30
 * of the 49 texts of the four other courses showed other questions than the
 * ones their shelf had checked (2026-12-17).
 */
const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");

test("a text's questions are built in its course's scope, as its shelf checked them", () => {
  const kit = read("./reading-kit.ts");
  assert.match(kit, /inPack\(course\.pack, \(\) =>\s*questionsFor\(/);
  assert.equal(kit.match(/questionsFor\(/g)?.length, 1, "one place builds a text's questions");
});

test("a wrong answer is told why, with the practice item's own explanation", () => {
  const view = read("./question-view.tsx");
  assert.match(view, /whyNot\(/);
  assert.match(view, /<Explanation item=\{question\.item\} missed/);
});
