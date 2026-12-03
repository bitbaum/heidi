import { test } from "node:test";
import assert from "node:assert/strict";
import { MOVE_ON_BASE_MS, MOVE_ON_MAX_MS, decodeMoveOn, moveOnMs } from "./move-on.ts";

test("the beat grows with what there is to read, from the old 1.3 s to at most 6 s", () => {
  assert.equal(moveOnMs(0), MOVE_ON_BASE_MS);
  assert.equal(moveOnMs(10), 1750);
  assert.equal(moveOnMs(60), 4000);
  assert.equal(moveOnMs(400), MOVE_ON_MAX_MS);
  assert.ok(moveOnMs(30) < moveOnMs(31));
});

test("nonsense in, the shortest beat out", () => {
  assert.equal(moveOnMs(-5), MOVE_ON_BASE_MS);
  assert.equal(moveOnMs(Number.NaN), MOVE_ON_BASE_MS);
});

test("only on and off are read back", () => {
  assert.equal(decodeMoveOn(JSON.stringify("off")), "off");
  assert.equal(decodeMoveOn(JSON.stringify("on")), "on");
  assert.equal(decodeMoveOn(JSON.stringify(true)), null);
  assert.equal(decodeMoveOn("off"), null);
});
