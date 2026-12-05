import { test, describe, mock, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import { ChainExhaustedError, LinkFailure, type Link } from "@bitbaum/ai-kit";
import * as realStore from "./store.ts";
import * as realLimits from "../limits.ts";
import { HEIDI_ID } from "../chat/types.ts";

/**
 * The signed-in turn, end to end through the REAL messages route (DHE-19):
 * actor, store and limits stood in for, the model chain stubbed link by link.
 * `routes.test.ts` covers the same route against a database and is skipped
 * where there is none; this one always runs.
 */

const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
const G120 = link("groq", "openai/gpt-oss-120b");
const LIGHT = link("openrouter", "nvidia/nemotron-3.5-lightning:free");
const GEMMA = link("openrouter", "google/gemma-4-26b-a4b-it:free");
const OK = JSON.stringify({ mode: "answer", text: "Gueti Nacht seit mer zum Abschied." });

type Row = { id: string; conversationId: string; authorId: string; body: string; createdAt: string; imageCount: number; answer?: unknown };
let rows: Row[] = [];
let broken = new Set<string>();
let modelCalls = 0;

describe("POST /api/conversations/:id/messages with a stubbed chain", () => {
  let route: typeof import("../../../app/api/conversations/[id]/messages/route.ts");
  let health: typeof import("../model/link-health.ts");
  const ID = "11111111-1111-4111-8111-111111111111";
  const ME = "actor-1";

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [G120, LIGHT, GEMMA],
        complete: async (call: { chain: Link[]; onLinkFailure?: (l: Link, e: Error) => void }) => {
          modelCalls += 1;
          const l = call.chain[0];
          if (broken.has(l.model)) {
            const f = new LinkFailure(l, "200 with empty content — model produced no output (finish_reason: length)");
            call.onLinkFailure?.(l, f);
            throw new ChainExhaustedError([{ link: l, message: f.message }]);
          }
          return { text: OK, id: `${l.provider.id}/${l.model}`, link: l, toolCalls: [], raw: {} };
        },
      },
    });
    mock.module(new URL("../actor.ts", import.meta.url).href, {
      namedExports: { requireActor: async () => ({ ok: true, actorId: ME, displayName: "Me" }) },
    });
    mock.module(new URL("../../pay/tier.ts", import.meta.url).href, { namedExports: { tierOf: async () => "free" } });
    mock.module(new URL("../limits.ts", import.meta.url).href, {
      namedExports: { ...realLimits, allow: async () => ({ allowed: true }), allowToday: async () => null },
    });
    mock.module(new URL("./store.ts", import.meta.url).href, {
      namedExports: {
        ...realStore,
        conversationById: async (id: string) => (id === ID ? { id, actorId: ME, locale: "en", createdAt: new Date().toISOString(), deletedAt: null } : null),
        countMessages: async () => rows.length,
        messagesIn: async () => rows,
        setConversationLocale: async () => {},
        appendMessage: async (a: { authorId: string; body: string; answer?: unknown; imageCount?: number }) => {
          const row: Row = { id: `m${rows.length + 1}`, conversationId: ID, authorId: a.authorId, body: a.body, createdAt: new Date().toISOString(), imageCount: a.imageCount ?? 0, ...(a.answer ? { answer: a.answer } : {}) };
          rows.push(row);
          return row;
        },
      },
    });
    route = await import("../../../app/api/conversations/[id]/messages/route.ts");
    health = await import("../model/link-health.ts");
  });

  beforeEach(() => {
    rows = [];
    broken = new Set();
    modelCalls = 0;
    health.resetLinkHealth();
  });

  const post = (body: unknown) =>
    route.POST(new Request("https://x", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), { params: Promise.resolve({ id: ID }) });
  const read = async (res: Response) => (await res.json()) as { messages: { authorId: string; body: string }[]; answered?: boolean };

  test("a turn over a chain whose first links answer empty still ends in Heidi's reply", async () => {
    broken = new Set([G120.model, LIGHT.model]);
    const res = await post({ text: "And how do I say goodbye?" });
    assert.equal(res.status, 201);
    const data = await read(res);
    assert.equal(data.answered, undefined);
    assert.deepEqual(data.messages.map((m) => m.authorId), ["me", HEIDI_ID]);
    assert.equal(rows.length, 2);
  });

  test("Try again after a failed turn re-runs the model once and stores the question once", async () => {
    broken = new Set([G120.model, LIGHT.model, GEMMA.model]);
    const failed = await post({ text: "Danke" });
    assert.equal((await read(failed)).answered, false);
    assert.equal(rows.length, 1, "the question is stored, nothing else");

    broken = new Set();
    modelCalls = 0;
    const again = await post({ text: "Danke", retry: true });
    const data = await read(again);
    assert.equal(modelCalls > 0, true, "the turn really ran again on the server");
    assert.deepEqual(data.messages.map((m) => m.authorId).filter((a) => a === HEIDI_ID).length, 1);
    assert.equal(rows.filter((r) => r.authorId === ME).length, 1, "no second copy of the question");
    assert.equal(rows.length, 2);
  });

  test("Try again when the answer landed after the client gave up hands it back and asks no model", async () => {
    await post({ text: "Merci" });
    modelCalls = 0;
    const again = await post({ text: "Merci", retry: true });
    const data = await read(again);
    assert.equal(modelCalls, 0);
    assert.deepEqual(data.messages.map((m) => m.authorId), [HEIDI_ID]);
    assert.equal(rows.length, 2);
  });

  test("without the retry flag the same sentence is a new message", async () => {
    await post({ text: "Hoi" });
    await post({ text: "Hoi" });
    assert.equal(rows.filter((r) => r.authorId === ME).length, 2);
  });
});
