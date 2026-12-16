import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { GET } from "../../app/api/health/route.ts";

const saved = process.env.HEALTH_TOKEN;
afterEach(() => {
  if (saved === undefined) delete process.env.HEALTH_TOKEN;
  else process.env.HEALTH_TOKEN = saved;
});

const call = (auth?: string) => GET(new Request("http://x/api/health", { headers: auth ? { authorization: auth } : {} }));

test("a stranger gets ok, the commit and the schema's one word: what smoke, deploy and the uptime sweep read", async () => {
  process.env.HEALTH_TOKEN = "t0ken";
  const res = await call();
  assert.equal(res.status, 200);
  const body = (await res.json()) as Record<string, unknown>;
  assert.deepEqual(Object.keys(body).sort(), ["commit", "ok", "schema"]);
  assert.deepEqual(Object.keys(body.schema as object), ["state"], "never the schema's problems");
});

test("the detail needs the token, and nobody gets it while the token is unset", async () => {
  process.env.HEALTH_TOKEN = "t0ken";
  const wrong = (await (await call("Bearer nope")).json()) as Record<string, unknown>;
  assert.equal(wrong.mail, undefined);
  const right = (await (await call("Bearer t0ken")).json()) as Record<string, unknown>;
  assert.ok(right.memory && right.owner && right.ai, "the operator still sees everything");

  delete process.env.HEALTH_TOKEN;
  const unset = (await (await call("Bearer ")).json()) as Record<string, unknown>;
  assert.equal(unset.memory, undefined);
});
