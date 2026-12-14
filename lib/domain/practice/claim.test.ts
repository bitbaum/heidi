import { test } from "node:test";
import assert from "node:assert/strict";
import { bare, differing } from "./claim.ts";

test("a turned word is the one to tap", () => {
  assert.deepEqual(differing("Sie müssen dort umsteigen.", "Sie müssen hier umsteigen."), ["dort"]);
  assert.deepEqual(differing("Vielen Dank, einen schönen Morgen.", "Vielen Dank, einen schönen Abend."), ["morgen"]);
});

test("a dropped word leaves nothing to tap, and is found the other way round", () => {
  assert.deepEqual(differing("Am Sonntag wird gewaschen.", "Am Sonntag wird nicht gewaschen."), []);
  assert.deepEqual(differing("Am Sonntag wird nicht gewaschen.", "Am Sonntag wird gewaschen."), ["nicht"]);
});

test("punctuation and case do not count", () => {
  assert.equal(bare("«Dort,»"), "dort");
  assert.deepEqual(differing("Dort!", "dort."), []);
});
