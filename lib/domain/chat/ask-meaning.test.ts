import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { askedPhrase, withoutWrapperEcho } from "./ask-meaning.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * «Was heisst Chunnsch au no verbi?» (live, 2026-12-02, after the «too» fix):
 * of nine tries two failed outright and two answered about the question
 * («It means “What does Chunnsch au no verbi mean?”»). Found: in Talk the whole
 * message was read as a standard-German text; and a first reply that could not
 * be read ended the turn. Both pinned here, no model called.
 */

describe("askedPhrase: the gap in «what does … mean»", () => {
  test("every way of asking, in the site's languages", () => {
    const asks: [string, string][] = [
      ["Was heisst Chunnsch au no verbi?", "Chunnsch au no verbi"],
      ["Was heisst «Chunnsch au no verbi?»", "Chunnsch au no verbi"],
      ["was bedeutet „Chunnsch au no verbi“", "Chunnsch au no verbi"],
      ["What does Chunnsch au no verbi mean?", "Chunnsch au no verbi"],
      ["What does \"Chunnsch au no verbi\" mean", "Chunnsch au no verbi"],
      ["Que veut dire « Chunnsch au no verbi » ?", "Chunnsch au no verbi"],
      ["Cosa significa Chunnsch au no verbi?", "Chunnsch au no verbi"],
      ["Что значит Chunnsch au no verbi?", "Chunnsch au no verbi"],
    ];
    for (const [message, phrase] of asks) assert.equal(askedPhrase(message), phrase, message);
  });

  test("anything else is not touched: a text, a longer question, a paragraph", () => {
    for (const message of [
      "Chunnsch au no verbi?",
      "Wie sagt man das auf Zürichdeutsch?",
      "Was heisst das? Ich verstehe es nicht.\nDanke",
      `Was heisst ${"wort ".repeat(13)}?`,
      "",
    ]) {
      // «Was heisst das?» alone asks about a phrase named "das": the ground decides, not this.
      assert.equal(askedPhrase(message), null, message);
    }
  });
});

describe("withoutWrapperEcho: the opening line about the question goes", () => {
  const strip = (text: string) => withoutWrapperEcho({ text }).text;
  test("«It means 'What does … mean?'» before the translation", () => {
    assert.equal(strip("It means 'What does Chunnsch au no verbi mean?'\nAre you coming by too?"), "Are you coming by too?");
    assert.equal(strip("It means “What does … mean?” Are you coming by too?"), "Are you coming by too?");
    assert.equal(strip("The sender is asking what the phrase means in Swiss Standard German. Are you coming by too?"), "Are you coming by too?");
  });
  test("a translation without it, or with nothing else, is left alone", () => {
    assert.equal(strip("Are you coming by too?"), "Are you coming by too?");
    assert.equal(strip("It means 'What does Chunnsch au no verbi mean?'"), "It means 'What does Chunnsch au no verbi mean?'");
  });
});

describe("respondInThread: a phrase the material holds is translated, and an unreadable reply is asked for again", () => {
  const calls: { system: string; user: string }[] = [];
  let replies: string[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  const served = link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free");
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", "openai/gpt-oss-120b"), served],
        complete: async (call: { messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content, user: call.messages.at(-1)!.content });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free", link: served, toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (body: string, locale: "en" | "de" = "en") => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say(body), locale });
  };
  const translation = JSON.stringify({ mode: "understand", text: "Are you coming by too?" });

  test("«Was heisst Chunnsch au no verbi?» in Talk is a translation of the phrase, with its meaning established", async () => {
    calls.length = 0;
    replies = [translation];
    const r = await turn("Was heisst Chunnsch au no verbi?");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.intent, "translate");
    assert.equal(r.answer.text, "Are you coming by too?");
    assert.equal(calls.length, 1);
    // The model is handed the phrase to carry across, not the question about it…
    assert.match(calls[0].user, /"""Chunnsch au no verbi"""/);
    assert.doesNotMatch(calls[0].user, /Was heisst/);
    // …told it IS the variety, and told what it means («au» is «too»).
    assert.match(calls[0].system, /TRANSLATE MODE/);
    assert.match(calls[0].system, /THIS MESSAGE IS IN ZURICH GERMAN/i);
    assert.match(calls[0].system, /line «Chunnsch au no verbi\?» means «Kommst du auch noch vorbei\?[^»]*Are you coming by too\?/);
  });

  test("the exact opening of GPT-OSS-20B: the wrapper line is dropped, the translation stays", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "understand", text: "It means 'What does Chunnsch au no verbi mean?'\n\nAre you coming by too?" })];
    const r = await turn("Was heisst Chunnsch au no verbi?");
    assert.equal(r.status === "answered" && r.answer.text, "Are you coming by too?");
  });

  test("a phrase the material does not hold stays a conversation", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "answer", text: "«Gugus» isch es Wort." })];
    const r = await turn("Was heisst Gugus blabla?");
    assert.equal(r.status, "answered");
    assert.doesNotMatch(calls[0].system, /TRANSLATE MODE/);
    assert.equal(r.status === "answered" && r.answer.intent, undefined);
  });

  test("a first reply that cannot be read is asked for again, once, instead of failing the turn", async () => {
    calls.length = 0;
    replies = ["Sorry, I cannot do that.", translation];
    const r = await turn("Was heisst Chunnsch au no verbi?");
    assert.equal(r.status, "answered");
    assert.equal(r.status === "answered" && r.answer.text, "Are you coming by too?");
    assert.equal(calls.length, 2);
  });

  test("two unreadable replies are still a failed turn", async () => {
    calls.length = 0;
    replies = ["no json", "still no json"];
    await assert.rejects(() => turn("Was heisst Chunnsch au no verbi?"));
    assert.equal(calls.length, 2);
  });
});
