import { test } from "node:test";
import assert from "node:assert/strict";
import { byHardness, hardness } from "./hardness.ts";
import { PACK_ITEMS } from "./published.ts";

test("every published question has a hardness between 0 and 1", () => {
  for (const item of PACK_ITEMS) {
    const h = hardness(item);
    assert.ok(h >= 0 && h <= 1, `${item.id}: ${h}`);
  }
});

test("hardest first keeps every question", () => {
  const sorted = byHardness(PACK_ITEMS);
  assert.equal(sorted.length, PACK_ITEMS.length);
  assert.ok(hardness(sorted[0]!) >= hardness(sorted.at(-1)!));
});
