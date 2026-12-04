import { test } from "node:test";
import assert from "node:assert/strict";
import { explainedInLabel } from "./explained-in.ts";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";

test("every site language's line is its dictionary's own", () => {
  for (const code of LOCALES) {
    assert.equal(explainedInLabel(code, "x"), getDictionary(code).chat.explanationsIn, code);
  }
});

test("the label follows the answer's language, then the interface's", () => {
  const de = getDictionary("de").chat.explanationsIn;
  const en = getDictionary("en").chat.explanationsIn;
  assert.equal(explainedInLabel("de", en), de);
  assert.equal(explainedInLabel("en", de), en);
  assert.equal(explainedInLabel(undefined, en), en);
  assert.equal(explainedInLabel(null, en), en);
  assert.equal(explainedInLabel("es", "x"), "Español");
});
