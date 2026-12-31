import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { wrongLanguage } from "./translate-guard.ts";
import { civicHits, civicNote, inventsCantonConsent } from "./civic.ts";
import { parseAnswer } from "./parse.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/**
 * DHE-23, from a live walk on 81f2671: Translate in the wrong language, a
 * written-standard greeting passed as the variety, and an invented cantonal
 * consent on leaving. Deterministic: a fake `complete`, no live model.
 */

const BAD_SENTENCE = "Für das brucht d'Zustimmig vo de betroffene Kantone.";

describe("respondInThread: guard, pin and post-check", () => {
  const calls: { system: string; model: string }[] = [];
  let replies: string[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  const STRONG = "strong/model-a";
  const FAST = "fast/model-b";
  let respond: typeof import("./respond.ts");

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", STRONG), link("groq", FAST)],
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
  const turn = async (body: string, locale: "ru" | "fr" | "de" | "en", extra: Record<string, unknown> = {}) => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say(body), locale, ...extra });
  };
  const understand = (text: string) => JSON.stringify({ mode: "understand", text });

  test("Translate to Russian: the mixed-script text is refused, the strongest link asked once, the good one kept, nothing streamed", async () => {
    calls.length = 0;
    replies = [understand("Кommst du heute Abend auch noch vorbei?"), understand("Ты сегодня вечером тоже зайдёшь?")];
    const streamed: string[] = [];
    const r = await turn("Chunnsch hüt am Abig au no verbi?", "ru", { intent: "translate", onText: (t: string) => streamed.push(t) });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.text, "Ты сегодня вечером тоже зайдёшь?");
    assert.equal(calls.length, 2);
    assert.equal(calls[1]!.model, STRONG, "the second look is pinned to the first-listed link");
    assert.match(calls[1]!.system, /ONLY in Russian/);
    assert.deepEqual(streamed, [], "nothing reached the reader before the guard");
  });

  test("Translate to French, wrong twice: `untranslated`, no answer to store", async () => {
    calls.length = 0;
    replies = [understand("Kommst du heute Abend auch noch vorbei?"), understand("Kommst du heute Abend auch noch vorbei?")];
    const r = await turn("Chunnsch hüt am Abig au no verbi?", "fr", { intent: "translate" });
    assert.equal(r.status, "untranslated");
    assert.equal(calls.length, 2);
  });

  test("Translate to German is not guarded: one call", async () => {
    calls.length = 0;
    replies = [understand("Kommst du heute Abend auch noch vorbei?")];
    const r = await turn("Chunnsch hüt am Abig au no verbi?", "de", { intent: "translate" });
    assert.equal(r.status, "answered");
    assert.equal(calls.length, 1);
  });

  test("«Guten Morn» in a chat reply costs no second call", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "answer", text: "Guten Morn, wie gaht's?" })];
    const r = await turn("How do I say good morning?", "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.match(r.answer.text, /^Guete Morge/);
    assert.equal(calls.length, 1);
  });

  test("leaving: an invented cantonal consent is asked again on the strongest link, with the note", async () => {
    calls.length = 0;
    replies = [
      JSON.stringify({ mode: "answer", text: BAD_SENTENCE }),
      JSON.stringify({ mode: "answer", text: "Das brucht e Verfassigsänderig: s Volk und s Ständemehr müend Ja säge." }),
    ];
    const r = await turn("Could Appenzell become independent from Switzerland?", "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.ok(!/Zustimmig/.test(r.answer.text));
    assert.equal(calls.length, 2);
    assert.equal(calls[1]!.model, STRONG);
    assert.match(calls[1]!.system, /YOUR PREVIOUS ANSWER WAS REFUSED/);
    assert.match(calls[1]!.system, /NO procedure for a canton to secede/);
  });

  test("leaving: invented twice, the invented rule is still never shown", async () => {
    calls.length = 0;
    replies = [JSON.stringify({ mode: "answer", text: BAD_SENTENCE }), JSON.stringify({ mode: "answer", text: BAD_SENTENCE })];
    const r = await turn("Can a canton secede?", "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.ok(!/Zustimmig/.test(r.answer.text));
    assert.equal(r.answer.text, ZURICH_GERMAN.chatExamples?.unsure);
  });
});

describe("the translation guard", () => {
  test("the cases measured live are refused", () => {
    assert.equal(wrongLanguage("Кommst du heute Abend auch noch vorbei?", "ru"), "mixed-script");
    assert.equal(wrongLanguage("Kommst du heute Abend auch noch vorbei?", "ru"), "wrong-script");
    assert.equal(wrongLanguage("Kommst du heute Abend auch noch vorbei?", "fr"), "bridge");
    assert.equal(wrongLanguage("Kommst du heute Abend auch noch vorbei?", "en"), "bridge");
  });
  test("the variety handed back, or the source unchanged, is not a translation", () => {
    assert.equal(wrongLanguage("Chunnsch hüt am Abig au no verbi? Ich bi dihei.", "en"), "variety");
    assert.equal(wrongLanguage("See you later my friend", "fr", "See you later my friend"), "unchanged");
  });
  test("good translations pass, quoted text is the subject and may be anything", () => {
    assert.equal(wrongLanguage("Ты сегодня вечером тоже зайдёшь?", "ru"), null);
    assert.equal(wrongLanguage("Tu passes aussi ce soir ?", "fr"), null);
    assert.equal(wrongLanguage("Are you coming by this evening as well?", "en"), null);
    assert.equal(wrongLanguage("«Chunnsch au no verbi?» значит: ты тоже зайдёшь?", "ru"), null);
    assert.equal(wrongLanguage("Ciao, vieni anche tu stasera?", "it"), null);
  });
  test("the bridge and the variety as targets are never judged here", () => {
    assert.equal(wrongLanguage("Kommst du heute Abend auch noch vorbei?", "de"), null);
    assert.equal(wrongLanguage("Chunnsch hüt au no verbi?", "gsw"), null);
  });
  test("every locale has the not-available sentence, gsw in the house form", () => {
    for (const locale of LOCALES) assert.ok(getDictionary(locale).chat.untranslated.length > 10, locale);
    assert.match(getDictionary("gsw").chat.untranslated, /^D Übersetzig isch i de falsche Sprach/);
    assert.match(getDictionary("de").chat.untranslated, /^Die Übersetzung kam in der falschen Sprache/);
  });
});

describe("a written-standard greeting in the variety reply", () => {
  test("«Guten Morn» and «Guten Morgen» are refused, and repaired to «Guete Morge» with no model call", async () => {
    const { repaired } = await import("./respond.ts");
    for (const text of ["Guten Morn, wie gaht's?", "Guten Morgen! Wie geht es dir?"]) {
      const a = parseAnswer(JSON.stringify({ mode: "answer", text }), ZURICH_GERMAN, "m", { explainInVariety: true });
      assert.equal(a.textClean, false, text);
      const r = repaired(a, ZURICH_GERMAN);
      assert.equal(r.textClean, true, text);
      assert.match(r.text, /^Guete Morge/);
    }
  });
  test("«morn» for tomorrow and «am Morge» are not touched", () => {
    const a = parseAnswer(JSON.stringify({ mode: "answer", text: "Mir gsehnd eus morn am Morge." }), ZURICH_GERMAN, "m", { explainInVariety: true });
    assert.equal(a.textClean, true);
  });
});

describe("civic facts on leaving", () => {
  test("EN, DE, FR, IT, RU phrasings bring the leaving note, which names the amendment and the double majority", () => {
    for (const q of [
      "Could Appenzell secede from Switzerland?",
      "Kann ein Kanton aus der Schweiz austreten? Wäre Unabhängigkeit möglich?",
      "Un canton peut-il faire sécession, l'indépendance est-elle possible ?",
      "Un cantone potrebbe lasciare la Svizzera e diventare indipendente?",
      "Может ли кантон выйти из Швейцарии и стать независимым?",
      "What would a constitutional amendment need?",
    ]) {
      assert.equal(civicHits(q)[0]?.id, "leaving", q);
      const note = civicNote(q);
      assert.match(note, /NO procedure for a canton to secede/);
      assert.match(note, /popular vote AND the majority of the cantons/);
      assert.match(note, /No rule requires the consent or approval of 'affected cantons'/);
      assert.ok(!/veto/i.test(note));
    }
  });
  test("the post-check catches the live sentence and lets a correct answer through", () => {
    assert.equal(inventsCantonConsent(BAD_SENTENCE), true);
    assert.equal(inventsCantonConsent("A canton would need the consent of the cantons."), true);
    assert.equal(inventsCantonConsent("Das brucht e Verfassigsänderig: s Volk und s Ständemehr müend Ja säge."), false);
    assert.equal(inventsCantonConsent("Hüt gaht's mir guet."), false);
  });
});

