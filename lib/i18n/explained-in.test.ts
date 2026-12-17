import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { explainedInLabel } from "./explained-in.ts";
import { explanationsInLabels } from "./explained-in-labels.ts";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";

const labels = explanationsInLabels();

test("every site language's line is its dictionary's own", () => {
  for (const code of LOCALES) {
    assert.equal(explainedInLabel(code, "x", labels), getDictionary(code).chat.explanationsIn, code);
  }
});

test("the label follows the answer's language, then the interface's", () => {
  const de = getDictionary("de").chat.explanationsIn;
  const en = getDictionary("en").chat.explanationsIn;
  assert.equal(explainedInLabel("de", en, labels), de);
  assert.equal(explainedInLabel("en", de, labels), en);
  assert.equal(explainedInLabel(undefined, en, labels), en);
  assert.equal(explainedInLabel(null, en, labels), en);
  assert.equal(explainedInLabel("es", "x", labels), "Español");
});

test("the client-side label imports no dictionary (it ships in the chat bundle)", () => {
  const src = readFileSync(new URL("./explained-in.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /from\s+["'][^"']*(\/index(\.ts)?|\/dictionaries\/[^"']*|@\/lib\/i18n)["']/);
});

test("an answer explained in the taught variety is named in the interface's own language", () => {
  // Live 2026-12-17: «Erklärige uf Züridütsch» under the chat of an English page.
  const en = getDictionary("en").chat;
  const variety = { code: "gsw", label: en.explanationsInVariety };
  assert.equal(explainedInLabel("gsw", en.explanationsIn, labels, variety), en.explanationsInVariety);
  assert.doesNotMatch(en.explanationsInVariety, /Erklärige/);
  // Any other language is still named as before.
  assert.equal(explainedInLabel("de", en.explanationsIn, labels, variety), getDictionary("de").chat.explanationsIn);
});
