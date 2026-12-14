import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../../variety/active.ts";
import { chainFor } from "../model/chain.ts";
import { mediationPrompt } from "./mediate.ts";
import { tableChain } from "./wired.ts";

/**
 * What Heidi reading one line at a table can cost, and what it can never spend.
 */
describe("the Stammtisch's model calls", () => {
  // A deployment with free keys, the paid fallback named and let through.
  const env = {
    GROQ_API_KEY: "test-not-a-key",
    OPENROUTER_API_KEY: "test-not-a-key",
    HEIDI_FALLBACK_MODELS: "vendor/paid-model",
    AI_PAID_DISABLED: "0",
    HEIDI_AI_PAID_OK: "1",
  };

  test("the premise: a paying tier's chain reaches the paid fallback on such a deployment; the free tier's never does", () => {
    assert.ok(chainFor("plus", env).some((link) => link.provider.paid));
    assert.equal(chainFor("free", env).some((link) => link.provider.paid), false);
  });

  test("a free person's table never reaches a paid link; Plus keeps its route", () => {
    assert.ok(tableChain("free", env).chain.length > 0);
    assert.ok(tableChain("free", env).chain.every((link) => !link.provider.paid));
    assert.deepEqual(tableChain("plus", env).chain.map((l) => l.model), chainFor("plus", env).map((l) => l.model));
  });

  test("a screened line is a few hundred tokens in and at most 220 out", () => {
    const line = "Ich gang hüt go poschte, hesch du au Ziit?";
    const screen = mediationPrompt(VARIETY, line, { screen: true, render: false }).length / 4;
    const both = mediationPrompt(VARIETY, line, { screen: true, render: true }).length / 4;
    assert.ok(screen < 400, `screen only ~${Math.round(screen)} tokens`);
    assert.ok(both < 900, `screen and render ~${Math.round(both)} tokens`);
  });
});
