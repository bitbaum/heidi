import { test } from "node:test";
import assert from "node:assert/strict";
import { asksFirst, everydayPrompt, everydayTask, isBareText, isOccasionRequest, withoutPlaceholders, bareTextTask, isStillTheirs } from "./everyday.ts";
import { inAreaForms } from "./area-forms.ts";
import { decodeAnswer } from "./answer.ts";
import { HEIDI_ID, LEARNER_ID, type Answer, type ChatMessage } from "./types.ts";
import { getDictionary } from "../../i18n/index.ts";
import { LOCALES } from "../../i18n/locales.ts";

/** A draft is a conversation: she asks, the answer goes into the same message (2027-01-02). */
const said = (body: string): ChatMessage => ({ id: body, body, authorId: LEARNER_ID, createdAt: new Date(0).toISOString() });
const heidi = (answer: Partial<Answer>): ChatMessage => ({
  ...said(answer.text ?? ""),
  authorId: HEIDI_ID,
  answer: { mode: "answer", text: "", glosses: [], suggestions: [], model: "example", ...answer },
});
const drafted = [said("Write an email to my boss, happy new year"), heidi({ task: "draft", text: "Hello,\nHappy New Year!", note: "It is short and friendly. What is her name?" })];

test("the holiday card is a request, in every language", () => {
  for (const locale of LOCALES) {
    const { prompt, names } = getDictionary(locale).chat.occasion;
    const pressed = prompt.replace("{name}", names.newYear);
    assert.equal(isOccasionRequest(pressed), true, locale);
    assert.equal(everydayTask([said(pressed)])?.task, "draft", locale);
    const next = everydayTask([said(pressed), heidi({ task: "clarify-reply", text: "?" }), said("Nora. Lisbon, the three of us.")]);
    assert.equal(next?.task, "draft", locale);
  }
  assert.equal(isOccasionRequest("Help me move house"), false);
});

test("a short answer to the question under a draft changes that draft", () => {
  const next = everydayTask([...drafted, said("Sarah")]);
  assert.equal(next?.task, "draft");
  assert.match(next!.previousDraft ?? "", /Happy New Year/);
});

test("thanks, a question and a new long text are not details of the draft", () => {
  for (const body of ["Danke!", "спасибо", "Where is the station?", "I walked along the lake today. ".repeat(9)]) assert.equal(everydayTask([...drafted, said(body)]), null, body);
  const noQuestion = [drafted[0]!, heidi({ task: "draft", text: "Hello", note: "Short and friendly." })];
  assert.equal(everydayTask([...noQuestion, said("Sarah")]), null, "a word alone is looked up");
  assert.equal(everydayTask([...noQuestion, said("His name is Tom")])?.task, "draft");
});

test("every draft keeps the message apart from what is said about it", () => {
  const prompt = everydayPrompt(everydayTask([drafted[0]!])!, { variety: "Dialect", bridge: "German", explainIn: "Russian" });
  assert.match(prompt, /WHOLE message in "text", in German only/);
  assert.match(prompt, /In "note", in Russian only/);
  assert.equal(asksFirst({ clarify: true }), true);
  assert.equal(asksFirst({ clarify: "true" }), false);
});

test("a text with no instruction is told from a question, a request and a letter", () => {
  const text = "I moved here in spring and I knew nobody. Then you showed me the lake and the small café by the bridge. I never thanked you for that.";
  assert.equal(isBareText(text), true);
  assert.equal(isBareText(`${text} What do you think?`), false);
  assert.equal(isBareText(`Please make this shorter. ${text}`), false);
  assert.equal(isBareText(`Dear Anna\n${text}\nBest regards\nAlex`), false);
  assert.equal(isBareText("Chunnsch au no verbi?"), false);
});

test("a message can be asked for in Valais German, and is given the forms recorded there", () => {
  for (const body of ["Schreib eine Nachricht auf Walliserdeutsch an Nora", "Write a message in Wallis Deutsch to Nora", "Schreib die Nachricht so, wie jemand aus dem Wallis schreibt", "Напиши сообщение на валлисском диалекте"]) {
    const task = everydayTask([said(body)]);
    assert.equal(task?.outputLanguage?.area, "wallisertitsch", body);
    assert.match(everydayPrompt(task!, { variety: "Dialect", bridge: "German", explainIn: "English" }), /wir: wier/);
  }
  assert.equal(everydayTask([...drafted, said("make it in Wallisertitsch")])?.outputLanguage?.area, "wallisertitsch");
  assert.equal(everydayTask([said("Write a message to my friend in the Wallis")])?.outputLanguage, undefined);
});

test("a detail keeps the email an email, in the language it was asked in", () => {
  const next = everydayTask([said("Schreib eine E-Mail an meinen Chef auf Englisch"), heidi({ task: "draft", text: "Hello", note: "Kurz und freundlich." }), said("Er heisst Tom")]);
  assert.equal(next?.outputLanguage?.code, "en");
  assert.equal(next?.written, true);
});

test("words of other areas are put into the area's own, and «mir» is left alone", () => {
  assert.equal(inAreaForms("Es tuet mir leid. Wämmer öppis trinke?", "wallisertitsch"), "Es tuet mir leid. Wämmer appas trinke?");
});

test("what is said under a draft survives storage and the wire; commentary elsewhere does not", () => {
  const stored = { mode: "answer", text: "Hello Tom", note: "Short and friendly. Is Tom his first name?", glosses: [], suggestions: [], model: "example" };
  assert.match(decodeAnswer({ ...stored, task: "draft" })?.note ?? "", /first name\?$/);
  assert.equal(decodeAnswer(stored)?.note, undefined);
});

test("a gap in brackets is not ready to send", () => {
  assert.equal(withoutPlaceholders("Hi [Boss's Name],\n\nHappy New Year!\n\nBest regards,\n[Your Name]", []), "Hi,\n\nHappy New Year!\n\nBest regards,");
  assert.equal(withoutPlaceholders("Seat [Row A]", ["Say that I have seat [Row A]"]), "Seat [Row A]");
});

test("a bare text stays in its own language until the offer is taken", () => {
  const text = "I said yes to that job because I was scared, and I told everyone it was for us. It was the worst winter of my life, and you are like the first warm day.";
  assert.equal(bareTextTask([said(text)]).outputLanguage?.code, "en");
  const after = [said(text), heidi({ task: "draft", text, note: "Ready. Shall I write it in dialect?", unasked: true })];
  assert.equal(everydayTask([...after, said("make it shorter")])?.outputLanguage?.code, "en");
  for (const yes of ["Yes", "Yes please", "Ja, bitte", "in Zurich German please"]) {
    const next = everydayTask([...after, said(yes)]);
    assert.equal(next?.task, "draft", yes);
    assert.equal(next?.outputLanguage, undefined, yes);
  }
  assert.equal(everydayTask([...after, said("auf Walliserdeutsch")])?.outputLanguage?.area, "wallisertitsch");
});

test("an answer to the writer is not their message", () => {
  const text = "I said yes to that job because I was scared, and I told everybody it was for us. It was the worst winter of my life. You are like the first warm day of the year and that office was like a lift stuck between two floors.";
  assert.equal(isStillTheirs("I hear how hard that winter was for you. You felt trapped in a job. I'm here to listen, like the first warm day of the year.", text), false);
  assert.equal(isStillTheirs("You are like the first warm day of the year. That office was a lift stuck between two floors. I said yes because I was scared and told everybody it was for us. It was the worst winter of my life.", text), true);
});

test("into another area's dialect it is written anew, not copied from the taught one", () => {
  const plain = "I said yes to that job because I was scared, and it was the worst winter of my life.";
  const next = everydayTask([said(plain), heidi({ task: "draft", text: plain, note: "Shall I?", unasked: true }), said("Yes"), heidi({ task: "draft", text: "Hoi Nora", note: "Is the tone right?" }), said("auf Walliserdeutsch")]);
  assert.equal(next?.previousDraft, plain);
  assert.ok(next?.messages.every((m) => m.authorId !== HEIDI_ID));
});

test("«first in English», right after she wrote something, is that text in English", () => {
  const line = heidi({ mode: "produce", text: "Так это говорят.", dialect: "Ich han di gern." });
  for (const body of ["Можем это более атмосферный. Давайте сначала в английском.", "Давайте сначала в английском", "First in English please", "Zuerst auf Englisch bitte.", "D'abord en anglais"]) {
    for (const before of [line, drafted[1]!]) {
      const next = everydayTask([drafted[0]!, before, said(body)]);
      assert.equal(next?.task, "draft", body);
      assert.equal(next?.outputLanguage?.code, "en", body);
      assert.ok(next?.previousDraft, body);
    }
  }
});

test("a sentence that only mentions a language is no request for one", () => {
  const line = heidi({ mode: "produce", text: "So.", dialect: "Hoi zäme" });
  for (const body of ["I work in English all day", "Ich arbeite auf Englisch"]) assert.equal(everydayTask([said("Hallo zusammen"), line, said(body)]), null, body);
});
