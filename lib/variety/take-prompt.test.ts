import { test } from "node:test";
import assert from "node:assert/strict";
import { SHIPPED_PACKS } from "./active.ts";
import { takePrompt } from "./prompt.ts";

/**
 * The take prompt told the model «This variety has no standard spelling» for
 * every course, French and Italian included (evaluation, 2026-12-17). It is a
 * fact about Zurich German, and only a pack can say whether it holds.
 */
test("the take prompt says a variety has no standard spelling only where its pack says so", () => {
  for (const pack of SHIPPED_PACKS) {
    const prompt = takePrompt(pack, { said: "x" });
    assert.equal(prompt.includes("no standard spelling"), !pack.orthography.standardised, pack.tag);
    assert.match(prompt, /NEVER comment on their spelling/, `${pack.tag}: spelling is never what a spoken take is judged on`);
  }
});
