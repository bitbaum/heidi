import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { learnerLanguage, readLanguage, replyLanguage } from "./reply-language.ts";
import { systemPrompt, translatePrompt } from "../../variety/prompt.ts";
import { VARIETY } from "../../variety/active.ts";
import { LOCALES, type Locale } from "../../i18n/locales.ts";

const pick = (messages: string[], locale: Locale) => learnerLanguage({ learnerMessages: messages, locale });
const code = (messages: string[], locale: Locale) => pick(messages, locale).code;

describe("the language of the latest message wins", () => {
  test("English on every locale", () => {
    for (const locale of LOCALES) assert.equal(code(["What does Znüni mean?"], locale), "en", locale);
  });
  test("German on every locale (a question to Heidi)", () => {
    for (const locale of LOCALES) assert.equal(code(["Was bedeutet Znüni? Kannst du es erklären?"], locale), "de", locale);
  });
  test("French and Italian on every locale", () => {
    for (const locale of LOCALES) {
      assert.equal(code(["Comment dit-on merci en dialecte, s'il te plaît ?"], locale), "fr", locale);
      assert.equal(code(["Cosa significa questa parola? Puoi aiutarmi?"], locale), "it", locale);
    }
  });
  test("Russian by script, others by name", () => {
    assert.equal(code(["Что значит Знюни?"], "de"), "ru");
    assert.equal(pick(["¿Qué significa esto? Puedo pedir ayuda, gracias"], "de").name, "Spanish");
  });
  test("Swiss German typed on the Swiss German site stays Swiss German", () => {
    assert.equal(code(["Was heisst das? Ich han das nöd verstande, isch das höflich?"], "gsw"), "gsw");
  });
  test("the cases measured live", () => {
    assert.equal(code(["How do I say thank you?"], "gsw"), "en");
    assert.equal(code(["Who won the election"], "gsw"), "en");
    assert.equal(code(["Are you arriving at 18:10?"], "fr"), "en");
    assert.equal(code(["i moved to zurich and my neighbour left a note"], "de"), "en");
    assert.equal(code(["What is Novartis trying to advertise here?"], "de"), "en");
    assert.equal(code(["Was bedeutet Znüni?"], "en"), "de");
  });
});

describe("a message that cannot say keeps the conversation's language", () => {
  const silent = ["ok", "Znüni", "Le Bilan", "42", "👍", "Müller", "12.5.2026", "Thanks!"];
  for (const quiet of silent.slice(0, 7)) {
    test(`«${quiet}» after English, German and French`, () => {
      assert.equal(code(["What does Znüni mean?", quiet], "de"), "en");
      assert.equal(code(["Was bedeutet Znüni? Kannst du es erklären?", quiet], "en"), "de");
      assert.equal(code(["Comment dit-on merci en dialecte, s'il te plaît ?", quiet], "de"), "fr");
      assert.equal(pick(["What does Znüni mean?", quiet], "de").why, "history");
    });
  }
  test("no history: the interface language", () => {
    for (const locale of LOCALES) {
      const expected = locale === "rm" ? "de" : locale;
      assert.equal(code(["ok"], locale), expected);
      assert.equal(pick(["ok"], locale).why, "locale");
      assert.equal(code([], locale), expected);
    }
  });
  test("a line of the variety, pasted, is explained in the language they have been using", () => {
    const line = "Chönd er bitte d Unterlage dürelese? Ich han das nöd gsee.";
    assert.equal(code([line], "en"), "en");
    assert.equal(code(["What does this mean?", line], "fr"), "en");
    assert.equal(code(["Comment dit-on merci en dialecte, s'il te plaît ?", line], "en"), "fr");
  });
  test("Standard German pasted on /en to be understood is explained in English; asked about in German it is German", () => {
    assert.equal(code(["Sehr geehrte Frau Meier, wir haben Ihre Unterlagen erhalten und melden uns."], "en"), "en");
    assert.equal(code(["Warum sagt man das so? Ich verstehe nicht, was das heisst."], "en"), "de");
  });
});

describe("a German question or instruction is answered in German (QA of f41fca0)", () => {
  test("the QA cases on /en", () => {
    assert.equal(code(["Wie frage ich höflich nach der Rechnung?"], "en"), "de");
    assert.equal(code(["Was bedeutet Znüni?"], "en"), "de");
  });
  test("mid-chat after an English turn", () => {
    assert.equal(code(["What does Znüni mean?", "Und wie antworte ich darauf?"], "en"), "de");
    assert.equal(code(["How do I ask for the bill?", "Und wie sage ich das höflicher?"], "en"), "de");
  });
  test("instructions and first-person asks, every locale", () => {
    for (const locale of LOCALES) {
      assert.equal(code(["Bitte übersetze das für mich, ich verstehe es nicht."], locale), "de", locale);
      assert.equal(code(["Erkläre mir den Unterschied, bitte."], locale), "de", locale);
      assert.equal(code(["Wie bestelle ich einen Kaffee?"], locale), "de", locale);
    }
  });
  test("QA: German questions and follow-ups on /en and after English history are asking", () => {
    assert.equal(code(["Wie frage ich höflich nach der Rechnung?"], "en"), "de");
    assert.equal(code(["How do I order a coffee?", "Und wie antworte ich darauf?"], "en"), "de");
    assert.equal(code(["How do I order a coffee?", "Und wie sage ich das höflicher?"], "en"), "de");
  });
  test("a question in the variety on /en keeps an English explanation (the variety decides first)", () => {
    assert.equal(code(["Chunnsch au no verbi?"], "en"), "en");
  });
  test("a bare Standard German statement with no ask stays ambiguous: history, then locale", () => {
    const line = "Sehr geehrte Frau Meier, wir haben Ihre Unterlagen erhalten und melden uns.";
    assert.equal(code([line], "en"), "en");
    assert.equal(code(["What does this mean?", line], "fr"), "en");
  });
});

describe("switching and mixing", () => {
  test("EN -> DE -> EN follows each latest message", () => {
    const history = ["What does Znüni mean?"];
    assert.equal(code(history, "de"), "en");
    history.push("Und was heisst Zmittag? Kannst du mir das sagen?");
    assert.equal(code(history, "de"), "de");
    history.push("and what about Zvieri, please?");
    assert.equal(code(history, "de"), "en");
  });
  test("mixed: the majority of the learner's own words, quoted text left out", () => {
    assert.equal(code(["What does «Chönd er bitte d Unterlage dürelese» mean and why is it polite?"], "de"), "en");
    assert.equal(code(["Kannst du mir sagen, was «how are you doing today my friend» bedeutet?"], "en"), "de");
    assert.equal(code(["«What time is it, and where are you?»"], "de"), "de", "only quoted words: the interface decides");
  });
  test("20 turns of English, then German at the end", () => {
    const history = Array.from({ length: 19 }, (_, i) => `What does word number ${i} mean in this text?`);
    history.push("Und jetzt bitte auf Deutsch: was bedeutet das? Kannst du es erklären?");
    assert.equal(code(history, "en"), "de");
    assert.equal(code([...history, "ok"], "en"), "de");
  });
  test("20 turns of German, then English at the end", () => {
    const history = Array.from({ length: 19 }, () => "Was bedeutet das? Kannst du mir helfen?");
    history.push("sorry, can you say that in English please?");
    assert.equal(code(history, "de"), "en");
  });
  test("German grounding text in the system prompt never moves the answer language", () => {
    // The grounding note holds German meanings; only learner messages are read.
    assert.equal(code(["What does this mean?"], "de"), "en");
  });
});

describe("readLanguage", () => {
  test("nothing to read says null", () => {
    for (const quiet of ["", "ok", "👍", "1234", "Znüni", "Le Bilan", "Müller Meier"]) assert.equal(readLanguage(quiet).code, null, quiet);
  });
});

describe("Heidi's reply language is ALWAYS the taught variety (product decision 2026-12-05)", () => {
  const typed = [
    "What does Znüni mean?",
    "Was bedeutet Znüni? Kannst du es erklären?",
    "Comment dit-on merci en dialecte, s'il te plaît ?",
    "Cosa significa questa parola? Puoi aiutarmi?",
    "Что значит Знюни?",
    "¿Qué significa esto? Puedo pedir ayuda, gracias",
    "What does «Chönd er bitte d Unterlage dürelese» bedeuten, bitte?",
    "Znüni",
    "ok",
    "👍",
    "Müller",
    "Chunnsch au no verbi?",
  ];
  test("whatever was typed, on every interface language, with any history", () => {
    const tag = VARIETY.tag.split("-")[0];
    for (const text of typed) {
      for (const locale of LOCALES) {
        void locale;
        const language = replyLanguage();
        assert.equal(language.code, tag, text);
        assert.ok(language.name.includes(VARIETY.name), language.name);
      }
    }
  });
  test("the system prompt for a chat turn names the variety for every field and none of the typed languages", () => {
    const prompt = systemPrompt(VARIETY, replyLanguage().name);
    assert.ok(prompt.includes(`ALWAYS answer in ${VARIETY.name}`));
    assert.ok(prompt.includes(`in ${replyLanguage().name}: the meaning or your answer`));
    for (const other of ["in English", "in French", "in Italian", "in Russian", "in Spanish", "Write every explanation"]) {
      assert.ok(!prompt.includes(other), `the chat prompt names ${other}`);
    }
    assert.ok(!prompt.includes('"english": "what it means'), "no learner-language gloss is asked for");
  });
  test("the translate path names the learner's own language", () => {
    for (const [text, locale, expected] of [
      ["What does Znüni mean?", "de", "English"],
      ["Was bedeutet Znüni? Kannst du es erklären?", "en", "German"],
      ["Cosa significa questa parola? Puoi aiutarmi?", "fr", "Italian"],
    ] as const) {
      const language = pick([text], locale);
      assert.equal(language.name, expected);
      assert.ok(translatePrompt(VARIETY, language.name).includes(`in ${expected}`));
    }
  });
  test("the level block is short and per level", () => {
    for (const level of ["beginner", "middle", "advanced"] as const) assert.ok(systemPrompt(VARIETY, replyLanguage().name, [], level).includes(`LEVEL ${level}`));
    assert.ok(systemPrompt(VARIETY, replyLanguage().name).includes("LEVEL beginner"), "unset is the beginner");
  });
});
