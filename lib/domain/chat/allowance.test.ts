import { test } from "node:test";
import assert from "node:assert/strict";
import { chatAllowance } from "./allowance.ts";

test("the defaults: a hundred answers a day with an account, two without", () => {
  assert.deepEqual(chatAllowance({}), { daily: 100, guest: 2 });
});

test("the numbers follow the settings", () => {
  assert.deepEqual(chatAllowance({ HEIDI_CAP_FREE_DAILY: "40", HEIDI_GUEST_TURNS: "3" }), { daily: 40, guest: 3 });
});

test("nothing to say when a count is off or the guest gets as much as an account", () => {
  assert.equal(chatAllowance({ HEIDI_CAP_FREE_DAILY: "0" }), null);
  assert.equal(chatAllowance({ HEIDI_GUEST_TURNS: "0" }), null);
  assert.equal(chatAllowance({ HEIDI_CAP_FREE_DAILY: "5", HEIDI_GUEST_TURNS: "5" }), null);
});
