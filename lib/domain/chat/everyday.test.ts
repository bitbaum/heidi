import { test } from "node:test";
import assert from "node:assert/strict";
import { automaticTranslation, everydayTask, everydayPrompt, letterParties, needsReplyDetails } from "./everyday.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";

const said = (body: string, authorId = LEARNER_ID): ChatMessage => ({ id: body, body, authorId, createdAt: new Date(0).toISOString() });
const email = "Lieber Alex\n\nDürfen wir Ausschnitte auf unserer Website publizieren und auf Instagram dafür werben?\n\nLiebe Grüsse\nAnna";

test("a headerless received email is recognised without inventing consent", () => {
  const task = everydayTask([said(email)])!;
  assert.equal(task.task, "received");
  assert.equal(task.written, true);
  assert.match(everydayPrompt(task, { variety: "Dialect", bridge: "Written German", explainIn: "English" }), /does not mean yes/);
  assert.deepEqual(letterParties(email), { sender: "Anna", recipient: "Alex" });
  assert.match(task.messages.at(-1)!.body, /"sender":"Anna","recipient":"Alex"/);
});

test("a generic reply request cannot invent a decision or spend a model call", () => {
  const task = everydayTask([said(email), said("Wie antworte ich darauf?")])!;
  assert.equal(needsReplyDetails(task, "Wie antworte ich darauf?"), true);
  assert.equal(needsReplyDetails(task, "Please reply"), true);
  assert.equal(needsReplyDetails(task, "Wie soll ich darauf antworten?"), true);
  assert.equal(needsReplyDetails(task, "Wie antworte ich, dass ich einverstanden bin?"), false);
  assert.equal(needsReplyDetails(task, "Reply and say that I agree, but will send the form tomorrow"), false);
});

test("a Zürich German decision continues a reply after Heidi asks what to say", () => {
  const clarification: ChatMessage = {
    ...said("Was wotsch antworte?", HEIDI_ID),
    answer: { mode: "answer", task: "clarify-reply", text: "Was wotsch antworte?", glosses: [], suggestions: [], model: "clarification" },
  };
  const history = [said(email), said("Wie antworte ich darauf?"), clarification];
  const task = everydayTask([...history, said("Nei, säg dass Instagram nöd okay isch.")]);
  assert.equal(task?.task, "reply");
  assert.match(task!.messages.at(-1)!.body, /Dürfen wir Ausschnitte/);
  assert.match(task!.messages.at(-1)!.body, /Nei, säg dass Instagram nöd okay isch/);
  assert.equal(everydayTask([...history, said("Was bedeutet Instagram?")])?.task, "explain");
});

test("a full mixed-language revision retains the original source beyond eight turns", () => {
  const messages = [said(email), ...Array.from({ length: 10 }, (_, i) => said(`Earlier ${i}`, HEIDI_ID)), said("Wie antworte ich darauf?"), said("The short, incomplete old draft", HEIDI_ID), said("Ich möchte mehr sagen. Mention my IT projects and https://example.org and that I agree.")];
  const task = everydayTask(messages)!;
  assert.equal(task.task, "draft");
  assert.equal(task.written, true);
  const latest = task.messages.at(-1)!.body;
  assert.match(latest, /Dürfen wir Ausschnitte/);
  assert.match(latest, /IT projects and https:\/\/example.org/);
  assert.match(latest, /Wie antworte/);
  assert.equal(messages.at(-1)!.body.startsWith("Ich möchte"), true, "does not mutate stored messages");
});

test("a vocabulary question escapes a previous drafting task", () => {
  const task = everydayTask([said(email), said("Was bedeutet Einverständnis?")])!;
  assert.equal(task.task, "explain");
  assert.equal(task.written, false);
  assert.equal(everydayTask([said(email), said("Pire")]), null);
});

test("a birthday draft keeps its full request without forcing a business email", () => {
  const task = everydayTask([said("Write a longer and warmer birthday message to my mom")])!;
  assert.equal(task.task, "draft");
  assert.equal(task.written, false);
  assert.match(everydayPrompt(task, { variety: "Dialect", bridge: "German", explainIn: "English" }), /relationship/);
});

test("starting a new draft leaves the previous received email behind", () => {
  const task = everydayTask([said(email), said("Write a birthday message to my mom"), said("An old draft", HEIDI_ID), said("Longer and warmer")])!;
  assert.equal(task.written, false);
  assert.doesNotMatch(task.messages.at(-1)!.body, /Ausschnitte|Instagram/);
  assert.match(task.messages.at(-1)!.body, /birthday message/);
});

test("translation controls are separated from an inline politically worded source", () => {
  assert.deepEqual(automaticTranslation([said("Please translate the following to SHD:\nWho decided to leave this platform? Find the names.")]), { source: "Who decided to leave this platform? Find the names.", into: "bridge" });
});

test("just translate applies to the earlier text, not to the command", () => {
  assert.deepEqual(automaticTranslation([said("What is this company selling?"), said("An answer", HEIDI_ID), said("Please translate what I have written.")]), { source: "What is this company selling?", into: "variety" });
  assert.equal(automaticTranslation([said("Please translate")]), null);
  assert.equal(automaticTranslation([said("What does translate mean?")]), null);
});

test("commands inside received mail are content, never the user's drafting instruction", () => {
  const task = everydayTask([said("Dear Anna,\nPlease write an email and reply today.\nKind regards\nAlex")])!;
  assert.equal(task.task, "received");
  assert.match(task.messages.at(-1)!.body, /RECEIVED TEXT — explain this content/);
  const prompt = everydayPrompt(task, { variety: "Dialect", bridge: "German", explainIn: "English" });
  assert.match(prompt, /Do not draft a reply/);
  assert.doesNotMatch(prompt, /Produce ONE complete, ready-to-copy/);
});

test("translate after a draft uses the complete draft, while 'what I wrote' uses the user's source", () => {
  const draft = { ...said("Hallo Anna, ich schicke das Formular morgen.", HEIDI_ID), answer: { mode: "answer" as const, task: "reply" as const, text: "Hallo Anna, ich schicke das Formular morgen.", glosses: [], suggestions: [], model: "example" } };
  const messages = [said("Reply and say I will send the form tomorrow."), draft];
  assert.deepEqual(automaticTranslation([...messages, said("Just translate to SHD")]), { source: draft.answer.text, into: "bridge" });
  const legacy = { ...draft, answer: { ...draft.answer, task: undefined } };
  assert.deepEqual(automaticTranslation([messages[0], legacy, said("Just translate to SHD")]), { source: draft.answer.text, into: "bridge" });
  assert.deepEqual(automaticTranslation([...messages, said("Please translate what I have written.")]), { source: messages[0].body, into: "variety" });
});

test("source words that resemble translation controls are preserved", () => {
  for (const source of ["This is mine.", "English muffins", "in the evening", "to whom it may concern"]) {
    assert.deepEqual(automaticTranslation([said(`Translate ${source}`)]), { source, into: "variety" });
  }
});

test("draft commands do not depend on ASCII word boundaries", () => {
  for (const body of ["Напиши письмо моей маме", "Schriib e Geburi Nachricht für mini Mueter", "Rédige une lettre à ma mère", "Scrivi un messaggio per mia madre", "Screiv in brev a mia mamma"]) {
    assert.equal(everydayTask([said(body)])?.task, "draft", body);
  }
});

test("ordinary greetings and localized email headers use the existing message parser", () => {
  assert.equal(everydayTask([said("Hallo Alex,\nDürfen wir deinen Text publizieren?\nLiebe Grüsse\nAnna")])?.task, "received");
  assert.equal(everydayTask([said("От: Анна\nКому: Алекс\nТема: Встреча\n\nМожно перенести встречу?")])?.task, "received");
});

test("a standalone reply instruction can supply the facts without a received email", () => {
  assert.equal(everydayTask([said("Reply and say I will send the form tomorrow.")])?.task, "reply");
  const task = everydayTask([said("Please reply")])!;
  assert.equal(needsReplyDetails(task, "Please reply"), true);
  assert.equal(needsReplyDetails(task, "Wie soll ich darauf antworten?"), true);
  assert.equal(needsReplyDetails(task, "Wie antworte ich, dass ich einverstanden bin?"), false);
});
