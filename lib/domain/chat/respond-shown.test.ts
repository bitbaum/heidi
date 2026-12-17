import { test, describe, mock, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { LEARNER_ID, type ChatMessage } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";

/**
 * The chat turn of 2026-12-17, replayed with the model mocked: «How do I say
 * "I'm running ten minutes late" to a colleague?», signed out on /en.
 */
describe("respondInThread: nothing unchecked in the variety reaches the reader", () => {
  const calls: { system: string }[] = [];
  let replies: string[] = [];
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("first"), link("second")],
        complete: async (call: { messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content });
          const next = replies.shift();
          if (!next) throw new Error("no reply scripted");
          return { text: next, id: "first", link: link("first"), toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
  });
  beforeEach(() => {
    calls.length = 0;
    replies = [];
  });

  const ASK = "How do I say 'I'm running ten minutes late' to a colleague?";
  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (extra: { explain?: string } = {}) => {
    const { soloThread } = await import("./thread.ts");
    const result = await respond.respondInThread({ thread: soloThread(), messages: say(ASK), locale: "en", ...extra });
    assert.equal(result.status, "answered");
    if (result.status !== "answered") throw new Error("no answer");
    return result.answer;
  };

  /** What the model wrote live, field for field. */
  const LIVE = JSON.stringify({
    mode: "produce",
    text: "Ich bi z'spöt, ich bi zehn Minute spöter.",
    dialect: "Ich bi z'spöt, ich bi zäh Minute spööter.",
    glosses: [
      { form: "z'spöt", standard: "zu spät", rule: "" },
      { form: "zehn Minute", standard: "zehn Minuten", rule: "" },
      { form: "spöter", standard: "später", rule: "" },
    ],
    suggestions: [{ label: "formal", text: "Ich bin zu spät, ich bin zehn Minuten später.", variety: "bridge" }],
  });

  test("the explanation that was only another version of the line is replaced; the line is in house spelling", async () => {
    replies = [LIVE, LIVE];
    const answer = await turn();
    assert.equal(answer.dialect, "Ich bi z spaat, ich bi zäh Minute spööter.");
    assert.equal(answer.text, getDictionary("gsw").chat.translatedLead);
    // The glossed words are put in the same house spelling, so each is a word of the line shown.
    assert.deepEqual(answer.glosses.map((g) => g.form), ["z spaat", "zäh Minute", "spööter"]);
    for (const g of answer.glosses) assert.ok(answer.dialect!.includes(g.form), g.form);
  });

  test("the prompt carries the house spelling and its known wrong → right pairs", async () => {
    replies = [LIVE, LIVE];
    await turn();
    assert.match(calls[0]!.system, /HOUSE SPELLING/);
    assert.match(calls[0]!.system, /spöt → spaat/);
    assert.doesNotMatch(calls[0]!.system, /z'spöt/);
  });

  test("a line the gate still refuses after the second look is not shown: Heidi says she is not sure", async () => {
    // «d'Le Bilan»: two articles on one noun, a rule with no replacement to repair with.
    const refused = JSON.stringify({ mode: "produce", text: "Das seisch so.", dialect: "Ich ha d'Le Bilan no nöd fertig.", glosses: [{ form: "fertig", standard: "fertig", rule: "" }] });
    replies = [refused, refused, refused];
    const answer = await turn();
    assert.equal(answer.dialect, undefined);
    assert.equal(answer.dialectClean, undefined);
    assert.equal(answer.text, getDictionary("gsw").chat.notSure);
  });

  test("a suggested reply is put in house spelling, and one still not in it is not offered", async () => {
    const raw = `${JSON.stringify({ mode: "produce", text: "Das seisch eme Kolleg.", dialect: "Ich chume zäh Minute spööter." })}\n\`\`\`quick_replies\n["Merci, bis spöter!", "Ich wäiss es nöd."]\n\`\`\``;
    replies = [raw];
    const answer = await turn();
    assert.deepEqual(answer.replies, ["Merci, bis spööter!"]);
  });

  test("a beginner's explanation language is honoured: the prompt, the answer and its label say English", async () => {
    replies = [JSON.stringify({ mode: "produce", text: "Tell a colleague you will be ten minutes late.", dialect: "Ich chume zäh Minute spööter." })];
    const answer = await turn({ explain: "en" });
    assert.match(calls[0]!.system, /Write every explanation, meaning and note in English/);
    assert.equal(answer.explainedIn, "en");
    assert.equal(answer.text, "Tell a colleague you will be ten minutes late.");
    // Said once, in English: no second «local» line in the same language under it.
    assert.equal(answer.local, undefined);
  });

  test("without a choice the default stands: Heidi explains in the variety and the label says so", async () => {
    replies = [JSON.stringify({ mode: "produce", text: "Das seisch eme Kolleg.", dialect: "Ich chume zäh Minute spööter." })];
    const answer = await turn();
    assert.match(calls[0]!.system, /ALWAYS answer in/);
    assert.equal(answer.explainedIn, "gsw");
  });
});
