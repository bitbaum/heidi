import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";
import { GLOBAL_ERROR_WORDS } from "./global-error-words.ts";

test("the root error page's words are the dictionaries' words, in every language", () => {
  assert.deepEqual(Object.keys(GLOBAL_ERROR_WORDS).sort(), [...LOCALES].sort());
  for (const locale of LOCALES) {
    const { failedTitle, failedBody, retry, backHome } = getDictionary(locale).errors;
    assert.deepEqual(GLOBAL_ERROR_WORDS[locale], { failedTitle, failedBody, retry, backHome }, locale);
  }
});
