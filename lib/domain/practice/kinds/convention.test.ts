import { test } from "node:test";
import assert from "node:assert/strict";
import { SHIPPED_PACKS } from "../../../variety/active.ts";
import { conventionQuestions } from "./convention.ts";

test("a regional word is asked against the word used elsewhere and nothing else, with neither printed above", () => {
  let asked = 0;
  for (const pack of SHIPPED_PACKS) {
    for (const item of conventionQuestions(pack).filter((i) => i.id.startsWith("convention:word:"))) {
      asked++;
      assert.equal(item.options.length, 2, `${item.id}: ${item.options.join(" / ")}`);
      assert.equal(item.german, undefined, `${item.id}: the prompt prints one of the two`);
      assert.deepEqual(new Set(item.options), new Set([item.slots?.right, item.slots?.other]), item.id);
      assert.equal(item.options[item.answer], item.slots?.right, item.id);
    }
  }
  assert.ok(asked > 0, "some pack has regional words");
});
