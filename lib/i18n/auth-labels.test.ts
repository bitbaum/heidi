import { test } from "node:test";
import assert from "node:assert/strict";
import { signinButtonLabel } from "@bitbaum/accountkit/auth";
import { authLabels } from "./auth-labels.ts";
import { LOCALES } from "./locales.ts";

/**
 * One button for each provider, and a tap goes straight to it (accountkit
 * 0.43). Until then a chooser came first and the label said so.
 */
test("a provider's button says it continues with that provider, in every language", () => {
  for (const locale of LOCALES) {
    const label = signinButtonLabel(authLabels(locale), ["Google"]);
    assert.equal(label, authLabels(locale).withOrangecat.replace("OrangeCat", "Google"), locale);
  }
  assert.equal(signinButtonLabel(authLabels("de"), ["Google"]), "Weiter mit Google");
});
