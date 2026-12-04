import { test } from "node:test";
import assert from "node:assert/strict";
import { EXPLAINED_IN, explainedInLabel } from "./explained-in.ts";
import { getDictionary } from "./index.ts";
import type { Locale } from "./locales.ts";

test("every site language's line equals its dictionary's own", () => {
  for (const [code, line] of Object.entries(EXPLAINED_IN)) {
    assert.equal(line, getDictionary(code as Locale).chat.explanationsIn, code);
  }
});

test("the label follows the answer's language, then the interface's", () => {
  assert.equal(explainedInLabel("de", "Explanations in English"), "Erklärungen auf Deutsch");
  assert.equal(explainedInLabel("en", "Erklärungen auf Deutsch"), "Explanations in English");
  assert.equal(explainedInLabel(undefined, "Explanations in English"), "Explanations in English");
  assert.equal(explainedInLabel("es", "x"), "Español");
});
