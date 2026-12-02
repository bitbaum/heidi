import { test } from "node:test";
import assert from "node:assert/strict";
import { GET, POST } from "./route.ts";

const get = () => new Request("http://x/api/speak");
const post = () =>
  POST(new Request("http://x/api/speak", { method: "POST", body: JSON.stringify({ text: "Grüezi" }), headers: { "content-type": "application/json" } }));

test("kill switch unset: the voice is not offered, POST answers 503 with the browser fallback, Gemini is not fetched", async () => {
  const saved = { ...process.env };
  process.env.GEMINI_API_KEY = "k";
  delete process.env.AI_PAID_DISABLED;
  delete process.env.HEIDI_AI_PAID_OK;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => assert.fail("fetched")) as typeof fetch;
  try {
    assert.deepEqual(await (await GET(get())).json(), { available: false });
    const res = await post();
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), { error: "no server voice here", fallback: "browser" });
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});

test("paid calls allowed, but no pass: the voice is not offered, POST answers 403 with the browser fallback, Gemini is not fetched", async () => {
  const saved = { ...process.env };
  process.env.GEMINI_API_KEY = "k";
  process.env.AI_PAID_DISABLED = "0";
  process.env.HEIDI_AI_PAID_OK = "1";
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => assert.fail("fetched")) as typeof fetch;
  try {
    assert.deepEqual(await (await GET(get())).json(), { available: false });
    const res = await post();
    assert.equal(res.status, 403);
    assert.deepEqual(await res.json(), { error: "the server voice is part of a pass", fallback: "browser" });
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});
