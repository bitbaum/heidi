import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { wrongExplanation } from "./translate-guard.ts";
import { learnerLanguage } from "./reply-language.ts";
import { civicNote, keepFixedTerms } from "./civic.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * From the guest walk on 9f8de40 (2026-12-05, 390px, EN and RU): Translate
 * with a German input gave the right Zurich line, but the explanation and the
 * footer in the written standard («Ein kurzer Gruß, höflich und informell.»,
 * «Erklärungen auf Deutsch»). Deterministic: a fake `complete`, no live model.
 */

const INPUT = "Guten Morgen, wie geht es dir?";
const LINE = "Guete Morge, wie gaht's der?";
const GERMAN_LEAD = "Ein kurzer Gruß, höflich und informell.";
const LIVE_CANTON = "Das brucht e Verfassigsänderig mit Volksabstimmig und de Meischter vo de Kantone.";

describe("Translate into the variety: the explanation is in the learner's language", () => {
  const calls: { system: string; model: string }[] = [];
  let replies: string[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  const STRONG = "strong/model-a";
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", STRONG), link("groq", "fast/model-b")],
        complete: async (call: { chain: Link[]; messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content, model: call.chain[0]!.model });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${call.chain[0]!.model}`, link: call.chain[0], toolCalls: [], raw: {} };
        },
        completeStream: async function* () {
          throw new Error("a guarded translation must not stream");
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (locale: "ru" | "en" | "de") => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say(INPUT), locale, intent: "translate" });
  };
  const produce = (text: string) => JSON.stringify({ mode: "produce", text, dialect: LINE, glosses: [] });

  test("EN learner, German input: the written-standard explanation is refused, the English one kept, footer English", async () => {
    calls.length = 0;
    replies = [produce(GERMAN_LEAD), produce("A short greeting, polite and informal.")];
    const r = await turn("en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.text, "A short greeting, polite and informal.");
    assert.equal(r.answer.dialect, LINE, "the line that passed the gate is kept");
    assert.equal(r.answer.explainedIn, "en");
    assert.equal(calls.length, 2);
    assert.equal(calls[1]!.model, STRONG, "the second look is pinned to the first-listed link");
    assert.match(calls[1]!.system, /EXPLANATION WAS REFUSED/);
    assert.match(calls[1]!.system, /ONLY in English/);
    assert.match(calls[0]!.system, /one short line in English/, "the first instruction already asks for English");
  });

  test("RU learner, German input, wrong twice: the Russian lead from the dictionary, never the written standard", async () => {
    calls.length = 0;
    replies = [produce("Übersetzung ins Züridütsch."), produce(GERMAN_LEAD)];
    const r = await turn("ru");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.text, getDictionary("ru").chat.translatedLead);
    assert.match(r.answer.text, /\p{Script=Cyrillic}/u);
    assert.equal(r.answer.dialect, LINE);
    assert.equal(r.answer.explainedIn, "ru");
    assert.equal(calls.length, 2);
  });

  test("RU learner, a Russian explanation first time: one call", async () => {
    calls.length = 0;
    replies = [produce("Короткое приветствие, вежливое и неформальное.")];
    const r = await turn("ru");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.explainedIn, "ru");
    assert.equal(calls.length, 1);
  });

  test("DE learner: German is their language, no guard, one call", async () => {
    calls.length = 0;
    replies = [produce(GERMAN_LEAD)];
    const r = await turn("de");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.text, GERMAN_LEAD);
    assert.equal(r.answer.explainedIn, "de");
    assert.equal(calls.length, 1);
  });
  test("Talk, the canton question: «de Meischter vo de Kantone» comes back as the Ständemehr, no second call", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "answer", text: LIVE_CANTON })];
    const { soloThread } = await import("./thread.ts");
    const r = await respond.respondInThread({ thread: soloThread(), messages: say("Kann ein Kanton aus der Schweiz austreten?"), locale: "en" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.match(r.answer.text, /mit Volksabstimmig und em Ständemehr/);
    assert.doesNotMatch(r.answer.text, /Meischter/);
    assert.equal(calls.length, 1);
    assert.match(calls[0]!.system, /«Ständemehr» is a fixed term/);
  });
});

describe("the learner's language on Translate", () => {
  test("a German question is the text to translate, not the reader's language", () => {
    for (const locale of ["en", "ru", "fr", "it"] as const) {
      assert.equal(learnerLanguage({ learnerMessages: [INPUT], locale, translating: true }).code, locale, locale);
      assert.equal(learnerLanguage({ learnerMessages: ["Wie geht es dir?", INPUT], locale, translating: true }).code, locale, locale);
    }
    assert.equal(learnerLanguage({ learnerMessages: [INPUT], locale: "de", translating: true }).code, "de");
  });
  test("a Russian input still says Russian, and Talk keeps reading a German question as German", () => {
    assert.equal(learnerLanguage({ learnerMessages: ["Как дела? Переведи на цюрихский."], locale: "en", translating: true }).code, "ru");
    assert.equal(learnerLanguage({ learnerMessages: [INPUT], locale: "en" }).code, "de");
  });
});

describe("the explanation guard", () => {
  test("the live explanations are refused", () => {
    assert.equal(wrongExplanation(GERMAN_LEAD, "en"), "bridge");
    assert.equal(wrongExplanation(GERMAN_LEAD, "ru"), "wrong-script");
    assert.equal(wrongExplanation("Übersetzung ins Züridütsch.", "ru"), "wrong-script");
    assert.equal(wrongExplanation("П\u0065ревод: «Guete Morge» — доброе утро.", "ru"), "mixed-script");
  });
  test("good explanations pass, quoted forms are the subject", () => {
    assert.equal(wrongExplanation("A short greeting, polite and informal.", "en"), null);
    assert.equal(wrongExplanation("«Guete Morge» — короткое приветствие.", "ru"), null);
    assert.equal(wrongExplanation("Une salutation courte et polie.", "fr"), null);
    assert.equal(wrongExplanation("", "en"), null);
  });
  test("the bridge and the variety are never judged", () => {
    assert.equal(wrongExplanation(GERMAN_LEAD, "de"), null);
  });
  test("every locale has its own fallback lead; RU in Cyrillic, none in the written standard but DE", () => {
    for (const locale of LOCALES) assert.ok(getDictionary(locale).chat.translatedLead.length > 10, locale);
    assert.match(getDictionary("ru").chat.translatedLead, /^\p{Script=Cyrillic}/u);
    for (const locale of ["en", "fr", "it", "ru"] as const) assert.equal(wrongExplanation(getDictionary(locale).chat.translatedLead, locale), null, locale);
  });
});

describe("the Ständemehr is a fixed term", () => {
  test("the live sentence is put right, in the case the clause needs", () => {
    assert.equal(keepFixedTerms(LIVE_CANTON), "Das brucht e Verfassigsänderig mit Volksabstimmig und em Ständemehr.");
    assert.equal(keepFixedTerms("Es brucht s Volk, und d Mehrheit vo de Kantone mues Ja säge."), "Es brucht s Volk, und s Ständemehr mues Ja säge.");
    assert.equal(keepFixedTerms("De Meischter vo de Kantone entscheidet."), "S Ständemehr entscheidet.");
    assert.equal(keepFixedTerms("Es brucht s Kantonsmehr."), "Es brucht s Ständemehr.");
  });
  test("a correct answer is left alone", () => {
    const good = "Nei, d Verfassig kennt kei Austritt. Es bräucht e Verfassigsänderig mit Volksabstimmig und em Ständemehr.";
    assert.equal(keepFixedTerms(good), good);
    assert.equal(keepFixedTerms("De Meischter vo de Wält."), "De Meischter vo de Wält.");
  });
  test("the note for the canton question says there is no procedure and names the popular vote and the Ständemehr", () => {
    for (const q of ["Kann ein Kanton aus der Schweiz austreten?", "Может ли кантон выйти из Швейцарии?", "Can a canton leave Switzerland and become independent?"]) {
      const note = civicNote(q);
      assert.match(note, /NO procedure for a canton to secede/, q);
      assert.match(note, /say plainly that the constitution has no secession procedure/, q);
      assert.match(note, /popular vote \(Volksabstimmig\) and the Ständemehr/, q);
      assert.match(note, /never paraphrase/, q);
    }
  });
});
