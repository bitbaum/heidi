import { test } from "node:test";
import assert from "node:assert/strict";
import { handle, perDay } from "./route.ts";

test("refuses without the cron secret, before anything is read", async () => {
  let touched = false;
  const deps = {
    store: async () => {
      touched = true;
      throw new Error("not reached");
    },
    fetchText: async () => null,
    model: () => null,
    budget: () => 0,
  };
  const response = await handle(new Request("http://x/api/cron/reading", { method: "POST" }), deps);
  assert.equal(response.status, 401);
  assert.equal(touched, false);
});

test("the daily batch is 6 stories unless the owner sets another number; 0 turns it off; capped at 12", () => {
  assert.equal(perDay({}), 6);
  assert.equal(perDay({ READING_RETELL_PER_DAY: "0" }), 0);
  assert.equal(perDay({ READING_RETELL_PER_DAY: "x" }), 0);
  assert.equal(perDay({ READING_RETELL_PER_DAY: "3" }), 3);
  assert.equal(perDay({ READING_RETELL_PER_DAY: "500" }), 12);
});
