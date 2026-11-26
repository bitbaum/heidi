import { test } from "node:test";
import assert from "node:assert/strict";

/**
 * The model sheet names what answers without a key. The list is the chain
 * the deployment runs, so it follows the keys that are set, and it carries
 * model ids and nothing else.
 */
test("the free models are the deployment's own chain, ids only", async () => {
  const saved = { GROQ_API_KEY: process.env.GROQ_API_KEY, OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY, HEIDI_PASS_MODELS: process.env.HEIDI_PASS_MODELS };
  try {
    process.env.GROQ_API_KEY = "gsk_secret_value";
    process.env.OPENROUTER_API_KEY = "sk-or-secret_value";
    process.env.HEIDI_PASS_MODELS = "vendor/strong-one";
    const { GET } = await import("./route.ts");
    const response = GET();
    const body = (await response.json()) as { models: string[] };
    assert.ok(Array.isArray(body.models) && body.models.length > 0, "no free model is named with the vendors' keys set");
    assert.equal(new Set(body.models).size, body.models.length, "a model is named twice");
    const dump = JSON.stringify(body);
    assert.equal(dump.includes("secret_value"), false, "a key reached the answer");
    assert.equal(dump.includes("vendor/strong-one"), false, "the pass model is listed as free");
    assert.deepEqual(Object.keys(body), ["models"]);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
});
