import { test, describe, mock, before } from "node:test";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { LEARNER_ID, type Answer, type ChatMessage } from "./types.ts";
import { foreignTo, withoutStrayNotes } from "./output-language.ts";
import { withLocal } from "./local-line.ts";
import { inPack } from "../../variety/scope.ts";
import { systemPrompt } from "../../variety/prompt.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { SWISS_STANDARD_GERMAN } from "../../variety/packs/de-ch.ts";
import { SWISS_FRENCH } from "../../variety/packs/fr-ch.ts";

/**
 * A SCREEN HAS TWO LANGUAGES: the one being learned and the reader's own.
 *
 * Live on 2026-12-29, the Russian site with the Zurich German course and a
 * pasted «Grüezi»: the answer in Zurich German, what it means in Russian, and
 * a note in English nobody had asked for. The lines below are that answer as
 * the model wrote it. Deterministic: a fake `complete`, no live model.
 */
const LIVE = {
  text: "Sie grüssen dich, also sag eifach zrugg, dass du sie au grüessisch.",
  toneNote: "Der Ton isch freundlich und formell, aber nöd zu locker.",
  note: "A greeting is a simple opening, no further context needed.",
  local: "Они сказали «Grüezi», что значит «Добрый день».",
};
const GERMAN = "Achtung: Der Termin ist am Dienstag und nicht am Donnerstag, wie es in der Nachricht steht.";
const RUSSIAN = "Осторожно: встреча во вторник, а не в четверг.";

const base: Answer = { mode: "understand", text: LIVE.text, glosses: [], suggestions: [], model: "m" };
/** The Russian site, the Zurich German course: the explanation in the variety, the reader's language twice. */
const RUSSIAN_READER = ["gsw", "ru", "ru"];

describe("a line in a language nobody chose", () => {
  test("the detector places the line that was seen live, and says nothing where it cannot", () => {
    assert.equal(foreignTo(LIVE.note, ["ru"]), "en");
    assert.equal(foreignTo(LIVE.note, ["en"]), null);
    assert.equal(foreignTo(LIVE.local, ["ru"]), null, "the quoted «Grüezi» is not the line's language");
    assert.equal(foreignTo("Ok.", ["ru"]), null, "a line too short to place is nobody's mistake");
  });

  test("whoever reads the site in Swiss German reads the written standard", () => {
    inPack(SWISS_FRENCH, () => {
      assert.equal(foreignTo(GERMAN, ["gsw"]), null);
      assert.equal(foreignTo(GERMAN, ["ru"]), "de");
    });
  });

  test("the Russian site, the Zurich German course: the English note goes, the line in the variety stays", () => {
    const shown = withoutStrayNotes({ ...base, note: LIVE.note, toneNote: LIVE.toneNote }, RUSSIAN_READER);
    assert.equal(shown.note, undefined);
    assert.equal(shown.toneNote, LIVE.toneNote);
    const both = withoutStrayNotes({ ...base, note: LIVE.note, toneNote: "The tone is friendly and formal, but it is not too casual." }, RUSSIAN_READER);
    assert.deepEqual([both.note, both.toneNote], [undefined, undefined]);
  });

  test("a note in the reader's language, in the course's own or too short to place is kept as it came", () => {
    for (const note of [RUSSIAN, GERMAN, LIVE.toneNote, "Ok."]) {
      const answer = { ...base, note };
      assert.equal(withoutStrayNotes(answer, RUSSIAN_READER), answer, note);
    }
    const english = { ...base, note: LIVE.note };
    assert.equal(withoutStrayNotes(english, ["gsw", "en", "en"]), english, "English is this reader's own");
    assert.equal(withoutStrayNotes(base, RUSSIAN_READER), base, "nothing to drop, nothing copied");
  });

  test("a gloss language is not the course's own: English under Standard German is the reader's or nobody's", () => {
    inPack(SWISS_STANDARD_GERMAN, () => {
      assert.equal(withoutStrayNotes({ ...base, note: LIVE.note }, ["de", "ru", "ru"]).note, undefined);
      assert.equal(withoutStrayNotes({ ...base, note: LIVE.note }, ["de", "en", "en"]).note, LIVE.note);
      assert.equal(withoutStrayNotes({ ...base, note: GERMAN }, ["de", "ru", "ru"]).note, GERMAN);
    });
  });

  test("the line in the learner's language is theirs or it is not shown", () => {
    const line = { ...base, mode: "produce" as const, dialect: "Grüezi mitenand!" };
    assert.equal(withLocal({ ...line, local: "That is how you greet several people politely in the morning." }, { code: "ru" }, true).local, undefined);
    const kept = withLocal({ ...line, local: LIVE.local }, { code: "ru" }, true);
    assert.deepEqual([kept.local, kept.localIn], [LIVE.local, "ru"]);
    inPack(SWISS_FRENCH, () => {
      const german = withLocal({ ...line, dialect: "Bonjour à tous !", local: "So begrüsst man mehrere Leute am Morgen, und das ist höflich." }, { code: "gsw" }, true);
      assert.equal(german.local, "So begrüsst man mehrere Leute am Morgen, und das ist höflich.");
    });
  });

  test("the prompt names the language of both lines, whichever the explanation is in", () => {
    for (const explainIn of ["Russian", `${ZURICH_GERMAN.name} (${ZURICH_GERMAN.endonym})`]) {
      const prompt = systemPrompt(ZURICH_GERMAN, explainIn);
      assert.ok(prompt.includes(`"toneNote": "ONLY in mode understand: one short sentence, in ${explainIn}, on what that tone implies`), explainIn);
      assert.ok(prompt.includes(`"note": "only a real caution about a RECEIVED message, in ${explainIn}, else omit`), explainIn);
    }
  });
});

describe("the same answer through a whole turn", () => {
  let replies: string[] = [];
  let respond: typeof import("./respond.ts");
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", "free/model-a"), link("groq", "free/model-b")],
        complete: async (call: { chain: Link[] }) => {
          const first = call.chain[0]!;
          const next = replies.shift();
          if (next === undefined) throw new Error("no reply scripted");
          return { text: next, id: `groq/${first.model}`, link: first, toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const asWritten = () =>
    JSON.stringify({
      mode: "understand",
      text: LIVE.text,
      tone: "neutral",
      toneNote: LIVE.toneNote,
      note: LIVE.note,
      local: LIVE.local,
      glosses: [{ form: "Grüezi", standard: "Guten Tag", rule: "" }],
      suggestions: [{ label: "neutral", text: "Grüezi! Wie gaht's?" }],
    });
  const turn = async (messages: ChatMessage[], locale: "ru" | "en") => {
    const { soloThread } = await import("./thread.ts");
    // Every scripted reply is the same answer: a second look by the gate must not change what is asserted.
    replies = [asWritten(), asWritten(), asWritten()];
    return respond.respondInThread({ thread: soloThread(), messages, locale, intent: "talk" });
  };

  test("the Russian site: Zurich German, one Russian line, and no English under them", async () => {
    const r = await turn(say("Grüezi"), "ru");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.note, undefined);
    assert.equal(r.answer.local, LIVE.local);
    assert.equal(r.answer.localIn, "ru");
    assert.equal(r.answer.toneNote, LIVE.toneNote);
  });

  test("the English site: the same note is the reader's own language and stays", async () => {
    const r = await turn(say("Grüezi"), "en");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.note, LIVE.note);
  });
});
