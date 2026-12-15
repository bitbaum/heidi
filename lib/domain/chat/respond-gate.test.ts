import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { checkExplanation, parseAnswer } from "./parse.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * The fixes for the chats George pasted on 2026-10-06 («Le Bilan», «Pire», the
 * Novartis screenshot). Each test names the line that went wrong live.
 */

describe("an explanation written in Zurich German is judged too", () => {
  test("Standard German passed off as a Zurich German explanation is refused", () => {
    const v = checkExplanation("Der Text ist in Hochdeutsch, weil er aus einer offiziellen Quelle stammt.", ZURICH_GERMAN);
    assert.equal(v.ok, false);
  });

  test("«Züritüütsch» in Heidi's own voice is refused — house style, not just the generation gate", () => {
    assert.equal(checkExplanation("«Pire» isch Französisch und heisst uf Züritüütsch «schlechter».", ZURICH_GERMAN).ok, false);
  });

  test("«hesch» in Heidi's own voice is rewritten to the house «häsch»", () => {
    assert.equal(checkExplanation("Hesch öppis anders welle wüsse?", ZURICH_GERMAN).ok, false);
    assert.equal(checkExplanation("Häsch öppis anders welle wüsse?", ZURICH_GERMAN).ok, true);
  });

  test("a quoted word is the subject, not a mistake", () => {
    const v = checkExplanation("«Le Bilan» isch Französisch und heisst «die Bilanz».", ZURICH_GERMAN);
    assert.equal(v.ok, true, v.flags.join(", "));
  });

  test("parseAnswer marks the explanation only when asked to — elsewhere it is the reader's own language", () => {
    const raw = JSON.stringify({ mode: "answer", text: "Der Text ist in Hochdeutsch." });
    assert.equal(parseAnswer(raw, ZURICH_GERMAN, "m", { explainInVariety: true }).textClean, false);
    assert.equal(parseAnswer(raw, ZURICH_GERMAN, "m").textClean, undefined);
  });
});

describe("the gate's new forms", () => {
  test("«stöh» and «göh» are Bern's plurals, not Zurich's", () => {
    for (const line of ["wo mir grad stöh", "Mir göh hüt is Kino."]) {
      assert.equal(parseAnswer(JSON.stringify({ mode: "produce", text: "t", dialect: line }), ZURICH_GERMAN, "m").dialectClean, false, line);
    }
  });

  test("two articles on one noun («d'Le Bilan») are refused; one article passes", () => {
    const flagged = (line: string) =>
      parseAnswer(JSON.stringify({ mode: "produce", text: "t", dialect: line }), ZURICH_GERMAN, "m").dialectClean === false;
    assert.equal(flagged("I ha d'Le Bilan fertig gmacht."), true);
    assert.equal(flagged("I ha de Bilan fertig gmacht."), false);
    assert.equal(flagged("D Lena chunt hüt."), false);
  });
});

describe("respondInThread: second chance, the real model, no echoed glosses", () => {
  const calls: { system: string; latest: string }[] = [];
  let replies: { text: string; id: string }[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", "openai/gpt-oss-120b"), link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free")],
        complete: async (call: { messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content, latest: call.messages.at(-1)!.content });
          const next = replies.shift();
          if (!next) throw new Error("no reply scripted");
          return { text: next.text, id: next.id, link: link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free"), toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (body: string, locale: "gsw" | "de" = "de") => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say(body), locale });
  };

  test("the sender's language does not replace the learner's explanation language", async () => {
    const { soloThread } = await import("./thread.ts");
    for (const body of ["Bonjour Alex,\nPourriez-vous nous envoyer votre accord pour publier votre entretien ? Merci de signer le formulaire.\nCordialement\nAnna", "От: Анна\nКому: Алекс\nТема: Встреча\n\nМожно перенести встречу?"]) {
      calls.length = 0;
      replies = [{ text: JSON.stringify({ mode: "answer", text: "Anna is asking for your decision." }), id: "example" }];
      const result = await respond.respondInThread({ thread: soloThread(), messages: say(body), locale: "en" });
      assert.equal(result.status, "answered");
      if (result.status !== "answered") return;
      assert.equal(result.answer.explainedIn, "en");
      assert.match(calls[0].system, /Write the main answer in English/);
    }
  });

  test("a received letter offers a reply action without inventing a draft", async () => {
    replies = [{ text: JSON.stringify({ mode: "answer", text: "Anna asks for your permission. What would you like to say?" }), id: "example" }];
    const result = await turn("Lieber Alex\nDürfen wir deinen Text publizieren?\nLiebe Grüsse\nAnna");
    assert.equal(result.status, "answered");
    if (result.status !== "answered") return;
    assert.equal(result.answer.task, "received");
    assert.equal(result.answer.next?.[0]?.id, "reply");
    assert.match(result.answer.text, /What would you like to say/);
  });

  test("an unspecified reply asks for the person's decision without calling any model", async () => {
    calls.length = 0;
    replies = [];
    const { soloThread } = await import("./thread.ts");
    const messages = [...say("Lieber Alex\n\nDürfen wir dein Interview veröffentlichen?\n\nLiebe Grüsse\nAnna"), { ...say("Wie antworte ich darauf?")[0], id: "2" }];
    const result = await respond.respondInThread({ thread: soloThread(), messages, locale: "de" });
    assert.equal(result.status, "answered");
    assert.equal(result.status === "answered" && result.answer.task, "clarify-reply");
    assert.equal(calls.length, 0);
  });

  test("an appointment reply and revision preserve the source and the learner's decision", async () => {
    calls.length = 0;
    const { soloThread } = await import("./thread.ts");
    const thread = soloThread();
    const messages: ChatMessage[] = [];
    const step = async (body: string) => {
      const next = { ...say(body)[0], id: String(messages.length + 1) };
      messages.push(next);
      const result = await respond.respondInThread({ thread, messages, locale: "de" });
      assert.equal(result.status, "answered");
      if (result.status !== "answered") throw new Error("Expected an answer");
      messages.push({ ...next, id: String(messages.length + 1), authorId: HEIDI_ID, body: result.answer.text, answer: result.answer });
      return result.answer;
    };
    replies = [
      { text: JSON.stringify({ mode: "answer", text: "Anna schlägt 14 Uhr vor." }), id: "example" },
      { text: JSON.stringify({ mode: "answer", text: "Hallo Anna, 14 Uhr passt nicht. Geht 16 Uhr? Viele Grüsse, Alex" }), id: "example" },
      { text: JSON.stringify({ mode: "answer", text: "Hallo Anna, geht 16 Uhr? Alex" }), id: "example" },
    ];
    const received = await step("Lieber Alex\n\nKönnen wir den Termin auf 14 Uhr verschieben?\n\nLiebe Grüsse\nAnna");
    // A scheduling message: confirm or propose another time, not the generic reply (C04, `schedule.ts`).
    assert.deepEqual(received.actions?.slice(0, 2), ["confirm-time", "other-time"]);
    assert.ok(!(received.next ?? []).some((m) => m.id === "reply"));
    assert.equal((await step("Wie antworte ich darauf?")).task, "clarify-reply");
    assert.equal(calls.length, 1);
    assert.equal((await step("Nei, säg 16 Uhr.")).task, "reply");
    assert.equal((await step("Bitte kürzer.")).task, "draft");
    assert.match(calls[2].latest, /auf 14 Uhr verschieben/);
    assert.match(calls[2].latest, /Nei, säg 16 Uhr/);
    assert.match(calls[2].latest, /Bitte kürzer/);
  });

  test("a refused line the pack can repair word for word is repaired, not asked twice", async () => {
    calls.length = 0;
    replies = [
      { text: JSON.stringify({ mode: "produce", text: "So sait mer das.", dialect: "Mir göh hüt is Kino." }), id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free" },
    ];
    const r = await turn("Sag, dass wir heute ins Kino gehen.");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.dialect, "Mir gönd hüt is Kino.");
    assert.equal(r.answer.dialectClean, true);
    assert.equal(calls.length, 1);
  });

  test("a refused line the pack cannot repair is retried once, by name, and the cleaner answer is kept", async () => {
    calls.length = 0;
    replies = [
      { text: JSON.stringify({ mode: "produce", text: "So sait mer das.", dialect: "Ich hatte kei Ziit." }), id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free" },
      { text: JSON.stringify({ mode: "produce", text: "So sait mer das.", dialect: "Ich ha kei Ziit gha." }), id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free" },
    ];
    const r = await turn("Sag, dass ich keine Zeit hatte.");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.dialect, "Ich ha kei Ziit gha.");
    assert.equal(r.answer.dialectClean, true);
    assert.equal(calls.length, 2);
    assert.match(calls[1].system, /hatte → ha gha/, "the correction must name the refused form");
  });

  test("a clean answer is not asked twice", async () => {
    calls.length = 0;
    replies = [{ text: JSON.stringify({ mode: "produce", text: "t", dialect: "Mir gönd hüt is Kino." }), id: "groq/openai/gpt-oss-120b" }];
    await turn("Sag, dass wir heute ins Kino gehen.");
    assert.equal(calls.length, 1);
  });

  test("the footer names the link that SERVED, not the first in the chain", async () => {
    replies = [{ text: JSON.stringify({ mode: "answer", text: "Das isch es Bild." }), id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free" }];
    const r = await turn("Was ist das?");
    assert.equal(r.status === "answered" && r.answer.model, "openrouter/nvidia/nemotron-3-super-120b-a12b:free");
  });

  test("a word the learner typed in a question is not handed back as vocabulary", async () => {
    replies = [
      {
        text: JSON.stringify({
          mode: "answer",
          text: "Damit du de Inhalt verstahsch.",
          glosses: [{ form: "Translation", standard: "Übersetzung", english: "Übersetzung", rule: "" }],
        }),
        id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free",
      },
    ];
    const r = await turn("Warum hast du mir die Translation gegeben?");
    assert.equal(r.status === "answered" && r.answer.glosses.length, 0);
  });

  test("…but a one-word lookup keeps the gloss of that word", async () => {
    replies = [
      {
        text: JSON.stringify({ mode: "answer", text: "«Pire» isch Französisch.", glosses: [{ form: "pire", standard: "schlimmer", english: "schlimmer", rule: "" }] }),
        id: "openrouter/nvidia/nemotron-3-super-120b-a12b:free",
      },
    ];
    const r = await turn("Pire");
    assert.equal(r.status === "answered" && r.answer.glosses.length, 1);
  });
});

describe("Heidi's free chain has no Google link", () => {
  test("Groq, then OpenRouter's free models; nothing is asked of Google", () => {
    // ai-kit 1.26: Google's API bills on the fleet key, so it is not in a
    // chain called free. Heidi used to move the Google link to the front.
    const chain = aiKit.freeChain("HEIDI");
    assert.deepEqual(chain.map((p) => p.id), ["groq", "openrouter"]);
    for (const p of chain) assert.doesNotMatch(p.baseUrl, /googleapis/);
  });
});
