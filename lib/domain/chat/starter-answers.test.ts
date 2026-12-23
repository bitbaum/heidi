import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { getDictionary } from "../../i18n/index.ts";
import { answerOrRecall, forgetStarters, starterKey } from "./starter-answers.ts";
import { soloThread } from "./thread.ts";
import { LEARNER_ID, type Answer } from "./types.ts";

const EXAMPLE = getDictionary("en").chat.examples[0].text;
const ask = (body: string, more: object = {}) => ({
  thread: soloThread(),
  messages: [{ id: "1", authorId: LEARNER_ID, body, createdAt: "2026-12-23T10:00:00.000Z" }],
  locale: "en" as const,
  pass: "free" as const,
  ...more,
});
const answer = (more: Partial<Answer> = {}): Answer => ({ mode: "understand", text: "It means …", glosses: [], suggestions: [], model: "groq/openai/gpt-oss-120b", ...more });

/** A model that counts how often it was asked. */
function model(say: Answer) {
  const m = { asked: 0, respond: async () => ((m.asked += 1), { status: "answered" as const, answer: say }) };
  return m;
}

beforeEach(forgetStarters);

test("our own example line is asked once and served from memory for a day", async () => {
  const m = model(answer());
  let now = 0;
  const first = await answerOrRecall(ask(EXAMPLE), m.respond, () => now);
  assert.deepEqual(await answerOrRecall(ask(EXAMPLE), m.respond, () => now), first);
  assert.equal(m.asked, 1);
  now = 25 * 60 * 60_000;
  await answerOrRecall(ask(EXAMPLE), m.respond, () => now);
  assert.equal(m.asked, 2);
});

test("nothing a person typed is ever kept", async () => {
  const m = model(answer());
  for (let i = 0; i < 2; i++) await answerOrRecall(ask("Chunnsch morn au?"), m.respond);
  assert.equal(m.asked, 2);
});

test("a turn that is about somebody, or paid for, always goes to the models", () => {
  assert.ok(starterKey(ask(EXAMPLE)));
  for (const more of [{ learner: { reasons: [] } }, { byok: { key: "x" } }, { pass: "plus" as const }, { prefer: "m" }, { converse: true }, { pictures: ["data:"] }]) {
    assert.equal(starterKey(ask(EXAMPLE, more)), null, JSON.stringify(more));
  }
});

test("another setting is another answer", () => {
  assert.notEqual(starterKey(ask(EXAMPLE, { intent: "talk" })), starterKey(ask(EXAMPLE, { intent: "translate" })));
});

test("a refused form or the last-resort model's answer is not kept", async () => {
  for (const bad of [answer({ dialectClean: false }), answer({ textClean: false }), answer({ model: "openrouter/openrouter/free" })]) {
    const m = model(bad);
    for (let i = 0; i < 2; i++) await answerOrRecall(ask(EXAMPLE), m.respond);
    assert.equal(m.asked, 2, JSON.stringify(bad));
  }
});
