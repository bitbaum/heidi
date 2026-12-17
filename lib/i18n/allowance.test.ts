import { test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "./index.ts";
import { LOCALES } from "./locales.ts";
import { allowanceWords, withGuestLimit } from "./allowance.ts";

test("every language says both numbers, and none leaves a placeholder", () => {
  for (const locale of LOCALES) {
    const words = allowanceWords(getDictionary(locale).auth, locale, { daily: 100, guest: 2 });
    for (const [what, line] of Object.entries(words)) {
      assert.match(line, /100/, `${locale} ${what}: the daily number`);
      assert.doesNotMatch(line, /\{\w+\}/, `${locale} ${what}: a placeholder left`);
    }
    assert.match(words.limit, /2|once|einmal|eimal|une fois|una volta|ina giada/, `${locale}: the guest's number`);
  }
});

test("Russian picks the plural of the guest's count", () => {
  const t = getDictionary("ru").auth;
  assert.match(allowanceWords(t, "ru", { daily: 100, guest: 2 }).limit, /2 раза/);
  assert.match(allowanceWords(t, "ru", { daily: 100, guest: 5 }).limit, /5 раз,/);
});

test("without an allowance the sentence stands alone", () => {
  const t = getDictionary("en").auth;
  assert.equal(withGuestLimit("Practising needs no account.", t, "en", null), "Practising needs no account.");
  assert.match(withGuestLimit("Practising needs no account.", t, "en", { daily: 100, guest: 2 }), /^Practising needs no account\. Without an account, the chat answers 2 times/);
});
