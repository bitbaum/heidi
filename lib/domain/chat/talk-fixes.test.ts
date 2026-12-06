import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { VARIETY } from "../../variety/active.ts";
import { check } from "../../variety/check.ts";
import { checkExplanation, parseAnswer } from "./parse.ts";
import { asksBack, followUp, talkSeed, talkShape, withFollowUp, TALK_FIELDS } from "./talk.ts";
import { CHAT_LEVELS } from "./level.ts";
import { HEIDI_ID, LEARNER_ID, type Answer, type ChatMessage } from "./types.ts";

/**
 * «Talk with Heidi», as QA found it on 2026-12-06 (live 8aae1f0):
 *
 *   turn 1  «Der Lernende fragt, ob sein Satz "Ich ha hüt en Kafi trinkt"
 *           korrekt isch. neutral — Der Lernende ist höflich und fragt um
 *           Bestätigung.» with Neutral / Warmer / Simpler cards to send
 *   turn 2  a «send this» rewrite, «I gang morn i d Stadt», and no question
 *
 * Both are the full answer format arriving where a conversation was asked
 * for. These hold the Talk answer to one shape, by code, and to a question at
 * its end. Deterministic: a fake `complete`, no live model.
 */

const SAID = "Guete Morge! Ich ha hüt en Kafi trinkt. Isch das richtig?";
const META = 'Der Lernende fragt, ob sein Satz "Ich ha hüt en Kafi trinkt" korrekt isch.';
const TONE_NOTE = "Der Lernende ist höflich und fragt um Bestätigung.";

/** Turn 1 as the model wrote it: the learner's line decoded, a tone note, three rewordings. */
const TURN_1 = JSON.stringify({
  mode: "understand",
  text: META,
  tone: "neutral",
  toneNote: TONE_NOTE,
  note: "The learner made a small mistake.",
  glosses: [{ form: "Kafi", standard: "Kaffee", english: "coffee", rule: "" }],
  suggestions: [
    { label: "neutral", text: "Ja, das isch richtig.", english: "Yes, that is right." },
    { label: "warmer", text: "Ja, super gmacht!", english: "Yes, well done!" },
    { label: "simpler", text: "Ja, stimmt.", english: "Yes, right." },
  ],
  next: ["shorter", "formal"],
  corrections: [{ said: "trinkt", better: "trunke", means: "getrunken" }],
});

/** The same turn with everything in the one field a Talk answer does have. */
const TURN_1_IN_TEXT = JSON.stringify({ mode: "answer", text: `${META} neutral — ${TONE_NOTE}` });

/** Turn 2: a rewrite to send, and nothing said. */
const TURN_2 = JSON.stringify({ mode: "produce", text: "", dialect: "I gang morn i d Stadt" });

const LEAKS = /Der Lernende|Die Lernende|The learner|neutral\s*[—–-]|höflich|Bestätigung/i;

/** Everything of an answer the page can draw, as one string: the reply and every field under it. */
function drawn(a: Answer): string {
  return [
    a.text,
    a.dialect ?? "",
    a.toneNote ?? "",
    a.tone ?? "",
    a.note ?? "",
    ...a.glosses.flatMap((g) => [g.form, g.standard, g.english]),
    ...a.suggestions.flatMap((s) => [s.label, s.text, s.english]),
    ...(a.next ?? []).map(String),
    ...(a.replies ?? []),
  ].join("\n");
}

const learner = (body: string, id = "1"): ChatMessage => ({ id, authorId: LEARNER_ID, body, createdAt: "2026-12-06T07:00:00.000Z" });
const heidi = (text: string, id = "2"): ChatMessage => ({ id, authorId: HEIDI_ID, body: text, createdAt: "2026-12-06T07:00:05.000Z" });
const parsed = (raw: string) => parseAnswer(raw, VARIETY, "m", { explainInVariety: true });

describe("the Talk shape", () => {
  test("the answer format's other fields are not part of a Talk answer, whatever the model sent", () => {
    for (const raw of [TURN_1, TURN_1_IN_TEXT, TURN_2]) {
      const a = talkShape(parsed(raw), VARIETY, SAID);
      assert.deepEqual(
        Object.keys(a).filter((k) => !(TALK_FIELDS as readonly string[]).includes(k)),
        [],
        "a field outside the Talk shape",
      );
      assert.equal(a.mode, "answer");
      assert.deepEqual(a.glosses, []);
      assert.deepEqual(a.suggestions, []);
      assert.doesNotMatch(drawn(a), LEAKS);
    }
  });

  test("turn 1: the description of the learner is gone, the fix is said and kept", () => {
    const a = talkShape(parsed(TURN_1), VARIETY, SAID);
    assert.equal(a.text, "Mer seit: «trunke».");
    assert.deepEqual(a.corrections, [{ said: "trinkt", better: "trunke", means: "getrunken" }]);
  });

  test("the same description written into the reply itself is cut, sentence by sentence", () => {
    const a = talkShape(parsed(TURN_1_IN_TEXT), VARIETY, SAID);
    assert.equal(a.text, VARIETY.talk!.heard);
    const kept = talkShape(parsed(JSON.stringify({ mode: "answer", text: `Guete Morge! ${META} Was machsch hüt?` })), VARIETY, SAID);
    assert.equal(kept.text, "Guete Morge! Was machsch hüt?");
  });

  test("turn 2: a rewrite becomes a fix Heidi says, not a card to send", () => {
    const a = talkShape(parsed(TURN_2), VARIETY, "Ich gehe morgen in die Stadt");
    assert.equal(a.text, "Mer seit: «I gang morn i d Stadt».");
    assert.equal(a.dialect, undefined);
  });

  test("a rewrite the gate refused, or one that is what they wrote, is not said as a fix", () => {
    const refused = talkShape(parsed(JSON.stringify({ mode: "produce", text: "", dialect: "Ich gehe morgen nicht" })), VARIETY, "x");
    assert.equal(refused.text, VARIETY.talk!.heard);
    const echo = talkShape(parsed(JSON.stringify({ mode: "produce", text: "", dialect: "I gang morn i d Stadt." })), VARIETY, "I gang morn i d Stadt");
    assert.equal(echo.text, VARIETY.talk!.heard);
  });

  test("an ordinary Talk reply is left as it is", () => {
    const text = "Mer seit: «Ich gang hüt is Kino.» Schön! Was für en Film luegsch?";
    assert.equal(talkShape(parsed(JSON.stringify({ mode: "answer", text })), VARIETY, "Ich gehe hüt is Kino").text, text);
  });
});

describe("every Talk reply ends with a question", () => {
  const thread = [learner(SAID)];
  const shaped = (raw: string, said = SAID) => talkShape(parsed(raw), VARIETY, said);

  test("asksBack: a question where the reply ends; a quoted one is the learner's own sentence", () => {
    assert.equal(asksBack("Schön! Was machsch hüt?"), true);
    assert.equal(asksBack("Was machsch hüt? Verzell!"), true);
    assert.equal(asksBack("Wie gaht's dir? 😊"), true);
    assert.equal(asksBack("Mer seit: «Isch das richtig?» Guet gmacht."), false);
    assert.equal(asksBack("Was machsch hüt? Ich bi dihei. Ich choche. Ich lise."), false);
    assert.equal(asksBack("I gang morn i d Stadt."), false);
    assert.equal(asksBack(""), false);
  });

  test("a reply with a question is not touched", () => {
    const a = shaped(JSON.stringify({ mode: "answer", text: "Schön! Was für en Film luegsch?" }));
    assert.equal(withFollowUp(a, { pack: VARIETY, level: "beginner", messages: thread }), a);
  });

  test("a reply without one, a rewrite and a description all get one of the pack's questions, at the level", () => {
    for (const level of CHAT_LEVELS) {
      for (const raw of [JSON.stringify({ mode: "answer", text: "Das isch schön" }), TURN_1, TURN_1_IN_TEXT, TURN_2]) {
        const a = withFollowUp(shaped(raw), { pack: VARIETY, level, messages: thread });
        assert.match(a.text, /\?$/);
        assert.equal(asksBack(a.text), true);
        assert.ok(VARIETY.talk!.followUps[level].some((q) => a.text.endsWith(q)), a.text);
        assert.doesNotMatch(drawn(a), LEAKS);
        assert.deepEqual(Object.keys(a).filter((k) => !(TALK_FIELDS as readonly string[]).includes(k)), []);
      }
    }
  });

  test("the sentence before the question is closed, and the text is judged again", () => {
    const a = withFollowUp(shaped(JSON.stringify({ mode: "answer", text: "Das isch schön" })), { pack: VARIETY, level: "beginner", messages: thread });
    assert.match(a.text, /^Das isch schön\. \S/);
    assert.equal(a.textClean, true);
  });

  test("repeatable for one conversation, different for another, and not a question Heidi already asked", () => {
    const pick = (messages: ChatMessage[]) => followUp(VARIETY, "beginner", talkSeed(messages), messages.filter((m) => m.authorId === HEIDI_ID).map((m) => m.body));
    assert.equal(pick(thread), pick([learner(SAID)]));
    const picks = new Set(["a", "b", "c", "d", "e", "f", "g", "h"].map((body) => pick([learner(body)])));
    assert.ok(picks.size > 1, "one question for every conversation");
    const first = pick(thread)!;
    const second = pick([...thread, heidi(`Aha. ${first}`), learner("Ich schaffe.", "3")]);
    assert.notEqual(second, first);
    // Heidi's turns do not move the seed: the same learner messages, the same pick.
    assert.equal(talkSeed([...thread, heidi("x")]), talkSeed(thread));
  });

  test("every line the pack gives Talk is a question in the variety that passes its own gate", () => {
    const talk = VARIETY.talk!;
    for (const level of CHAT_LEVELS) {
      assert.ok(talk.followUps[level].length >= 3, level);
      for (const q of talk.followUps[level]) {
        assert.match(q, /\?$/);
        assert.ok(q.length <= 60, q);
        assert.equal(check(q, VARIETY).ok, true, q);
        assert.equal(checkExplanation(q, VARIETY).ok, true, q);
      }
    }
    for (const line of [talk.heard, talk.fix.replace("{line}", "Ich gang hüt is Kino")]) assert.equal(checkExplanation(line, VARIETY).ok, true, line);
  });
});

describe("a Talk turn, end to end, with the answers QA saw", () => {
  const calls: { system: string }[] = [];
  let replies: string[] = [];
  let streamed = 0;
  const link = (model: string) => ({ provider: { id: "groq", baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");
  let soloThread: typeof import("./thread.ts").soloThread;

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("strong/model-a"), link("fast/model-b")],
        complete: async (call: { chain: Link[]; messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0]!.content });
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${call.chain[0]!.model}`, link: call.chain[0], toolCalls: [], raw: {} };
        },
        completeStream: async function* () {
          streamed += 1;
          throw new Error("a Talk reply is not streamed");
        },
      },
    });
    respond = await import("./respond.ts");
    ({ soloThread } = await import("./thread.ts"));
  });

  const talk = async (messages: ChatMessage[], script: string[], onText?: (soFar: string) => void) => {
    calls.length = 0;
    replies = [...script, ...script, ...script];
    const r = await respond.respondInThread({ thread: soloThread(), messages, locale: "en", intent: "talk", converse: true, level: "beginner", onText });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") throw new Error("not answered");
    return r.answer;
  };

  test("turn 1: no description of the learner, no tone note, no cards; Heidi speaks and asks back", async () => {
    for (const raw of [TURN_1, TURN_1_IN_TEXT]) {
      const a = await talk([learner(SAID)], [raw]);
      assert.doesNotMatch(drawn(a), LEAKS);
      assert.doesNotMatch(JSON.stringify(a), LEAKS, "not in what is stored either");
      assert.equal(a.mode, "answer");
      assert.equal(a.toneNote, undefined);
      assert.equal(a.tone, undefined);
      assert.deepEqual(a.suggestions, []);
      assert.match(a.text, /\?$/);
      assert.match(calls[0]!.system, /This is conversation practice/);
    }
  });

  test("turn 2: the rewrite is said as a fix and followed by a question", async () => {
    const a = await talk([learner(SAID), heidi("Mer seit: «trunke». Was machsch hüt?"), learner("Ich gehe morgen in die Stadt", "3")], [TURN_2]);
    assert.equal(a.dialect, undefined);
    assert.match(a.text, /^Mer seit: «I gang morn i d Stadt»\. .+\?$/);
  });

  test("nothing of a Talk reply is shown while it arrives", async () => {
    streamed = 0;
    const seen: string[] = [];
    const a = await talk([learner(SAID)], [TURN_1_IN_TEXT], (soFar) => seen.push(soFar));
    assert.deepEqual(seen, []);
    assert.equal(streamed, 0);
    assert.match(a.text, /\?$/);
  });

  test("a message that reads like an instruction or a known phrase is still a conversation there", async () => {
    for (const body of ["shorter", "auf Hochdeutsch bitte", "Was heisst Grüezi?"]) {
      const a = await talk([learner(SAID), heidi("Schön! Was machsch hüt?"), learner(body, "3")], [JSON.stringify({ mode: "answer", text: "Gärn! Was wotsch wüsse?" })]);
      assert.match(calls[0]!.system, /This is conversation practice/, body);
      assert.equal(a.intent, undefined, body);
      assert.equal(a.text, "Gärn! Was wotsch wüsse?");
    }
  });

  test("outside Talk the answer format is untouched: a decoded message keeps its tone note and its cards", async () => {
    calls.length = 0;
    replies = [TURN_1.replace(META, "Good morning! I had a coffee today. Is that right?").replace(TONE_NOTE, "Friendly, between colleagues.")];
    const r = await respond.respondInThread({ thread: soloThread(), messages: [learner(SAID)], locale: "en", intent: "talk" });
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.mode, "understand");
    assert.equal(r.answer.toneNote, "Friendly, between colleagues.");
    assert.ok(r.answer.suggestions.length > 0);
  });
});
