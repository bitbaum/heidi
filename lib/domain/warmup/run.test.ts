import { test } from "node:test";
import assert from "node:assert/strict";
import { LENGTH } from "./run.ts";

test("every language's warm-up promise names the warm-up's real length", async () => {
  // «8 Sätze · 2 Minuten» stood in seven dictionaries as typed text: change
  // LENGTH and every promise would be silently wrong. The digit is checked.
  const { LOCALES } = await import("../../i18n/locales.ts");
  const { getDictionary } = await import("../../i18n/index.ts");
  for (const locale of LOCALES) {
    const facts = getDictionary(locale).warmup.facts;
    assert.ok(facts.includes(String(LENGTH)), `${locale}: «${facts}» does not say ${LENGTH}`);
  }
});
