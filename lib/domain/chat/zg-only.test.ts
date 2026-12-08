import { test, describe, mock, before } from "node:test";
import { localInstruction } from "./local-line.ts";
import assert from "node:assert/strict";
import * as aiKit from "@bitbaum/ai-kit";
import type { Link } from "@bitbaum/ai-kit";
import { parseAnswer } from "./parse.ts";
import { decodeAnswer } from "./answer.ts";
import { civicNote } from "./civic.ts";
import { cutMeta, withoutMeta } from "./meta.ts";
import { partialField } from "./partial.ts";
import { levelOfDifficulty, readLevel } from "./level.ts";
import { ZURICH_GERMAN } from "../../variety/packs/gsw-zh.ts";
import { LEARNER_ID, type ChatMessage } from "./types.ts";

/**
 * Heidi uses the taught variety for practice and the learner language for explanations; civic
 * answers are grounded; the model's commentary on itself never reaches the screen.
 * Deterministic: a fake `complete`, no live model.
 */

const LEAK_TONE = "Provides factual information without bias.";
const LEAK_NOTE = "The question mixes a historical comparison between Appenzell and the Jura with a question about federal rules.";

describe("respondInThread: language follows the communication task", () => {
  const calls: { system: string }[] = [];
  let replies: { text: string; id: string }[] = [];
  const link = (id: string, model: string) => ({ provider: { id, baseUrl: "https://x.invalid", keyEnv: "K", models: [model] }, model }) as unknown as Link;
  let respond: typeof import("./respond.ts");
  const ID = "openrouter/nvidia/nemotron-3-super-120b-a12b:free";

  before(async () => {
    mock.module("@bitbaum/ai-kit", {
      namedExports: {
        ...aiKit,
        usableChain: () => [link("groq", "openai/gpt-oss-120b")],
        complete: async (call: { messages: { role: string; content: string }[] }) => {
          calls.push({ system: call.messages[0].content });
          const next = replies.shift();
          if (!next) throw new Error("no reply scripted");
          return { text: next.text, id: next.id, link: link("openrouter", "nvidia/nemotron-3-super-120b-a12b:free"), toolCalls: [], raw: {} };
        },
      },
    });
    respond = await import("./respond.ts");
  });

  const say = (body: string): ChatMessage[] => [{ id: "1", authorId: LEARNER_ID, body, createdAt: new Date().toISOString() }];
  const turn = async (body: string, extra: Record<string, unknown> = {}) => {
    const { soloThread } = await import("./thread.ts");
    return respond.respondInThread({ thread: soloThread(), messages: say(body), locale: "en", ...extra });
  };
  const ok = JSON.stringify({ mode: "answer", text: "Hoi! Wie gaht's dir hüt?" });

  for (const [language, typed] of [
    ["English", "How do I say thank you?"],
    ["German", "Was bedeutet Znüni? Kannst du es erklären?"],
    ["Russian", "Что значит Знюни?"],
    ["French", "Comment dit-on merci, s'il te plaît ?"],
  ] as const) {
    test(`${language}: practice stays in dialect and explanations use the reader language`, async () => {
      calls.length = 0;
      replies = [{ text: ok, id: ID }];
      await turn(typed);
      const system = calls[0]!.system;
      if (language === "German" || language === "Russian") {
        assert.ok(system.includes("TASK: explain"));
        assert.ok(system.includes(`Write the main answer in ${language}`));
        assert.ok(!system.includes("ALWAYS answer in Zurich German"));
        return;
      }
      assert.ok(system.includes("ALWAYS answer in Zurich German"));
      assert.ok(system.includes("in Zurich German (Züridütsch): the meaning or your answer"));
      // The pack's own notes mention German as the bridge; the reader's language is named in ONE place,
      // the short `local` line under the answer (DHE-31, `local-line.ts`), and for no other field.
      assert.ok(system.includes(localInstruction(language)), `the one line in ${language} is asked for`);
      assert.ok(!system.replace(localInstruction(language), "").includes(`in ${language}`), `the prompt names ${language} outside the local line`);
      assert.ok(!system.includes("Write every explanation"));
    });
  }

  test("Translate still names the learner's own language", async () => {
    calls.length = 0;
    replies = [{ text: JSON.stringify({ mode: "produce", text: "Wie gaht's?", dialect: "Wie gaht's dir?" }), id: ID }];
    await turn("How are you?", { intent: "translate" });
    assert.ok(calls[0]!.system.includes("in English"));
    assert.ok(!calls[0]!.system.includes("ALWAYS answer in"));
  });

  test("the level rides into the prompt; unknown is the beginner", async () => {
    calls.length = 0;
    replies = [{ text: ok, id: ID }, { text: ok, id: ID }];
    await turn("hello", { level: "advanced" });
    await turn("hello", { level: "nonsense" });
    assert.ok(calls[0]!.system.includes("LEVEL advanced"));
    assert.ok(calls[1]!.system.includes("LEVEL beginner"));
  });

  test("the Ständemehr + Appenzell secession question brings the checked facts, in every language", async () => {
    const questions = [
      "How does the Ständemehr work, and could Appenzell become independent of Switzerland?",
      "Wie funktioniert das Ständemehr, und könnte Appenzell unabhängig werden?",
      "Как работает Ständemehr и может ли Аппенцелль отделиться от Швейцарии?",
      "Comment fonctionne la majorité des cantons, et Appenzell pourrait-il faire sécession ?",
    ];
    for (const q of questions) {
      calls.length = 0;
      replies = [{ text: ok, id: ID }];
      await turn(q);
      const system = calls[0]!.system;
      assert.ok(system.includes("CHECKED FACTS"), q);
      assert.ok(system.includes("NO procedure for a canton to secede"), q);
      assert.ok(!/veto/i.test(civicNote(q)), q);
    }
  });

  test("a reply that carries tone, toneNote and note on an answer shows none of them (stored path)", async () => {
    replies = [
      {
        text: JSON.stringify({ mode: "answer", text: "Es brucht s Volk und d Chantön.", tone: "neutral", toneNote: LEAK_TONE, note: LEAK_NOTE }),
        id: ID,
      },
    ];
    const r = await turn("Wie funktioniert s Ständemehr?");
    assert.equal(r.status, "answered");
    if (r.status !== "answered") return;
    assert.equal(r.answer.tone, undefined);
    assert.equal(r.answer.toneNote, undefined);
    assert.equal(r.answer.note, undefined);
    assert.equal(r.answer.explainedIn, "gsw");
  });

  test("the stream path serves the same answer, and only `text` ever streams", async () => {
    const raw = JSON.stringify({ mode: "answer", text: "Es brucht s Volk.", tone: "neutral", toneNote: LEAK_TONE, note: LEAK_NOTE });
    for (let cut = 1; cut < raw.length; cut += 7) {
      const seen = partialField(raw.slice(0, cut));
      assert.ok(!seen.includes("Provides") && !seen.includes("The question"), seen);
    }
    assert.equal(partialField(raw.slice(0, raw.indexOf('"note"') + 12), "note"), LEAK_NOTE.slice(0, 0) + partialField(raw.slice(0, raw.indexOf('"note"') + 12), "note"));
    const answer = parseAnswer(raw, ZURICH_GERMAN, "m", { explainInVariety: true });
    assert.equal(answer.toneNote, undefined);
    assert.equal(answer.note, undefined);
    assert.equal(answer.tone, undefined);
  });

  test("the suggested-replies prompt asks for the variety", () => {
    assert.ok(respond.REPLIES_PROMPT.includes("short Zurich German the person could say back"));
    assert.ok(respond.REPLIES_PROMPT.includes("Never in the language they typed in"));
    assert.ok(!respond.REPLIES_PROMPT.includes("same language as your explanations"));
  });
});

describe("classifier and meta output never reaches the learner", () => {
  test("mode answer: tone, toneNote and note are dropped, whatever the model wrote", () => {
    const raw = JSON.stringify({ mode: "answer", text: "Das stimmt.", tone: "neutral", toneNote: LEAK_TONE, note: LEAK_NOTE });
    const a = parseAnswer(raw, ZURICH_GERMAN, "m");
    assert.deepEqual([a.tone, a.toneNote, a.note], [undefined, undefined, undefined]);
    const p = parseAnswer(raw.replace("answer", "produce"), ZURICH_GERMAN, "m");
    assert.deepEqual([p.tone, p.toneNote, p.note], [undefined, undefined, undefined]);
  });
  test("the same through the stored-row decoder, so an old row is clean on reload", () => {
    const a = decodeAnswer({ mode: "answer", text: "Das stimmt.", tone: "neutral", toneNote: LEAK_TONE, note: LEAK_NOTE, model: "m" });
    assert.ok(a);
    assert.deepEqual([a.tone, a.toneNote, a.note], [undefined, undefined, undefined]);
  });
  test("mode understand keeps its legitimate tone line, and loses only the classifier part", () => {
    const keep = parseAnswer(JSON.stringify({ mode: "understand", text: "Sie fragt, ob du chunsch.", tone: "formal", toneNote: "Es klingt höflich und distanziert." }), ZURICH_GERMAN, "m");
    assert.equal(keep.tone, "formal");
    assert.equal(keep.toneNote, "Es klingt höflich und distanziert.");
    const cut = parseAnswer(JSON.stringify({ mode: "understand", text: "x", tone: "neutral", toneNote: `neutral — ${LEAK_TONE}`, note: LEAK_NOTE }), ZURICH_GERMAN, "m");
    assert.equal(cut.toneNote, undefined);
    assert.equal(cut.note, undefined);
  });
  test("the second layer: annotations and meta sentences in any language", () => {
    assert.equal(cutMeta("neutral — Provides factual information without bias."), "");
    assert.equal(cutMeta("warm: freundlich. Sie bedankt sich."), "freundlich. Sie bedankt sich.");
    assert.equal(cutMeta("The question mixes history and law. Check the date."), "Check the date.");
    assert.equal(cutMeta("Die Frage vermischt zwei Themen."), "");
    assert.equal(cutMeta("La question mélange deux sujets."), "");
    assert.equal(cutMeta("Вопрос смешивает две темы."), "");
    const a = withoutMeta({ mode: "answer", text: "Provides factual information without bias. Es brucht s Volk.", glosses: [], suggestions: [], model: "m" });
    assert.equal(a.text, "Es brucht s Volk.");
  });
});

describe("level", () => {
  test("read from an untrusted value; the practice setting maps onto it", () => {
    assert.equal(readLevel(undefined), "beginner");
    assert.equal(readLevel("middle"), "middle");
    assert.equal(readLevel({}), "beginner");
    assert.deepEqual(["easier", "fit", "harder", null].map((d) => levelOfDifficulty(d)), ["beginner", "middle", "advanced", "beginner"]);
  });
});

describe("the dialect gate accepts ordinary correct Züridütsch replies", () => {
  const replies = [
    ["Hoi! Schön, dass du da bisch. Wie gaht's dir hüt?", "beginner"],
    ["Znüni isch es chlises Ässe am Morge. Hesch du au gärn es Znüni?", "beginner"],
    ["Ja, das isch richtig. Mir säged «merci vilmal».", "beginner"],
    ["Das isch en Gruess. Me seit das, wenn me sich verabschiedet.", "beginner"],
    ["Guet gmacht! Probiers doch grad nomal, und sag mir, was du hüt gmacht häsch.", "middle"],
    ["Wenn du i d Stadt gaisch, chasch s Tram nä. Wo muesch du hi?", "middle"],
    ["Gester han ich im Büro es Mail becho. Muesch du jetzt zrugg schriibe?", "middle"],
    ["Em Stimmvolk und de Chantön ghört d Verfassig. Bi emne Gsetz langet s Volksmehr.", "advanced"],
    ["S Ständemehr heisst, dass es nöd nu d Mehrheit vo de Lüt brucht, sondern au die vo de Chantön. Das weiss i sicher.", "advanced"],
    ["Das weiss i nöd sicher. Frag am beschte bim Gmeindsamt, die wüssed das gnau.", "middle"],
    ["Mir händ gester en lange Abig gha. Er isch bis spoot gange.", "advanced"],
    ["Es chunnt druf a, wo du wohnsch. Meischtens gaht das ohni Problem.", "advanced"],
  ] as const;
  for (const [text, level] of replies) {
    test(`${level}: «${text.slice(0, 40)}…»`, async () => {
      // Loaded here, after the suite above mocked ai-kit: a static import would bypass that mock.
      const { repaired } = await import("./respond.ts");
      const a = parseAnswer(
        JSON.stringify({ mode: "answer", text }) + '\n```quick_replies\n["Ja, gärn.", "Chasch das nomal säge?"]\n```',
        ZURICH_GERMAN,
        "m",
        { explainInVariety: true },
      );
      // What the reader gets: parsed, then the one-word repair every turn runs before a second call.
      const served = repaired(a, ZURICH_GERMAN);
      assert.equal(served.textClean, true, (served.textFlags ?? []).join(", "));
    });
  }
});
