import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import type { Link } from "@bitbaum/ai-kit";
import { patientAsk } from "./patient.ts";
import { turnMemory } from "./turn-memory.ts";

/**
 * Through the real door and the real memory of limits, with only the vendor played: a first version
 * was tested against a made-up memory, passed, and waited for nothing on the live site.
 */
const ENV = { GROQ_API_KEY: "test-not-a-key", AI_USAGE_DIR: "off" };
const link = (model: string, paid = false) => ({ provider: { id: "groq", baseUrl: "https://groq.invalid/v1", keyEnv: "GROQ_API_KEY", models: [model], ...(paid ? { paid } : {}) }, model }) as unknown as Link;
const best = link("openai/gpt-oss-120b");
const slow = link("vendor/thinker");
const small = link("openai/gpt-oss-20b");

const answer = () => new Response(JSON.stringify({ choices: [{ message: { content: "bon" } }] }), { status: 200 });
const limit = (wait: string) => new Response(`Rate limit reached for model on tokens per minute (TPM): Limit 8000, Used 7900, Requested 4400. Please try again in ${wait}`, { status: 429 });

/** The strong model answers with `strongSays` in turn, everybody else at once. Waiting moves the clock and is written down. */
function world(...strongSays: (() => Response)[]) {
  const log: string[] = [];
  let ahead = 0;
  const clock = {
    now: () => Date.now() + ahead,
    wait: async (ms: number) => {
      ahead += ms;
      log.push(`wait ${Math.round(ms / 1000)}`);
    },
  };
  const fetchImpl = (async (_url: unknown, init?: { body?: unknown }) => {
    const model = (JSON.parse(String(init?.body)) as { model: string }).model;
    log.push(model.split("/")[1]!);
    return model === best.model ? (strongSays.shift() ?? answer)() : answer();
  }) as typeof fetch;
  const call = (...chain: Link[]) => ({ feature: "scene", priority: "waiting" as const, chain, env: ENV, messages: [{ role: "user" as const, content: "salut" }], fetchImpl });
  return { log, clock, call };
}

beforeEach(() => turnMemory.reset());

test("the strong model is waited for when its limit names a short wait, and again if somebody was quicker", async () => {
  // The memory counts in real time, so the second limit is named from the start as well: six seconds after the first.
  const { log, clock, call } = world(() => limit("20s"), () => limit("26s"));
  const out = await patientAsk(40_000, clock)(call(best, slow, small));
  assert.equal(out.link.model, best.model);
  assert.deepEqual(log.filter((l) => !l.startsWith("wait")), ["gpt-oss-120b", "gpt-oss-120b", "gpt-oss-120b"]);
  assert.equal(log[1], "wait 20");
});

test("a limit another call ran into is waited for before asking", async () => {
  const { log, clock, call } = world(() => limit("20s"));
  await patientAsk(0, clock)(call(best, small));
  assert.deepEqual(log, ["gpt-oss-120b", "gpt-oss-20b"]);
  await patientAsk(40_000, clock)(call(best, small));
  assert.deepEqual(log.slice(2), ["wait 20", "gpt-oss-120b"]);
});

test("a long wait is not waited for: the others are asked in their order", async () => {
  const { log, clock, call } = world(() => limit("56m26.88s"));
  assert.equal((await patientAsk(40_000, clock)(call(best, slow, small))).link.model, slow.model);
  assert.deepEqual(log, ["gpt-oss-120b", "thinker"]);
});

test("a failure that names no wait is not repeated, and a chain with a paid model is asked as it is", async () => {
  const broken = world(() => new Response("bad", { status: 400 }));
  await patientAsk(40_000, broken.clock)(broken.call(best, small));
  assert.deepEqual(broken.log, ["gpt-oss-120b", "gpt-oss-20b"]);
  turnMemory.reset();
  const paid = world();
  await patientAsk(40_000, paid.clock)({ ...paid.call(link("vendor/bought", true), slow), allowPaid: true } as never).catch(() => null);
  assert.ok(!paid.log.some((l) => l.startsWith("wait")));
});
