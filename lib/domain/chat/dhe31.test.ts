import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { LEARNER_ID, HEIDI_ID, type Answer, type ChatMessage } from "./types.ts";
import { LOCAL_MAX_WORDS, localInstruction, readLocal, wantsLocal, withLocal } from "./local-line.ts";
import { LANGUAGE_AXES, MAX_LANGUAGE_CHIPS, REPHRASE_AXES, decodeLanguages, languageAxes, languageChips } from "./moves.ts";
import { followUpSource, readFollowUp } from "./follow-up.ts";
import { answerRow, ownRowItems, type RowItem } from "./row.ts";
import { decodeAnswer } from "./answer.ts";
import { parseAnswer } from "./parse.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { SWISS_FRENCH } from "../../variety/packs/fr-ch.ts";
import { SWISS_STANDARD_GERMAN } from "../../variety/packs/de-ch.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * DHE-31: somebody writes to Heidi in Russian and gets Zurich German back,
 * with nothing in a language they read. Now the same call adds one short
 * line in their language, and a chip asks for the line in French, Italian
 * or the written standard through the retarget that was already there.
 * Deterministic: a fake `complete`, no live model.
 */

const LINE = "Chunnsch hüt am Aabig au no verbi?";
const source = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("DHE-31: the line in the learner's language, from the same call", () => {
  const calls: { system: string; model: string; paid: boolean }[] = [];
  let replies: string[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  const FREE_A = "free/model-a";
  const FREE_B = "free/model-b";
  let respond: typeof import("./respond.ts");
  // Loaded after the mock below: a static import of the chain would bind the real vendor package first.
  let bannedLink: (link: Link) => boolean = () => false;

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", FREE_A), link("groq", FREE_B)],
        complete: async (call: { chain: Link[]; messages: { role: string; content: string }[] }) => {
          const first = call.chain[0]!;
          calls.push({ system: call.messages[0]!.content, model: first.model, paid: call.chain.some((l) => (l.provider as { paid?: boolean }).paid === true || bannedLink(l)) });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${first.model}`, link: first, toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
    bannedLink = (await import("../model/chain.ts")).bannedLink as (link: Link) => boolean;
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (messages: ChatMessage[], locale: "ru" | "fr" | "de" | "en" | "gsw", extra: Record<string, unknown> = {}) => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages, locale, intent: "talk", ...extra });
  };
  const produce = (local?: string) =>
    JSON.stringify({ mode: "produce", text: "So seisch das zu öpperem, wo du guet kännsch.", dialect: LINE, ...(local ? { local } : {}), glosses: [], suggestions: [] });

  test("a Russian question: the Züridütsch answer, plus one short Russian line, in ONE call", async () => {
    calls.length = 0;
    replies = [produce("Так спрашивают знакомого, зайдёт ли он сегодня вечером.")];
    const r = await turn(say("Как спросить друга, зайдёт ли он сегодня вечером?"), "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.dialect, LINE, "the answer is still the variety");
    assert.equal(r.answer.local, "Так спрашивают знакомого, зайдёт ли он сегодня вечером.");
    assert.equal(r.answer.localIn, "ru", "the learner's language is read from what they wrote, not from the page");
    assert.equal(calls.length, 1, "no second call for the line");
    assert.match(calls[0]!.system, /"local"/);
    assert.match(calls[0]!.system, /in Russian, at most 20 words/);
  });

  test("a French question gets its line in French", async () => {
    calls.length = 0;
    replies = [produce("C'est ainsi qu'on demande à un ami s'il passe ce soir.")];
    const r = await turn(say("Comment est-ce que je demande à un ami s'il passe ce soir chez nous ?"), "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.dialect, LINE);
    assert.equal(r.answer.local, "C'est ainsi qu'on demande à un ami s'il passe ce soir.");
    assert.equal(r.answer.localIn, "fr");
    assert.equal(calls.length, 1);
    assert.match(calls[0]!.system, /in French, at most 20 words/);
  });

  test("somebody who writes Züridütsch is not asked for a line and sees none, even when the model volunteers one", async () => {
    calls.length = 0;
    replies = [produce("That is how you ask a friend.")];
    const r = await turn(say("Wie seit me das, wänn öpper hüt am Abig no verbi chunnt?"), "gsw");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.local, undefined);
    assert.equal(r.answer.localIn, undefined);
    assert.doesNotMatch(calls[0]!.system, /"local"/, "the prompt does not ask for it");
  });

  test("Translate is not given a second line: its text is already in the learner's language", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "understand", text: "Ты сегодня вечером тоже зайдёшь?", local: "Ты зайдёшь?" })];
    const r = await turn(say(LINE), "ru", { intent: "translate" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.local, undefined);
    for (const call of calls) assert.doesNotMatch(call.system, /"local"/);
  });

  test("«Talk with Heidi» keeps the line too, and offers no chip a conversation would misread", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ text: "Das tönt guet! Was machsch hüt am Abig?", local: "Звучит хорошо! Что ты делаешь сегодня вечером?" })];
    const r = await turn(say("Я сегодня иду в кино, а потом домой."), "en", { converse: true, level: "beginner" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.local, "Звучит хорошо! Что ты делаешь сегодня вечером?");
    assert.equal(r.answer.languages, undefined);
    assert.match(calls[0]!.system, /"local"/);
  });

  test("the chips: the written standard only, for everybody; French and Italian are not pushed (owner, 2026-12-14)", async () => {
    calls.length = 0;
    replies = [produce("Так спрашивают знакомого.")];
    const r = await turn(say("Как спросить друга, зайдёт ли он сегодня вечером?"), "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.deepEqual(r.answer.languages, ["swiss"]);
    assert.deepEqual(languageChips(ZURICH_GERMAN), ["swiss"], "a German speaker too: the line as it is written");
    assert.deepEqual(languageChips(ZURICH_GERMAN, [{ id: "rephrase", axis: "swiss" }]), [], "not the one the model already offered");
    assert.deepEqual(languageChips(ZURICH_GERMAN, [], true), [], "not when the answer already holds a Standard German version");
    assert.deepEqual(languageChips(SWISS_FRENCH), [], "a course without a written-standard bridge offers no chip");
    assert.deepEqual(languageChips(SWISS_STANDARD_GERMAN), [], "Swiss Standard German is the written standard: nothing to carry it into");
    assert.equal(MAX_LANGUAGE_CHIPS, 2);
  });

  test("tapping «How is it in French?» is the EXISTING retarget: Heidi's line again, in French, one ordinary turn", async () => {
    calls.length = 0;
    const say1 = "Как спросить друга, зайдёт ли он сегодня вечером?";
    replies = [produce("Так спрашивают знакомого.")];
    const first = await turn(say(say1), "ru");
    assert.equal(first.status, "answered");
    if (first.status !== "answered") return;

    const chip = getDictionary("ru").chat.moves.french.say;
    assert.deepEqual(readFollowUp(chip), { kind: "retarget", into: { language: "French" } });
    const thread: ChatMessage[] = [
      ...say(say1),
      { id: "2", authorId: HEIDI_ID, body: first.answer.text, answer: first.answer, createdAt: new Date().toISOString() },
      { id: "3", authorId: LEARNER_ID, body: chip, createdAt: new Date().toISOString() },
    ];
    assert.equal(followUpSource(thread, true), LINE, "the text it is about is Heidi's line");

    calls.length = 0;
    replies = [JSON.stringify({ mode: "understand", text: "Tu passes aussi ce soir ?" })];
    const r = await turn(thread, "ru");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.text, "Tu passes aussi ce soir ?");
    assert.equal(r.answer.intent, "translate");
    assert.equal(r.answer.dialect, "");
    assert.equal(r.answer.local, undefined, "a translation carries no second line");
    assert.equal(r.answer.languages, undefined, "and no chip to translate the translation");
    assert.equal(calls.length, 1, "one normal short turn, only when tapped");
    assert.match(calls[0]!.system, /PREVIOUS text again, this time in French/);
  });

  test("free models only: every call of the feature is on the chain the turn already had, with no paid or banned link", () => {
    // `calls` holds the retarget turn above; the earlier ones were checked as they ran.
    assert.ok(calls.length > 0);
    for (const call of calls) {
      assert.equal(call.paid, false);
      assert.ok([FREE_A, FREE_B].includes(call.model));
    }
    // Neither new module chooses, names or reorders a model: they do not import the chain or the vendor package at all.
    for (const file of ["./local-line.ts", "./moves.ts", "./follow-up.ts", "./row.ts"]) {
      assert.doesNotMatch(source(file).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ""), /ai-kit|model\/chain|pass-model|openrouter|grok|x-ai/i, file);
    }
  });
});

describe("DHE-31: the line is bounded and never the variety over again", () => {
  const base: Answer = { mode: "produce", text: "So seisch das.", dialect: LINE, glosses: [], suggestions: [], model: "m" };

  test("asked for only where the learner's language is not the taught variety, and never on Translate", () => {
    assert.equal(wantsLocal({ code: "ru" }, false), true);
    assert.equal(wantsLocal({ code: "en" }, false), true);
    assert.equal(wantsLocal({ code: "de" }, false), true, "a German speaker cannot read a dialect sentence either");
    assert.equal(wantsLocal({ code: "gsw" }, false), false);
    assert.equal(wantsLocal({ code: "ru" }, true), false);
  });

  test("the instruction names the language and the limit", () => {
    const text = localInstruction("Russian", "Zurich German");
    assert.match(text, /"local"/);
    assert.match(text, /in Russian, at most 20 words/);
    assert.match(text, /"text" stays in Zurich German/);
  });

  test("one line, no markup, cut at the word limit", () => {
    assert.equal(readLocal("  **Так**\nговорят   другу. "), "Так говорят другу.");
    assert.equal(readLocal(undefined), "");
    assert.equal(readLocal(42), "");
    assert.equal(readLocal("…"), "");
    const long = readLocal(Array.from({ length: 60 }, (_, i) => `word${i}`).join(" "));
    assert.equal(long.split(" ").length, LOCAL_MAX_WORDS);
    assert.ok(long.endsWith("…"));
  });

  test("the parser carries the field; a missing one is simply absent", () => {
    const withLine = parseAnswer(JSON.stringify({ mode: "produce", text: "So seisch das.", dialect: LINE, local: " Так говорят другу. " }), ZURICH_GERMAN, "m");
    assert.equal(withLine.local, "Так говорят другу.");
    const without = parseAnswer(JSON.stringify({ mode: "produce", text: "So seisch das.", dialect: LINE }), ZURICH_GERMAN, "m");
    assert.equal("local" in without, false);
  });

  test("dropped when it was not asked for, repeats the answer, or is the variety itself", () => {
    assert.equal(withLocal({ ...base, local: "Так говорят." }, { code: "ru" }, false).local, undefined);
    assert.equal(withLocal({ ...base, local: LINE }, { code: "ru" }, true).local, undefined);
    assert.equal(withLocal({ ...base, local: "Das seisch, wänn öpper hüt am Abig no verbi chunnt und du nöd weisch, öb er Ziit hät." }, { code: "ru" }, true).local, undefined);
    const kept = withLocal({ ...base, local: "Так спрашивают друга." }, { code: "ru" }, true);
    assert.equal(kept.local, "Так спрашивают друга.");
    assert.equal(kept.localIn, "ru");
  });

  test("a stored answer keeps the line and the chips, bounded again", () => {
    const stored = decodeAnswer({ ...base, local: "Так спрашивают друга.", localIn: "ru", languages: ["swiss", "french", "klingon", "italian"] })!;
    assert.equal(stored.local, "Так спрашивают друга.");
    assert.equal(stored.localIn, "ru");
    assert.deepEqual(stored.languages, ["swiss", "french"]);
    const old = decodeAnswer(base)!;
    assert.equal(old.local, undefined);
    assert.equal(old.languages, undefined);
  });
});

describe("DHE-31: the language chips are the closed vocabulary and the existing retarget", () => {
  test("the vocabulary is closed, and the model is never offered these as moves", () => {
    assert.deepEqual(Object.keys(LANGUAGE_AXES), ["french", "italian"]);
    assert.deepEqual(languageAxes(), ["swiss", "french", "italian"]);
    for (const key of Object.keys(LANGUAGE_AXES)) assert.equal(REPHRASE_AXES.includes(key), false, `${key} is the harness's, not a move the model picks`);
    assert.deepEqual(decodeLanguages(["french", "french", "nope", 3]), ["french"]);
    assert.deepEqual(decodeLanguages("french"), []);
  });

  test("every chip has a label and a sentence in every language, and the two differ", () => {
    for (const locale of LOCALES) {
      const moves = getDictionary(locale).chat.moves as Record<string, unknown>;
      for (const key of languageAxes()) {
        const wording = moves[key] as { label?: string; say?: string } | undefined;
        assert.ok(wording?.label?.trim(), `${locale}.${key} has no label`);
        assert.ok(wording?.say?.trim(), `${locale}.${key} has nothing to say`);
        assert.notEqual(wording?.label, wording?.say, `${locale}.${key}`);
      }
    }
  });

  test("what a chip sends is read as a retarget in every language: no new protocol", () => {
    for (const locale of LOCALES) {
      const moves = getDictionary(locale).chat.moves;
      assert.deepEqual(readFollowUp(moves.french.say), { kind: "retarget", into: { language: "French" } }, locale);
      assert.deepEqual(readFollowUp(moves.italian.say), { kind: "retarget", into: { language: "Italian" } }, locale);
      assert.deepEqual(readFollowUp(moves.swiss.say), { kind: "retarget", into: "bridge" }, locale);
    }
  });

  test("the chip is a button that SENDS a sentence through the same row as every move: no route, no fetch", () => {
    const words = { moves: getDictionary("en").chat.moves as Record<string, unknown>, learn: {} };
    const own = ownRowItems([{ id: "reply" }], [], words, () => null, (t) => t, ["swiss", "french"]);
    assert.deepEqual(
      own.map((i) => (i.kind === "send" ? i.say : i.href)),
      ["How do I reply to this?", "Write that in Swiss Standard German, not dialect.", "How is it in French?"],
    );
    for (const file of ["./moves.ts", "./follow-up.ts", "./row.ts", "./local-line.ts"]) assert.doesNotMatch(source(file), /fetch\(|\/api\//, file);
    assert.doesNotMatch(source("../../../app/[locale]/_components/chat/answer-row.tsx"), /fetch\(|\/api\//);
  });

  test("the first language chip keeps its place when replies fill the row", () => {
    const send = (label: string): RowItem => ({ kind: "send", label, say: label });
    const words = { moves: getDictionary("en").chat.moves as Record<string, unknown>, learn: {} };
    const own = ownRowItems([{ id: "rephrase", axis: "shorter" }, { id: "rephrase", axis: "warmer" }], [], words, () => null, (t) => t, ["swiss", "french"]);
    const row = answerRow(["a", "b", "c", "d"], own, 5);
    assert.deepEqual(
      row.map((i) => i.label),
      ["a", "b", "c", "d", "In written German"],
    );
    assert.deepEqual(answerRow([], [send("x"), ...own], 5).map((i) => i.label), ["x", "Shorter", "Warmer", "In written German", "In French"]);
  });
});
