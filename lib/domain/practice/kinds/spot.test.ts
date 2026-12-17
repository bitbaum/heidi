import { test } from "node:test";
import assert from "node:assert/strict";
import { VARIETY } from "../../../variety/active.ts";
import { SITUATIONS } from "../../../situations/active.ts";
import { courseWritten } from "../../situations/scene.ts";
import { tilesOf } from "./build.ts";
import { spotItems } from "./spot.ts";
import { bare } from "../../../text/words.ts";

const items = spotItems(VARIETY, SITUATIONS);

test("«Find the German word»: enough lines, each with exactly one word changed", () => {
  // Fewer since 2026-12-03: a spelling of the Zurich word («bestelle» for
  // «bstelle») is never planted, nor a lone «-en» found by its ending.
  assert.ok(items.length >= 120, `only ${items.length}`);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length, "ids are unique");
  for (const item of items) {
    const real = tilesOf(item.line);
    assert.equal(item.words.length, real.length, item.id);
    const changed = item.words.flatMap((w, i) => (w === real[i] ? [] : [i]));
    assert.deepEqual(changed, [item.answer], item.id);
    assert.equal(item.right, bare(real[item.answer]!), item.id);
    assert.ok(item.words.length >= 3, item.id);
  }
});

test("«Find the German word»: the planted word is written nowhere in the course's Zurich German", () => {
  const written = courseWritten();
  for (const item of items) {
    const planted = item.words[item.answer]!.toLowerCase().match(/\p{L}+/gu) ?? [];
    assert.ok(planted.length > 0 && planted.some((w) => !written.has(w)), `${item.id}: «${item.words[item.answer]}» is written in the course`);
  }
});

test("a spot question is not explained by its line's grammar topic", async () => {
  const { PACK_ITEMS } = await import("../published.ts");
  const spots = PACK_ITEMS.filter((item) => item.kind === "spot");
  assert.ok(spots.length > 0);
  for (const item of spots) assert.equal("topic" in item.source ? item.source.topic : undefined, undefined, item.id);
});
