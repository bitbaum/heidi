import { test } from "node:test";
import assert from "node:assert/strict";
import { buildable, dealt, rebuilt, tilesOf } from "./build-own.ts";

const LINE = "Chasch du morn am sächsi cho?";

test("a clean line of a few words can be built; a flagged, tiny or huge one cannot", () => {
  assert.equal(buildable(LINE, true), true);
  assert.equal(buildable(LINE, false), false, "never a line the dialect check refused");
  assert.equal(buildable("Merci vilmal!", true), false);
  assert.equal(buildable(Array(13).fill("wort").join(" "), true), false);
  assert.equal(buildable(undefined, true), false);
});

test("the deal holds every tile once and is never already the answer", () => {
  for (const draw of [0, 0.2, 0.5, 0.999]) {
    const order = dealt(6, () => draw);
    assert.deepEqual([...order].sort(), [0, 1, 2, 3, 4, 5]);
    assert.notDeepEqual(order, [0, 1, 2, 3, 4, 5]);
  }
});

test("rebuilt in order is right; out of order, short, or with a wrong word is not", () => {
  const tiles = tilesOf(LINE);
  assert.equal(rebuilt(tiles, LINE), true);
  assert.equal(rebuilt([...tiles].reverse(), LINE), false);
  assert.equal(rebuilt(tiles.slice(0, -1), LINE), false);
  // The same word twice may sit in either place.
  assert.equal(rebuilt(["Das", "isch", "das,", "wo", "ich", "meine."], "Das isch das, wo ich meine."), true);
});
