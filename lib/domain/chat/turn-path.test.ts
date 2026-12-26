import { test, describe, mock, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import { ChainExhaustedError, LinkFailure, type Link } from "@bitbaum/ai-kit";
import { LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * The reliability of one chat turn, with every link stubbed (DHE-19).
 *
 * The journal of the QA walk on 0806475: Groq cooling, `nemotron-lightning`
 * answering «200 with empty content (finish_reason: length)» after 15-20 s,
 * `nemotron-3-super` answering 404, a turn that reached the one working link
 * only after four of them. Each test below is one of those lines.
 */

const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
const G120 = link("groq", "openai/gpt-oss-120b");
const G20 = link("groq", "openai/gpt-oss-20b");
const QW = link("groq", "qwen/qwen3.8-27b");
const SUPER = link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free");
const LIGHT = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const GEMMA = link("openrouter", "google/gemma-4-26b-a4b-it:free");
const ROUTER = link("openrouter", "openrouter/free");
const OK = JSON.stringify({ mode: "answer", text: "Grüezi mitenand isch d Begrüessig für e Gruppe." });

type Script = "ok" | "busy" | "empty" | "404" | "hang" | "spent" | "pool";
let script: Record<string, Script> = {};
const asked: { model: string; timeoutMs: number | undefined; maxTokens: number | undefined }[] = [];

describe("a turn over a chain that is mostly broken", () => {
  let respond: typeof import("./respond.ts");
  let health: typeof import("../model/link-health.ts");
  let cooldown: typeof import("../model/cooldown.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [G120, G20, QW, SUPER, LIGHT, GEMMA, ROUTER],
        complete: async (call: { chain: Link[]; timeoutMs?: number; maxTokens?: number; onLinkFailure?: (l: Link, e: Error) => void }) => {
          const l = call.chain[0];
          asked.push({ model: l.model, timeoutMs: call.timeoutMs, maxTokens: call.maxTokens });
          const how = script[l.model] ?? "ok";
          const fail = (message: string, init?: ConstructorParameters<typeof LinkFailure>[2]) => {
            const f = new LinkFailure(l, message, init);
            call.onLinkFailure?.(l, f);
            throw new ChainExhaustedError([{ link: l, message }]);
          };
          if (how === "busy") fail("429 rate limit: try again in 12s", { status: 429, kind: "capacity", retryAfter: 12 });
          if (how === "spent") fail("429 daily limit: try again in 3h", { status: 429, kind: "capacity", retryAfter: 10_800 });
          if (how === "pool") fail("429 daily — Rate limit exceeded: free-models-per-day. Add 10 credits to unlock 1000 free model requests per day", { status: 429, kind: "daily" });
          if (how === "empty") fail("200 with empty content — model produced no output (finish_reason: length)");
          if (how === "404") fail("404 — This model is unavailable for free", { status: 404 });
          if (how === "hang") fail(`no response within ${call.timeoutMs}ms — abandoned, trying the next link`);
          return { text: OK, id: `${l.provider.id}/${l.model}`, link: l, toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
    health = await import("../model/link-health.ts");
    cooldown = await import("../model/cooldown.ts");
  });

  beforeEach(() => {
    script = {};
    asked.length = 0;
    health.resetLinkHealth();
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (prefer?: string) => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say("How do I greet a group in Zurich?"), locale: "de", prefer });
  };

  test("the 404 «unavailable for free» link is never asked", async () => {
    script = { [G120.model]: "hang", [G20.model]: "hang", [QW.model]: "hang", [LIGHT.model]: "hang", [GEMMA.model]: "hang", [ROUTER.model]: "hang" };
    const r = await turn().catch((e) => e);
    assert.ok(r instanceof Error);
    assert.ok(!asked.some((a) => a.model === SUPER.model), "the paid-only slug must not be called");
  });

  test("an empty link is paid for once, then sits out the following turns", async () => {
    script = { [G120.model]: "empty", [G20.model]: "empty", [QW.model]: "empty", [LIGHT.model]: "empty" };
    const first = await turn();
    assert.equal(first.status, "answered");
    const triedFirst = asked.map((a) => a.model);
    assert.ok(triedFirst.includes(LIGHT.model));
    asked.length = 0;
    const second = await turn();
    assert.equal(second.status, "answered");
    assert.deepEqual(asked.map((a) => a.model), [GEMMA.model], "the next turn goes straight to the link that served");
  });

  test("a link is given ~10 s, one that thinks first 20, never 25; only the last standing gets the long wait", async () => {
    // The 20b and Qwen models are measured below the course's floor, so they stand behind the others (`chain.ts`).
    script = { [G120.model]: "hang", [LIGHT.model]: "hang" };
    await turn();
    const [a, b, c] = asked;
    assert.deepEqual([a.model, b.model], [G120.model, LIGHT.model], JSON.stringify(asked));
    assert.ok((a.timeoutMs ?? Infinity) <= 10_000 && (b.timeoutMs ?? Infinity) <= 20_000, JSON.stringify(asked));
    assert.ok((b.maxTokens ?? 0) >= 4000, "a free model that thinks first has room to answer after it");
    assert.equal(c?.model, GEMMA.model, "a model that cleared the floor answers before those below it");
  });

  test("a rate-limited link is skipped for the window it named and the turn still answers", async () => {
    script = { [G120.model]: "busy" };
    const first = await turn();
    assert.equal(first.status, "answered");
    asked.length = 0;
    await turn();
    assert.ok(!asked.some((a) => a.model === G120.model), "G120 is cooling and is not asked again");
    assert.ok(cooldown.linkCooldown.cooling().some((c) => c.link.endsWith("gpt-oss-120b")));
  });

  test("the reader's picked model is still asked first", async () => {
    const r = await turn(GEMMA.model);
    assert.equal(r.status, "answered");
    assert.equal(asked[0].model, GEMMA.model);
  });

  test("in a role play the quick models are asked before the slow ones that think first", async () => {
    const { soloThread } = await import("./thread.ts");
    script = { [G120.model]: "empty", [G20.model]: "empty", [QW.model]: "empty" };
    await respond.respondInThread({ thread: soloThread(), messages: say("Let's do a role-play: you are the baker, I am the customer."), locale: "en", converse: true });
    const at = (l: Link) => asked.findIndex((a) => a.model === l.model);
    assert.ok(at(G20) >= 0 && at(QW) >= 0 && at(G20) < at(LIGHT) && at(QW) < at(LIGHT), asked.map((a) => a.model).join(", "));
  });

  // Before the next test, which leaves every link cooling for hours.
  test("a spent day at OpenRouter costs one request, not one per model and message", async () => {
    script = Object.fromEntries([[G120, "spent"], [G20, "spent"], [QW, "spent"], [LIGHT, "pool"], [GEMMA, "pool"], [ROUTER, "pool"]].map(([l, s]) => [(l as Link).model, s as Script]));
    const free = () => asked.filter((a) => [LIGHT, GEMMA, ROUTER].some((l) => l.model === a.model)).length;
    const resetPool = () => health.resetLinkHealth();
    resetPool();
    try {
      for (let i = 0; i < 4; i++) assert.equal((await turn()).status, "crowded");
      assert.equal(free(), 1, "the first refusal is the only one, over four messages");
    } finally {
      resetPool();
    }
  });

  test("every link busy for longer than a reader waits: the turn says the free models are taken", async () => {
    script = Object.fromEntries([G120, G20, QW, LIGHT, GEMMA, ROUTER].map((l) => [l.model, "spent" as Script]));
    const result = await turn();
    assert.equal(result.status, "crowded");
    // The vendors named their waits, so the reader is told when, not "later".
    assert.ok(result.status === "crowded" && typeof result.retryAt === "number" && result.retryAt > Date.now(), "when the first model is back");
  });

  test("a turn where nothing answers ends in one thrown failure, within the budget of calls", async () => {
    script = Object.fromEntries([G120, G20, QW, LIGHT, GEMMA, ROUTER].map((l) => [l.model, "empty" as Script]));
    await assert.rejects(turn(), /link\(s\) failed/);
    assert.ok(asked.length <= 6, "each link at most once in a pass");
  });
});
