import { test } from "node:test";
import assert from "node:assert/strict";
import { countPasswordRegistrationAttempt } from "./funnel.ts";

test("password registration submissions are counted separately from completed accounts", async () => {
  const calls: { sql: string; params: readonly unknown[] }[] = [];
  await countPasswordRegistrationAttempt("fr-ch", {
    now: new Date("2026-12-30T12:00:00Z"),
    run: async (sql, params) => { calls.push({ sql, params }); return []; },
  });
  assert.equal(calls.length, 1);
  assert.match(calls[0]!.sql, /insert into funnel_counts/);
  assert.deepEqual(calls[0]!.params, ["2026-12-30", "auth_password_registration_attempt", "fr-ch", "guest"]);
});

test("registration attempt telemetry cannot fail registration", async () => {
  const log = console.error;
  console.error = () => {};
  try {
    await assert.doesNotReject(countPasswordRegistrationAttempt("fr-ch", { run: async () => { throw new Error("database down"); } }));
  } finally { console.error = log; }
});
