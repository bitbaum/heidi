import { test, describe, before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { POST } from "./route.ts";
import { resetLinkHealth } from "../../../lib/domain/model/link-health.ts";

/**
 * Consecutive follow-ups through the REAL route handler, with only the vendor
 * (`fetch`) stubbed. DHE-18: four of six follow-ups of a QA walk got no reply.
 *
 * What the stub does per request is chosen by `behave`, keyed on the model, so
 * a test can make one link answer 429 / empty / 500 while another answers.
 */

type Seen = { model: string; max_tokens?: number; system: string };
let seen: Seen[] = [];
let behave: (model: string, n: number) => Response = () => ok("{}");
const realFetch = globalThis.fetch;
const realKeys = { GROQ: process.env.GROQ_API_KEY, OR: process.env.OPENROUTER_API_KEY };

const envelope = (text: string) =>
  JSON.stringify({ mode: "understand", text, dialect: "", glosses: [], translation: "", suggestions: [], next: [] });
const ok = (text: string) =>
  new Response(JSON.stringify({ choices: [{ message: { content: envelope(text) }, finish_reason: "stop" }], usage: {} }), { status: 200 });
const empty = () => new Response(JSON.stringify({ choices: [{ message: { content: "" }, finish_reason: "stop" }] }), { status: 200 });
const limited = (body: string, headers: Record<string, string> = {}) => new Response(body, { status: 429, headers });

before(() => {
  process.env.GROQ_API_KEY = "test-groq";
  delete process.env.OPENROUTER_API_KEY;
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "{}"));
    const system = String(body.messages?.[0]?.content ?? "");
    seen.push({ model: body.model, max_tokens: body.max_tokens, system });
    return behave(body.model, seen.length);
  }) as typeof fetch;
});
// What a link did on an earlier test (answered empty, errored) must not decide this one.
beforeEach(() => resetLinkHealth());
after(() => {
  globalThis.fetch = realFetch;
  if (realKeys.GROQ === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = realKeys.GROQ;
  if (realKeys.OR !== undefined) process.env.OPENROUTER_API_KEY = realKeys.OR;
});

type Msg = { authorId: string; body: string };
async function turn(input: string, history: Msg[], extra: Record<string, unknown> = {}) {
  const res = await POST(
    new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify({ input, history, locale: "en", ...extra }),
    }),
  );
  return res;
}

describe("consecutive follow-ups all get a reply", () => {
  test("EN, DE, EN, short, short, EN: six of six answered, explanation language follows the request", async () => {
    seen = [];
    behave = (_m, n) => ok(`reply ${n}`);
    const asks = ["How do I say good morning?", "Und wie sage ich das höflicher?", "What does that mean in English?", "ok", "danke", "And how do I say thank you?"];
    const history: Msg[] = [];
    let answered = 0;
    for (const ask of asks) {
      const res = await turn(ask, history);
      assert.equal(res.status, 200, `"${ask}" got ${res.status}`);
      const answer = (await res.json()) as { text?: string };
      if (answer.text) answered += 1;
      history.push({ authorId: "learner", body: ask }, { authorId: "heidi", body: answer.text ?? "" });
    }
    assert.equal(answered, asks.length, `${asks.length - answered} of ${asks.length} follow-ups dropped`);
    const explanation = seen.filter((call) => call.system.includes("TASK: explain"));
    assert.ok(explanation.length > 0, "the meaning question is recognised as an explanation");
    for (const call of explanation) assert.match(call.system, /Write the main answer in English/);
    for (const call of seen.filter((call) => !call.system.includes("TASK: explain"))) {
      assert.match(call.system, /ALWAYS answer in Zurich German/);
    }
  });
});

describe("a failing link does not poison the turn", () => {
  test("an empty first link: a later link answers", async () => {
    seen = [];
    behave = (model) => (model === "openai/gpt-oss-120b" ? empty() : ok("from the next link"));
    const res = await turn("Wie sage ich das höflicher?", []);
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as { text: string }).text, "from the next link");
  });

  test("a 500 on the first link: a later link answers", async () => {
    seen = [];
    behave = (model) => (model === "openai/gpt-oss-120b" ? new Response("boom", { status: 500 }) : ok("fine"));
    const res = await turn("ok", []);
    assert.equal(res.status, 200);
  });

  test("every link busy with a stated wait, then free: the turn waits once and answers", async () => {
    seen = [];
    let calls = 0;
    behave = () => (++calls <= 3 ? limited("Rate limit reached. Please try again in 1s. Limit 7000, Used 7000", { "retry-after": "1" }) : ok("after the wait"));
    const res = await turn("And again?", []);
    assert.equal(res.status, 200);
    assert.equal(((await res.json()) as { text: string }).text, "after the wait");
  });

  test("busy on Groq and an error elsewhere (the mixed case of the journal): still one pass more", async () => {
    seen = [];
    let calls = 0;
    behave = (model) => {
      calls += 1;
      if (calls > 3) return ok("second pass");
      return model === "qwen/qwen3.8-27b" ? new Response("down", { status: 500 }) : limited("try again in 1s");
    };
    const res = await turn("Und jetzt?", []);
    assert.equal(res.status, 200);
  });

  test("nothing ever answers: a clear 502 with the failed sentence, never a 200 with nothing", async () => {
    seen = [];
    behave = () => new Response("down", { status: 500 });
    const res = await turn("anyone there?", []);
    assert.equal(res.status, 502);
    assert.match(((await res.json()) as { error: string }).error, /could not answer/);
  });

  test("streaming: the same failure ends in an error event, not a silent close", async () => {
    seen = [];
    behave = () => new Response("down", { status: 500 });
    const res = await turn("anyone there?", [], { stream: true });
    const text = await res.text();
    assert.match(text, /"type":"error"/);
  });
});

describe("output tokens are capped per link", () => {
  test("a translation asks the 1,000-token link for no more than 1,000", async () => {
    seen = [];
    behave = (model) => (model === "qwen/qwen3.8-27b" ? ok("short") : limited("try again in 1s"));
    // Pick qwen first so its request is the one inspected.
    const res = await turn("Chunnsch du morn au verbii?", [], { intent: "translate", prefer: "qwen/qwen3.8-27b" });
    assert.equal(res.status, 200);
    const qwen = seen.filter((s) => s.model === "qwen/qwen3.8-27b");
    assert.ok(qwen.length > 0);
    for (const s of qwen) assert.ok((s.max_tokens ?? 0) <= 1000, `asked qwen for ${s.max_tokens}`);
    const others = seen.filter((s) => s.model !== "qwen/qwen3.8-27b");
    for (const s of others) assert.ok((s.max_tokens ?? 0) > 1000, "other links keep the full budget");
  });
});
