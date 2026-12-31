import { test } from "node:test";
import assert from "node:assert/strict";
import type { AskResult, Link } from "@bitbaum/ai-kit";
import { patientAsk } from "./patient.ts";
import type { AskModelOptions } from "./ask.ts";

const link = (model: string, paid = false) => ({ provider: { id: "v", baseUrl: "https://x.invalid", keyEnv: "K", models: [model], ...(paid ? { paid } : {}) }, model }) as unknown as Link;
const best = link("openai/gpt-oss-120b");
const slow = link("vendor/thinker:free");
const small = link("openai/gpt-oss-20b");

/** A strong model at its limit until `free`; everybody else answers. */
function world(free: number) {
  let clock = 0;
  let known = 0;
  const log: string[] = [];
  const doors = {
    now: () => clock,
    wait: async (ms: number) => {
      clock += ms;
      log.push(`wait ${ms}`);
    },
    benchedUntil: () => known,
    ask: async ({ chain = [] }: AskModelOptions) => {
      log.push(chain.map((l) => l.model.split("/")[1]).join("+"));
      if (chain[0] === best && clock < free) {
        known = free;
        throw new Error("limit");
      }
      return { text: "", link: chain[0] } as unknown as AskResult;
    },
  };
  return { log, doors };
}
const call = (chain: Link[]) => ({ chain }) as unknown as AskModelOptions;

test("the strong model is waited for when its limit names a short wait", async () => {
  const { log, doors } = world(20_000);
  const out = await patientAsk(40_000, doors)(call([best, slow, small]));
  assert.equal(out.link, best);
  assert.deepEqual(log, ["gpt-oss-120b", "wait 20000", "gpt-oss-120b"]);
});

test("a long wait is not waited for: the others are asked in their order", async () => {
  const { log, doors } = world(3_600_000);
  assert.equal((await patientAsk(40_000, doors)(call([best, slow, small]))).link, slow);
  assert.deepEqual(log, ["gpt-oss-120b", "thinker:free+gpt-oss-20b"]);
});

test("a failure that names no wait is not repeated, and patience is spent once per piece of work", async () => {
  const { log, doors } = world(3_600_000);
  await patientAsk(40_000, { ...doors, benchedUntil: () => 0 })(call([best, small]));
  assert.deepEqual(log, ["gpt-oss-120b", "gpt-oss-20b"]);
  const second = world(30_000);
  const ask = patientAsk(40_000, second.doors);
  await ask(call([best, slow]));
  second.doors.benchedUntil = () => second.doors.now() + 30_000;
  const before = second.log.length;
  assert.equal((await ask(call([best, slow]))).link, slow, "ten seconds were left, and it asked for thirty");
  assert.deepEqual(second.log.slice(before), ["thinker:free"]);
});

test("a chain with a paid model is asked as it is", async () => {
  const { log, doors } = world(20_000);
  await patientAsk(40_000, doors)(call([link("vendor/bought", true), slow, small]));
  assert.deepEqual(log, ["bought+thinker:free+gpt-oss-20b"]);
});
