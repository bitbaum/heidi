import { test } from "node:test";
import assert from "node:assert/strict";
import { openRouterKeyStatus } from "./openrouter-key.ts";

test("no key, no request", async () => {
  let called = false;
  const r = await openRouterKeyStatus({}, (async () => {
    called = true;
    return new Response("{}");
  }) as typeof fetch);
  assert.deepEqual(r, { state: "unset" });
  assert.equal(called, false);
});

test("the account's figures are read, and a key in the label is not shown", async () => {
  const r = await openRouterKeyStatus({ OPENROUTER_API_KEY: "k" }, (async () =>
    Response.json({ data: { label: "sk-or-v1-abc123", is_free_tier: true, usage: 0.5, limit: null, limit_remaining: null } })) as typeof fetch);
  assert.deepEqual(r, { state: "ok", label: "sk-…", freeTier: true, usage: 0.5, limit: null, limitRemaining: null });
});

test("a refusal says only its status", async () => {
  const r = await openRouterKeyStatus({ OPENROUTER_API_KEY: "k" }, (async () => new Response("nope", { status: 401 })) as typeof fetch);
  assert.deepEqual(r, { state: "error", message: "OpenRouter answered 401" });
});
