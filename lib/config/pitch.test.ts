import { test } from "node:test";
import assert from "node:assert/strict";
import { PITCH, sharedDeckUrl } from "./pitch.ts";

test("a deck that is not shared yet never leaves the back office", () => {
  assert.equal(sharedDeckUrl([{ key: "deck", url: "https://example.org/deck", shared: false }]), null);
  assert.equal(sharedDeckUrl([{ key: "deck", url: "https://example.org/deck", shared: true }]), "https://example.org/deck");
});

test("every pitch page is an https link, and each kind appears once", () => {
  const keys = PITCH.map((item) => item.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const item of PITCH) assert.match(item.url, /^https:\/\//);
});
