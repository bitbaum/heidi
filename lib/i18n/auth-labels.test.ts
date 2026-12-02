import { test } from "node:test";
import assert from "node:assert/strict";
import { signinButtonLabel } from "@bitbaum/accountkit/auth";
import { authLabels } from "./auth-labels.ts";
import { LOCALES } from "./locales.ts";

/**
 * «Continue with Google or GitHub» opens the shared sign-in's chooser, a
 * second step. The label now says so, in every language, and still names the
 * providers the service publishes.
 */
test("the shared sign-in button says a choice follows, and names the providers", () => {
  for (const locale of LOCALES) {
    const label = signinButtonLabel(authLabels(locale), ["Google", "GitHub"]);
    assert.match(label, /Google/, locale);
    assert.match(label, /GitHub/, locale);
  }
  assert.equal(signinButtonLabel(authLabels("en"), ["Google", "GitHub"]), "Continue, then choose Google or GitHub");
});
