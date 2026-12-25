import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { conversePrompt, systemPrompt } from "../../variety/prompt.ts";
import { VARIETY } from "../../variety/active.ts";
import { corrections } from "./parse.ts";
import { decodeAnswer } from "./answer.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * «Talk with Heidi» (G, 2026-12-06: "it doesn't really look like there's an
 * option to have fluid conversation in Heidi"). A conversation at the
 * learner's level, kept going with a question, gentle corrections that are
 * filed into the review. Free chain only and a small prompt: deterministic
 * here, a fake `complete`, no live model.
 */

describe("the conversation prompt", () => {
  test("is small: a fraction of the full Talk prompt, on the shared free tier", () => {
    const small = conversePrompt(VARIETY, "beginner");
    const full = systemPrompt(VARIETY, "Zurich German", [], "beginner");
    assert.ok(small.length < 2400, `${small.length} characters`);
    assert.ok(small.length * 3 < full.length, `${small.length} against ${full.length}`);
  });
  test("asks for a question back every turn, at the learner's level, and at most two corrections", () => {
    const p = conversePrompt(VARIETY, "middle");
    assert.match(p, /ALWAYS end with ONE short question/);
    assert.match(p, /LEVEL middle/);
    assert.match(p, /"corrections"/);
    assert.match(p, /at most two/);
    assert.doesNotMatch(p, /chat_ui|"suggestions"|"glosses"/);
  });
});

describe("corrections", () => {
  test("a Zurich German fix is kept; one that fails the gate, changes nothing or lacks a part is dropped; at most two", () => {
    const out = corrections(
      [
        { said: "Ich gehe hüt is Kino", better: "Ich gang hüt is Kino", means: "Ich gehe heute ins Kino" },
        { said: "Das isch gut", better: "Das ist guet", means: "Das ist gut" },
        { said: "Merci", better: "Merci", means: "Danke" },
        { said: "x", better: "", means: "y" },
        { said: "Ich han kei Ziit", better: "Ich ha kei Ziit", means: "Ich habe keine Zeit" },
        { said: "Mir gönd", better: "Mir gönd hei", means: "Wir gehen heim" },
      ],
      VARIETY,
    );
    assert.deepEqual(out.map((c) => c.better), ["Ich gang hüt is Kino", "Ich ha kei Ziit"]);
  });
  test("a word the course itself writes there, or one only spelled another way, is not a mistake", () => {
    const fix = (said: string, better: string) => corrections([{ said, better, means: "x" }], VARIETY).map((c) => c.better);
    assert.deepEqual(fix("Ja gern, ich chume mit.", "Ja gern, ich chum mit."), [], "«ich chume» is the course's own table");
    assert.deepEqual(fix("Si isch dihei gsii.", "Si isch dihei gsi."), [], "a long vowel written long");
    assert.deepEqual(fix("Ich ha i d Stadt gange.", "Ich bi i d Stadt gange."), ["Ich bi i d Stadt gange."], "the helper verb is a real mistake");
    assert.deepEqual(fix("Ich han en Frau gseh.", "Ich han e Frau gseh."), ["Ich han e Frau gseh."], "so is the article");
  });
  test("the feedback of a role play may name every line that needs it", () => {
    const rows = ["Ich gehe", "Ich han kei Ziit", "Ich gehe hei"].map((said, i) => ({ said, better: ["Ich gang", "Ich ha kei Ziit", "Ich gang hei"][i], means: "x" }));
    assert.equal(corrections(rows, VARIETY).length, 2);
    assert.equal(corrections(rows, VARIETY, 6).length, 3);
  });
  test("a stored answer keeps its corrections, bounded", () => {
    const a = decodeAnswer({ mode: "answer", text: "Hoi!", glosses: [], suggestions: [], model: "m", corrections: [{ said: "a", better: "b", means: "c" }, { said: 1 }] });
    assert.deepEqual(a?.corrections, [{ said: "a", better: "b", means: "c" }]);
  });
});

describe("a Talk turn with converse", () => {
  const calls: { system: string; maxTokens?: number }[] = [];
  let replies: string[] = [];
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("openai/gpt-oss-120b"), link("fast/model-b")],
        complete: async (call: { chain: Link[]; maxTokens?: number; messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content, maxTokens: call.maxTokens });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${call.chain[0]!.model}`, link: call.chain[0], toolCalls: [], raw: {} };
        },
        completeStream: async function* () {
          throw new Error("not streamed in this test");
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];

  test("the small prompt is used, the reply keeps the talk going, the fix is carried to the page", async () => {
    calls.length = 0;
    replies = [
      JSON.stringify({
        mode: "answer",
        text: "Mer seit: «Ich gang hüt is Kino.» Schön! Was für en Film luegsch?",
        corrections: [{ said: "Ich gehe hüt is Kino", better: "Ich gang hüt is Kino", means: "Ich gehe heute ins Kino" }],
      }),
    ];
    const { soloThread } = await import("./thread.ts");
    const r = await respond.respondInThread({ thread: soloThread(), messages: say("Ich gehe hüt is Kino"), locale: "en", intent: "talk", converse: true, level: "beginner" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.match(calls[0]!.system, /This is conversation practice/);
    assert.doesNotMatch(calls[0]!.system, /DECIDE WHAT THEY WANT/);
    assert.ok((calls[0]!.maxTokens ?? Infinity) <= 600, String(calls[0]!.maxTokens));
    assert.match(r.answer.text, /\?$/);
    assert.deepEqual(r.answer.corrections, [{ said: "Ich gehe hüt is Kino", better: "Ich gang hüt is Kino", means: "Ich gehe heute ins Kino" }]);
  });

  test("without converse, or on Translate, the usual prompts", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "answer", text: "Hoi! Wie gaht's der?" })];
    const { soloThread } = await import("./thread.ts");
    await respond.respondInThread({ thread: soloThread(), messages: say("Hoi"), locale: "en", intent: "talk" });
    assert.doesNotMatch(calls[0]!.system, /This is conversation practice/);
    calls.length = 0;
    replies = [JSON.stringify({ mode: "understand", text: "Hello, how are you?" })];
    await respond.respondInThread({ thread: soloThread(), messages: say("Hoi, wie gaht's?"), locale: "en", intent: "translate", converse: true });
    assert.doesNotMatch(calls[0]!.system, /This is conversation practice/);
  });
});
