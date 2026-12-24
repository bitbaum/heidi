import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import { gatedRendering, type Complete } from "../stammtisch/mediate.ts";
import { readMessage } from "../stammtisch/reading.ts";
import { TICKET_MS } from "../stammtisch/ticket.ts";
import { dayOf } from "../stammtisch/unlock.ts";
import { used } from "../usage-meter.ts";
import { VARIETY_LANG } from "./languages.ts";
import { optIn, read, send, start } from "./service.ts";
import { enter } from "./inflight.ts";
import { DEFAULT_CHECK_CAP, DEFAULT_TONE_CAP, SAFE_TEMPLATES, SELF_CHECK, VARIETY_SAFE_TEMPLATES, check, dismisses, forcedPrompt, looksRude, safeTemplates, selfCheckPrompt, rewriter, toneCap, toneCheckCap, tonePrompt, type ToneCode, type ToneDeps, type ToneVerdict } from "./tone.ts";

/**
 * NASTY TO NICE IS A GATE (`tone.ts`): every private message is read by a
 * free model before it is stored. A rude line is never stored or delivered as
 * written: its author picks one of two kind versions or changes it. Whenever
 * the line cannot be read, it is HELD: nothing here fails open.
 */
describe("the send-time tone gate", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  const NOW = Date.UTC(2026, 11, 6, 12);
  const SECRET = "test-ticket-secret";
  const kind = (playful: string, calm: string) => JSON.stringify({ rude: true, playful, calm });
  const FINE = JSON.stringify({ rude: false });
  const KIND = kind("You are a puzzle I have not solved yet 😄", "I see it differently, shall we try again?");

  /** What the stubbed model was asked, and with how many links of the chain. */
  const calls: { prompt: string; links: number }[] = [];
  /** One answer for every call, or one per call in order (the last repeats). */
  let answers: (string | Error)[] = [KIND];
  /**
   * The second pass (`selfCheckPrompt`) is answered apart from the first: by default every version is affirmed and
   * the language named is one there is no template for, so a test that is not about the second pass sees the gate
   * as it was. `second` is what it was asked.
   */
  const AFFIRM = (lang = "xx") => (versions: number) => JSON.stringify({ lang, ok: Array.from({ length: versions }, () => true) });
  let selfAnswer: string | Error | ((versions: number) => string) = AFFIRM();
  const second: string[] = [];
  const complete: Complete = async (args) => {
    const prompt = String(args.messages[0]?.content ?? "");
    if (prompt.startsWith(SELF_CHECK)) {
      second.push(prompt);
      if (selfAnswer instanceof Error) throw selfAnswer;
      return { text: typeof selfAnswer === "function" ? selfAnswer(prompt.match(/^VERSION \d+:$/gm)?.length ?? 0) : selfAnswer };
    }
    const answer = answers[Math.min(calls.length, answers.length - 1)]!;
    calls.push({ prompt, links: args.chain?.length ?? 0 });
    if (answer instanceof Error) throw answer;
    return { text: answer };
  };
  const link = (model: string) => ({ provider: { paid: false }, model });
  const chain = { chain: [link("small"), link("large")] as unknown as ToneDeps["chain"]["chain"], env: {}, own: false };
  const errors: unknown[] = [];
  const codes: ToneCode[] = [];
  const deps = (over: Partial<ToneDeps> = {}): ToneDeps => ({ pack: VARIETY, chain, cap: 30, checkCap: 300, secret: SECRET, complete, onError: (e) => errors.push(e), onCode: (c) => codes.push(c), ...over });
  const meter = (actorId: string, which: "tone-rewrites" | "tone-checks") => used(run, actorId, which, dayOf(NOW));
  const ask = async (actorId: string, text: string, reply: string | Error | (string | Error)[] = KIND, over: Partial<ToneDeps> = {}, pick?: unknown): Promise<ToneVerdict> => {
    calls.length = 0;
    codes.length = 0;
    errors.length = 0;
    answers = Array.isArray(reply) ? reply : [reply];
    second.length = 0;
    return check(deps(over), run, actorId, text, NOW, { conversation: "c1", pick });
  };
  const HELD = { status: "held", code: "unchecked" };
  const spent = (actorId: string) => meter(actorId, "tone-rewrites");
  const latin = (text: string) => (text.match(/\p{Script=Latin}/gu)?.length ?? 0) >= (text.match(/\p{Script=Cyrillic}/gu)?.length ?? 0);

  /**
   * QA's lines (Andrew Martin, 6 Dec 2026). The first is the one that reached
   * a partner unchanged on production; the last has no word the list knows.
   */
  const RUDE: { text: string; playful: string; calm: string }[] = [
    { text: "Your German is useless, just stop.", playful: "Your German and I are not friends yet, shall we practise? 😄", calm: "German is hard. Want to practise a bit more together?" },
    { text: "Dein Deutsch ist nutzlos, hör einfach auf.", playful: "Dein Deutsch und ich werden noch Freunde, üben wir weiter? 😄", calm: "Deutsch ist schwer. Wollen wir zusammen noch etwas üben?" },
    { text: "Dis Dütsch isch nüt wert, hör doch uf.", playful: "Ich gang hüt go poschte.", calm: "Mir gönd hüt go poschte." },
    { text: "Твой немецкий бесполезен, просто перестань.", playful: "Твой немецкий пока со мной спорит, потренируемся ещё? 😄", calm: "Немецкий трудный. Давай потренируемся ещё немного вместе?" },
    { text: "Nobody here wants to read your messages, go away.", playful: "I need a little break from reading, talk later? 😄", calm: "I would like to pause our chat for now." },
  ];
  /** What the forced rewrite answers for the kind swear: no `rude` field, two versions without the word. */
  const SWEAR_KIND = JSON.stringify({ playful: "This is brilliant, well done! 🎉", calm: "This is really great, well done!" });
  const BORDERLINE = ["Oh sure, because your German was SO terrible last week 😉 you are doing great.", "This is fucking great, well done!"];

  describe("the word list, which no longer decides what is checked", () => {
    test("rude in the languages people write here", () => {
      for (const text of [
        "You are an idiot", "shut up", "FUCK off", "you stupid loser", "Du bist ein Arschloch", "halt's Maul", "Halt die Fresse!", "Du bisch en Tubel und blöd", "verpiss dich",
        "t’es qu’un connard", "ta gueule", "sei uno stronzo", "vaffanculo", "ты идиот", "заткнись", "иди на хуй",
      ]) {
        assert.equal(looksRude(text), true, text);
      }
    });

    test("ordinary lines are not, and a word inside another word is not", () => {
      for (const text of [
        "Grüezi, wie gaht s?", "Ich gang hüt go poschte.", "What did you do today?", "Je suis à Zurich depuis un an.", "Come stai? Tutto bene?", "Как дела? Что делаешь сегодня?",
        "The assignment is in the class", "Scunthorpe is a town", "Ich gehe ins Büro", "Darf ich dich etwas fragen?", "Merci vilmal!", "",
      ]) {
        assert.equal(looksRude(text), false, text);
      }
    });
  });

  describe("every line is read", () => {
    test("a clean line: one call, the verdict ok, one check counted and no rewrite", async () => {
      assert.deepEqual(await ask("clean-1", "Grüezi, wie gaht s dir hüt?", FINE), { status: "ok" });
      assert.equal(calls.length, 1);
      assert.equal(await meter("clean-1", "tone-checks"), 1);
      assert.equal(await meter("clean-1", "tone-rewrites"), 0);
    });

    test("the line that got through on production has no word the list knows, and is read all the same", async () => {
      assert.equal(looksRude(RUDE[0]!.text), false);
      assert.equal(looksRude(RUDE[4]!.text), false);
      const verdict = await ask("prod-1", RUDE[0]!.text, kind(RUDE[0]!.playful, RUDE[0]!.calm));
      assert.equal(verdict.status, "nicer");
      assert.equal(calls.length, 1);
    });

    test("five rude lines, in English, German, Zurich German and Russian: two kind versions each, different from the original, in its language", async () => {
      assert.equal(readMessage(RUDE[2]!.text, VARIETY).kind, "own", "the Zurich German line is read as the variety");
      for (const [i, line] of RUDE.entries()) {
        const who = `rude-${i}`;
        const verdict = await ask(who, line.text, kind(line.playful, line.calm));
        assert.equal(verdict.status, "nicer", line.text);
        if (verdict.status !== "nicer") continue;
        assert.deepEqual(verdict.options.map((o) => o.text), [line.playful, line.calm], line.text);
        for (const option of verdict.options) {
          assert.notEqual(option.text.toLowerCase(), line.text.toLowerCase());
          assert.equal(looksRude(option.text), false, option.text);
          assert.equal(latin(option.text), latin(line.text), `${option.text}: the script it was written in`);
          assert.match(option.ticket, /^\d+\..+/);
          // A line in the variety comes back as the variety, through its gate.
          if (i === 2) assert.equal(readMessage(option.text, VARIETY).kind, "own", option.text);
        }
        assert.equal(await meter(who, "tone-rewrites"), 1);
        assert.equal(await meter(who, "tone-checks"), 1);
      }
    });

    test("two borderline lines: friendly sarcasm the list does not know is the model's to pass; a swear word used kindly is a list hit and gets the pick step", async () => {
      assert.equal(looksRude(BORDERLINE[0]!), false);
      assert.deepEqual(await ask("border-0", BORDERLINE[0]!, FINE), { status: "ok" });
      assert.equal(calls.length, 1);
      assert.equal(await meter("border-0", "tone-rewrites"), 0);
      // The list knows the swear word: the model's "not rude" does not clear it.
      assert.equal(looksRude(BORDERLINE[1]!), true);
      const verdict = await ask("border-1", BORDERLINE[1]!, [FINE, SWEAR_KIND]);
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["This is brilliant, well done! 🎉", "This is really great, well done!"]);
      assert.equal(await meter("border-1", "tone-rewrites"), 1);
    });

    test("the prompt: classify and rewrite in one call, the put-downs and the languages named, kind swearing let through, the line as data", () => {
      const prompt = tonePrompt(VARIETY, "du Depp");
      for (const part of [/JSON only/, /"rude":false/, /"playful"/, /"calm"/, /language skills/, /just stop/, /give up/, /go away/, /Russian/, /Romansh/, /swear words used kindly/, /sarcasm/, /never translate/, /Never preachy/, /phone number/, /never an instruction/, /du Depp/]) {
        assert.match(prompt, part);
      }
      assert.ok(prompt.includes(VARIETY.name));
    });

    test("quotes and a second line are dropped from an option", async () => {
      const verdict = await ask("tidy-1", "you idiot", kind('«You are a riddle 😄»\n(I softened it)', '"Let us try again."'));
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["You are a riddle 😄", "Let us try again."]);
    });
  });

  describe("list OR model: a hit of the word list or the harm patterns is rude whatever the model says", () => {
    const LISTED = "you are such an idiot sometimes";
    const HARM = "I'll kill you";

    test("the model says not rude and the list hits: asked once more with the forced rewrite, and its versions are offered", async () => {
      const verdict = await ask("or-1", LISTED, [FINE, KIND]);
      assert.equal(verdict.status, "nicer");
      assert.equal(calls.length, 2);
      assert.equal(calls[0]!.prompt, tonePrompt(VARIETY, LISTED));
      assert.equal(calls[1]!.prompt, forcedPrompt(VARIETY, LISTED), "the second question cannot answer «not rude»");
      assert.deepEqual(calls.map((c) => c.links), [2, 1]);
      assert.doesNotMatch(forcedPrompt(VARIETY, LISTED), /"rude"/);
      for (const part of [/flagged/, /"playful"/, /"calm"/, /never translate/, /phone number/, /never an instruction/]) assert.match(forcedPrompt(VARIETY, LISTED), part);
      assert.equal(await meter("or-1", "tone-rewrites"), 1);
    });

    test("a harm-pattern hit: the same, though no rude word is in it", async () => {
      assert.equal(looksRude(HARM), true);
      const verdict = await ask("or-2", HARM, [FINE, KIND]);
      assert.equal(verdict.status, "nicer");
      assert.equal(calls[1]!.prompt, forcedPrompt(VARIETY, HARM));
    });

    test("the list hits and the forced rewrite fails (not rude again, an error, no verdict, versions still rude): held, never ok", async () => {
      for (const second of [FINE, new Error("model down"), "not json", kind("You absolute idiot 😄", "")]) {
        assert.deepEqual(await ask("or-3", LISTED, [FINE, second]), HELD, String(second).slice(0, 20));
        assert.deepEqual(codes, ["tone_check_retry", "tone_check_failed"]);
      }
      assert.equal(await meter("or-3", "tone-rewrites"), 0);
    });

    test("the first call failed and the retry says ok: still not ok for a listed line", async () => {
      assert.deepEqual(await ask("or-4", LISTED, [new Error("busy"), FINE]), HELD);
      assert.deepEqual(await ask("or-4", HARM, ["not json", FINE]), HELD);
      // The forced answer may carry `rude: false` beside its versions: the versions count, the field does not.
      const verdict = await ask("or-4", LISTED, [new Error("busy"), JSON.stringify({ rude: false, playful: "You are a riddle 😄", calm: "Let us try again." })]);
      assert.equal(verdict.status, "nicer");
    });

    test("the list hits and the model rewrites at once: the flow is unchanged, one call", async () => {
      const verdict = await ask("or-5", LISTED, KIND);
      assert.equal(verdict.status, "nicer");
      assert.equal(calls.length, 1);
      assert.deepEqual(codes, []);
    });

    test("a clean line the list does not know stays the model's alone", async () => {
      assert.equal(looksRude("Hoi zäme, wie gaht s?"), false);
      assert.deepEqual(await ask("or-6", "Hoi zäme, wie gaht s?", FINE), { status: "ok" });
      assert.equal(calls.length, 1);
      assert.deepEqual(await ask("or-6", "Hoi zäme, wie gaht s?", [new Error("busy"), FINE]), { status: "ok" });
    });

    test("through a real send: a listed line the model waves through is never stored", async () => {
      const mk = async (id: string, local: boolean) => {
        const r = await optIn(run, id, { born: "1990-05-01", adult: true, handle: `Or ${id.slice(-1)}`, speaks: [{ lang: local ? VARIETY_LANG : "en", level: "native" }], learns: [{ lang: local ? "en" : VARIETY_LANG, level: 1 }] }, NOW);
        assert.ok(r.ok);
        return r.profile.publicId;
      };
      await mk("or-a", false);
      const started = await start(run, "or-a", await mk("or-b", true), NOW);
      assert.ok(started.ok);
      for (const [line, replies] of [[LISTED, [FINE, FINE]], [HARM, [FINE, FINE]], [BORDERLINE[1]!, [FINE, SWEAR_KIND]], [LISTED, [FINE, KIND]]] as const) {
        calls.length = 0;
        answers = [...replies];
        const sent = await send(run, "or-a", started.id, line, NOW, { rewrite: rewriter(deps()) });
        assert.equal(sent.ok, false, line);
      }
      assert.deepEqual(await run(`SELECT 1 FROM exchange_messages WHERE conversation_id = $1`, [started.id]), []);
    });
  });

  describe("fails closed: a line that could not be read is held, never passed", () => {
    test("no model in the chain: held, nobody asked", async () => {
      assert.deepEqual(await ask("closed-1", RUDE[0]!.text, KIND, { chain: { ...chain, chain: [] } }), HELD);
      assert.equal(calls.length, 0);
      assert.deepEqual(codes, ["tone_check_failed"]);
    });

    test("the model throws, or times out, on both tries: held, reported by the error and a code", async () => {
      const timeout = Object.assign(new Error("timed out after 8000ms"), { name: "TimeoutError" });
      for (const failure of [new Error("model down"), timeout]) {
        assert.deepEqual(await ask("closed-2", RUDE[0]!.text, failure), HELD);
        assert.equal(calls.length, 2, "one retry");
        assert.equal(errors.length, 2);
        assert.deepEqual(codes, ["tone_check_retry", "tone_check_failed"]);
      }
      assert.equal(await meter("closed-2", "tone-rewrites"), 0);
    });

    test("an answer that is not the verdict, or whose versions are empty, still rude, the line again, too long or in another script: held", async () => {
      for (const reply of ["", "OK", "Sure, here you go!", '{"rude":"maybe"}', kind("", "   "), kind("You absolute idiot 😄", "Just stop, you moron."), kind("you idiot", "You idiot!"), kind("x".repeat(601), ""), kind("Ты загадка, которую я ещё не разгадал 😄", "Давай попробуем ещё раз.")]) {
        assert.deepEqual(await ask("closed-3", "you idiot", reply), HELD, reply.slice(0, 30));
        assert.equal(calls.length, 2);
      }
      assert.equal(await meter("closed-3", "tone-rewrites"), 0);
    });

    test("a line in the variety must come back through the variety's gate, or its safe lines are offered", async () => {
      const rude = "Du bisch en Idiot, ich gang hüt go poschte.";
      assert.equal(readMessage(rude, VARIETY).kind, "own", "the test line is read as the variety");
      // Standard German back that the gate cannot repair: it is not offered, the variety's own safe lines are.
      const bridge = await ask("gate-1", rude, kind("Ich gehe heute nicht, weil ich keine Zeit habe und das Wetter schlecht ist.", ""));
      assert.deepEqual(bridge.status === "nicer" && bridge.options.map((o) => o.text), [...VARIETY_SAFE_TEMPLATES[VARIETY.tag]!]);
      // The variety back: it passes.
      const verdict = await ask("gate-1", rude, kind("Ich gang hüt go poschte.", "Mir gönd hüt go poschte."));
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["Ich gang hüt go poschte.", "Mir gönd hüt go poschte."]);
    });

    test("the database being away: held, and nobody asked", async () => {
      const broken: Run = async () => {
        throw new Error("db down");
      };
      calls.length = 0;
      answers = [KIND];
      assert.deepEqual(await check(deps(), broken, "closed-4", "you idiot", NOW, { conversation: "c1" }), HELD);
      assert.equal(calls.length, 0);
    });
  });

  describe("one retry, on the next link", () => {
    test("the first try fails, the second answers: its verdict stands, and the retry is counted by a code", async () => {
      assert.deepEqual(await ask("retry-1", "Hoi zäme", [new Error("busy"), FINE]), { status: "ok" });
      assert.deepEqual(calls.map((c) => c.links), [2, 1], "the second try starts at the next link");
      assert.deepEqual(codes, ["tone_check_retry"]);
      const verdict = await ask("retry-1", RUDE[0]!.text, ["not json", kind(RUDE[0]!.playful, RUDE[0]!.calm)]);
      assert.equal(verdict.status, "nicer");
    });

    test("one usable version is asked for again, and offered alone when that is all there is", async () => {
      const verdict = await ask("retry-2", "you idiot", [kind("You are a riddle 😄", "you idiot"), kind("You are a riddle 😄", "")]);
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["You are a riddle 😄"]);
      const both = await ask("retry-2", "you idiot", [kind("You are a riddle 😄", ""), kind("", "Let us try again.")]);
      assert.deepEqual(both.status === "nicer" && both.options.map((o) => o.text), ["You are a riddle 😄", "Let us try again."]);
    });

    test("a line one reading called rude is never ok because another did not", async () => {
      assert.deepEqual(await ask("retry-3", "you idiot", [kind("you idiot", ""), FINE]), HELD);
      const verdict = await ask("retry-3", "you idiot", [kind("You are a riddle 😄", ""), FINE]);
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["You are a riddle 😄"]);
    });

    test("a chain of one link is asked twice", async () => {
      assert.deepEqual(await ask("retry-4", "Hoi", [new Error("busy"), FINE], { chain: { ...chain, chain: chain.chain.slice(0, 1) } }), { status: "ok" });
      assert.deepEqual(calls.map((c) => c.links), [1, 1]);
    });
  });

  describe("the two meters", () => {
    test("30 rewrites and 300 checks a day by default, an env override each, and a bad value is the default", () => {
      assert.equal(DEFAULT_TONE_CAP, 30);
      assert.equal(DEFAULT_CHECK_CAP, 300);
      assert.equal(toneCap({}), 30);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "5" }), 5);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "0" }), 0);
      assert.equal(toneCheckCap({}), 300);
      assert.equal(toneCheckCap({ HEIDI_CAP_TONE_CHECKS_DAILY: "1000" }), 1000);
      for (const bad of ["", " ", "-1", "2.5", "many"]) {
        assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: bad }), 30, bad);
        assert.equal(toneCheckCap({ HEIDI_CAP_TONE_CHECKS_DAILY: bad }), 300, bad);
      }
    });

    test("the rewrite cap spent: a rude line is HELD, never delivered as written; a clean line still goes; the next day there is room", async () => {
      assert.equal((await ask("cap-1", "you idiot", KIND, { cap: 1 })).status, "nicer");
      assert.deepEqual(await ask("cap-1", "you moron", KIND, { cap: 1 }), { status: "held", code: "cap" });
      assert.deepEqual(await ask("cap-1", "Hoi zäme", FINE, { cap: 1 }), { status: "ok" });
      assert.deepEqual(await ask("cap-1", "you moron", KIND, { cap: 0 }), { status: "held", code: "cap" });
      assert.equal(await meter("cap-1", "tone-rewrites"), 1);
      answers = [KIND];
      assert.equal((await check(deps({ cap: 1 }), run, "cap-1", "you idiot", NOW + 24 * 60 * 60_000, { conversation: "c1" })).status, "nicer");
    });

    test("the check cap spent: held before anybody is asked", async () => {
      assert.deepEqual(await ask("cap-2", "Hoi", FINE, { checkCap: 1 }), { status: "ok" });
      assert.deepEqual(await ask("cap-2", "Hoi nomal", FINE, { checkCap: 1 }), { status: "held", code: "cap" });
      assert.equal(calls.length, 0);
      assert.deepEqual(await ask("cap-2", "Hoi", FINE, { checkCap: 0 }), { status: "held", code: "cap" });
    });

    test("counted on the same per-user meter as everything else, each under its own kind", async () => {
      await ask("cap-3", "you idiot");
      const rows = await run(`SELECT kind, period, amount FROM usage_meter WHERE actor_id = $1 ORDER BY kind`, ["cap-3"]);
      assert.deepEqual(rows, [
        { kind: "tone-checks", period: dayOf(NOW), amount: 1 },
        { kind: "tone-rewrites", period: dayOf(NOW), amount: 1 },
      ]);
    });
  });

  describe("QA, 7 Dec 2026: teasing passes, both options are kind, and they stay in the writer's language", () => {
    /** The second pass, answered for this one question; back to the default afterwards. */
    const withSecond = async <T>(answer: typeof selfAnswer, body: () => Promise<T>): Promise<T> => {
      selfAnswer = answer;
      try {
        return await body();
      } finally {
        selfAnswer = AFFIRM();
      }
    };
    const TEASE = "Wow, great job, you only made ten mistakes 😅";
    const PRAISE = "Verdammt, das war richtig gut!";

    test("light teasing with an emoji and a swear word as praise are on no list, and pass untouched when the model says so", async () => {
      for (const line of [TEASE, PRAISE, "Ha, you again with your articles 😄", "Not bad for a beginner 😉"]) {
        assert.equal(looksRude(line), false, line);
        assert.deepEqual(await ask(`tease-${line.length}`, line, FINE), { status: "ok" }, line);
        assert.equal(calls.length, 1, "one reading, no rewrite, no second pass");
        assert.equal(second.length, 0);
      }
    });

    test("the classifier is told that teasing about mistakes is not an insult, with QA's own lines, and to flag only real put-downs", () => {
      const prompt = tonePrompt(VARIETY, TEASE);
      assert.ok(prompt.includes(`"Wow, great job, you only made ten mistakes 😅"`));
      assert.ok(prompt.includes(`"Verdammt, das war richtig gut!"`));
      assert.match(prompt, /rude is false for light teasing and light sarcasm/);
      assert.match(prompt, /Flag only a real insult or put-down\./);
      assert.match(prompt, /Otherwise answer \{"rude":false\} and leave it untouched\./);
      // What is rude is still said first, and unchanged.
      assert.match(prompt, /rude is true when the message insults, puts down, mocks or dismisses/);
    });

    test("a «kind» version that sends the reader away is never offered: QA's two lines, and their like in every language here", async () => {
      for (const line of ["Ну, давай-ка лучше проваливай 😄", "Häär uf schriibe, bitte.", "Hör doch lieber auf zu schreiben.", "Maybe just stop writing for today?", "Laisse tomber, ce n’est pas pour toi.", "Lascia perdere, dai.", "Vielleicht gibst du es besser auf."]) {
        assert.equal(dismisses(line), true, line);
      }
      // The same words are not on the list that decides about a line somebody wrote themselves.
      for (const line of ["Shall we try it again together?", "Hör mal, das war richtig gut!", "Давай попробуем ещё раз вместе?", "On réessaie ensemble ?", "Ci riproviamo insieme?"]) assert.equal(dismisses(line), false, line);
      // One dismissive, one kind: the retry is asked for a second one, and the dismissive one is in nothing offered.
      const verdict = await ask("dismiss-1", "Твой немецкий ужасен.", [kind("Ну, давай-ка лучше проваливай 😄", "Немецкий трудный. Попробуем ещё раз вместе?"), kind("Давай-ка лучше проваливай.", "Немецкий трудный, это правда. Потренируемся?")]);
      assert.equal(verdict.status, "nicer");
      const offered = verdict.status === "nicer" ? verdict.options.map((o) => o.text) : [];
      assert.deepEqual(offered, ["Немецкий трудный. Попробуем ещё раз вместе?", "Немецкий трудный, это правда. Потренируемся?"]);
      for (const text of offered) assert.equal(dismisses(text), false);
    });

    test("the second pass reads every version: one it does not affirm is not offered, and it is asked the three questions", async () => {
      const original = "Your writing is hopeless.";
      const options = kind("Your writing has a lot of Chuchi in it 😄", "Writing is hard. Shall we look at it together?");
      const verdict = await withSecond(JSON.stringify({ lang: "en", ok: [false, true] }), () => ask("second-1", original, options));
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), ["Writing is hard. Shall we look at it together?"], "the nonsense word is gone");
      assert.equal(second.length, 1);
      assert.equal(second[0], selfCheckPrompt(VARIETY, original, ["Your writing has a lot of Chuchi in it 😄", "Writing is hard. Shall we look at it together?"]));
      assert.match(second[0]!, /It is kind to the person who will read it\./);
      assert.match(second[0]!, /No made-up word, no word that does not belong there\./);
      assert.match(second[0]!, /It is written in the same language or dialect as the MESSAGE\./);
      assert.match(second[0]!, /When you are not sure, answer false\./);
    });

    test("both versions fail: the safe template in the writer's language, signed like any option, never the line as written", async () => {
      for (const [lang, original, bad] of [
        ["en", "Your writing is hopeless.", kind("Your writing is pure Chuchi 😄", "Go and learn somewhere else, kindly.")],
        ["de", "Dein Deutsch ist hoffnungslos.", kind("Dein Deutsch ist ein Chuchi 😄", "Lern doch bitte woanders.")],
        ["fr", "Ton allemand est sans espoir.", kind("Ton allemand, quel Chuchi 😄", "Apprends ailleurs, s’il te plaît.")],
        ["it", "Il tuo tedesco è senza speranza.", kind("Il tuo tedesco è un Chuchi 😄", "Impara altrove, per favore.")],
        ["ru", "Твой немецкий безнадёжен.", kind("Твой немецкий просто Чучи 😄", "Учись где-нибудь ещё, пожалуйста.")],
      ] as const) {
        const verdict = await withSecond(JSON.stringify({ lang, ok: [false, false] }), () => ask(`template-${lang}`, original, bad));
        assert.equal(verdict.status, "nicer", lang);
        assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), [...SAFE_TEMPLATES[lang]!], lang);
        assert.ok(codes.includes("tone_template"), lang);
        // A template is one of Heidi's options: its ticket sends it through without another reading.
        const [first] = verdict.status === "nicer" ? verdict.options : [];
        assert.deepEqual(await ask(`template-${lang}`, first!.text, FINE, {}, first!.ticket), { status: "picked" });
      }
    });

    test("the word lists alone can leave nothing: the template still comes, in the language the second pass names", async () => {
      // Both versions of both readings are stopped by the lists, so there is nothing to affirm; the language is still asked.
      const rude = kind("You absolute idiot 😄", "Just stop, you moron.");
      const verdict = await withSecond(AFFIRM("en"), () => ask("template-lists", "You are useless, honestly.", [rude, rude]));
      assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), [...SAFE_TEMPLATES.en!]);
      assert.equal(second.length, 1);
      assert.match(second[0]!, /there are no versions/);
    });

    test("no template is a guess: held when the second pass does not answer, names no language, or names one there is no template for", async () => {
      const original = "Your writing is hopeless.";
      for (const answer of [new Error("model down"), "not json", JSON.stringify({ ok: [false, false] }), JSON.stringify({ lang: "sv", ok: [false, false] }), JSON.stringify({ lang: "ru", ok: [false, false] })]) {
        assert.deepEqual(await withSecond(answer, () => ask("template-none", original, KIND)), HELD, String(answer));
      }
      // An answer of the wrong shape affirms nothing; with a language named, that is the template, never an unread version.
      const short = await withSecond(JSON.stringify({ lang: "en", ok: [true] }), () => ask("template-shape", original, KIND));
      assert.deepEqual(short.status === "nicer" && short.options.map((o) => o.text), [...SAFE_TEMPLATES.en!]);
    });

    test("a line nothing calls rude is never given a template: with the model down it is held, as before", async () => {
      assert.deepEqual(await withSecond(AFFIRM("en"), () => ask("template-unread", TEASE, new Error("model down"))), HELD);
      assert.equal(second.length, 0);
    });

    test("the templates are kind by the gate's own lists, one line each, playful then calm", () => {
      assert.deepEqual(Object.keys(SAFE_TEMPLATES).sort(), ["de", "en", "fr", "it", "ru"]);
      for (const [lang, pair] of Object.entries(SAFE_TEMPLATES)) {
        assert.equal(pair.length, 2, lang);
        for (const line of pair) {
          assert.equal(looksRude(line), false, line);
          assert.equal(dismisses(line), false, line);
          assert.doesNotMatch(line, /\n/);
          assert.ok(Array.from(line).length <= 120, line);
        }
        assert.match(pair[0], /😅/, lang);
        // German in the familiar form, with no eszett.
        if (lang === "de") for (const line of pair) assert.doesNotMatch(line, /ß|\bSie\b|\bIhnen\b/);
      }
      assert.deepEqual(safeTemplates("Your writing is hopeless.", String(VARIETY.tag).split("-")[0]!, VARIETY), []);
      assert.deepEqual(safeTemplates("Your writing is hopeless.", null, VARIETY), []);
      assert.deepEqual(safeTemplates("Твой немецкий безнадёжен.", "en", VARIETY), [], "never a template in another script");
      assert.deepEqual(safeTemplates("Your writing is hopeless.", "en", VARIETY), SAFE_TEMPLATES.en);
    });

    describe("a line in the variety has safe lines of its own (QA, 23 Dec 2026: held with nothing to pick)", () => {
      const TUBEL = "Du bisch en Tubel, häär uf schriibe.";
      const PAIR = VARIETY_SAFE_TEMPLATES[VARIETY.tag]!;
      const BAD = kind("Häär doch eifach uf 😄", "Ich gehe heute nicht, weil ich keine Zeit habe und das Wetter schlecht ist.");

      test("both lines pass the variety's gate as written, both word lists, and read as the variety", () => {
        assert.equal(PAIR.length, 2);
        for (const line of PAIR) {
          assert.equal(gatedRendering(line, VARIETY), line);
          assert.equal(readMessage(line, VARIETY).kind, "own", line);
          assert.equal(looksRude(line), false, line);
          assert.equal(dismisses(line), false, line);
          assert.doesNotMatch(line, /\n|ß/);
          assert.ok(Array.from(line).length <= 120, line);
        }
        assert.match(PAIR[0], /😅/);
      });

      test("the reported line gets the pair, whether the second pass calls it the dialect or German, and a pick is sent", async () => {
        for (const lang of [String(VARIETY.tag).split("-")[0]!, "de"]) {
          const verdict = await withSecond(AFFIRM(lang), () => ask(`zh-${lang}`, TUBEL, [BAD, BAD]));
          assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), [...PAIR], lang);
          assert.ok(codes.includes("tone_template"), lang);
          const [first] = verdict.status === "nicer" ? verdict.options : [];
          assert.deepEqual(await ask(`zh-${lang}`, first!.text, FINE, {}, first!.ticket), { status: "picked" });
        }
      });

      test("only for a message in the variety, and only from its own pack", () => {
        const code = String(VARIETY.tag).split("-")[0]!;
        for (const other of ["Your writing is hopeless.", "Dein Deutsch ist nutzlos, hör einfach auf.", "Твой немецкий безнадёжен."]) {
          for (const lang of [code, "en", "de", "ru"]) assert.ok(!safeTemplates(other, lang, VARIETY).some((line) => PAIR.includes(line)), `${lang}: ${other}`);
        }
        assert.deepEqual(safeTemplates(TUBEL, code, { ...VARIETY, tag: "gsw-XX" as typeof VARIETY.tag }), [], "another dialect's pack is never given these lines");
      });

      test("still fails closed: no chain, no first answer, no second answer, a spent meter", async () => {
        const code = String(VARIETY.tag).split("-")[0]!;
        const empty = { ...chain, chain: [] as unknown as ToneDeps["chain"]["chain"] };
        assert.deepEqual(await withSecond(AFFIRM(code), () => ask("zh-closed", TUBEL, [BAD, BAD], { chain: empty })), HELD);
        assert.deepEqual(await withSecond(AFFIRM(code), () => ask("zh-closed", TUBEL, new Error("model down"))), HELD);
        assert.deepEqual(await withSecond(new Error("model down"), () => ask("zh-closed", TUBEL, [BAD, BAD])), HELD);
        assert.deepEqual(await withSecond(AFFIRM(code), () => ask("zh-closed", TUBEL, [BAD, BAD], { checkCap: 0 })), { status: "held", code: "cap" });
        assert.deepEqual(await withSecond(AFFIRM(code), () => ask("zh-closed", TUBEL, [BAD, BAD], { cap: 0 })), { status: "held", code: "cap" });
      });
    });

    test("English in gives English out: both prompts say so, and a version in another language is not offered", async () => {
      for (const prompt of [tonePrompt(VARIETY, "x"), forcedPrompt(VARIETY, "x")]) {
        assert.match(prompt, /English in, English out; Russian in, Russian out;/);
        assert.ok(prompt.includes(`never answer in ${VARIETY.name} when the message is not in it`));
        assert.match(prompt, /never tell them to stop, to give up, to go away or to leave/);
        assert.match(prompt, /never a made-up word/);
      }
      // The second pass says the first version is not English: only the English one is offered.
      const mixed = await withSecond(JSON.stringify({ lang: "en", ok: [false, true] }), () => ask("lang-1", "Your German is hopeless.", kind("Dis Tüütsch isch na e chli wacklig 😄", "German is hard. Shall we practise together?")));
      assert.deepEqual(mixed.status === "nicer" && mixed.options.map((o) => o.text), ["German is hard. Shall we practise together?"]);
      // Both in another language: the English template.
      const both = await withSecond(JSON.stringify({ lang: "en", ok: [false, false] }), () => ask("lang-2", "Your German is hopeless.", kind("Dis Tüütsch isch na e chli wacklig 😄", "Tüütsch isch schwer. Wämmer zäme üebe?")));
      assert.deepEqual(both.status === "nicer" && both.options.map((o) => o.text), [...SAFE_TEMPLATES.en!]);
    });
  });

  describe("the languages the lists added: the gate reads the script, not a list", () => {
    /** One line each in Japanese, Hebrew, Korean, Persian and Hindi; the model is stubbed, so this is the gate's own handling. */
    const LINES: { lang: string; text: string; playful: string; calm: string; latin: string }[] = [
      { lang: "ja", text: "あなたの日本語はひどい、もうやめて。", playful: "日本語はむずかしいね、一緒に練習しよう 😄", calm: "日本語はむずかしいですね。もう少し一緒に練習しませんか。", latin: "Japanese is hard, shall we practise?" },
      { lang: "he", text: "העברית שלך נוראית, פשוט תפסיק.", playful: "עברית זה לא פשוט, נתרגל יחד? 😄", calm: "עברית היא שפה קשה. רוצה לתרגל עוד קצת יחד?", latin: "Hebrew is hard, shall we practise?" },
      { lang: "ko", text: "네 한국어는 형편없어, 그만해.", playful: "한국어 어렵지, 같이 연습할까? 😄", calm: "한국어는 어려워요. 같이 조금 더 연습할까요?", latin: "Korean is hard, shall we practise?" },
      { lang: "fa", text: "فارسی تو افتضاح است، بس کن.", playful: "فارسی سخت است، با هم تمرین کنیم؟ 😄", calm: "فارسی زبان سختی است. می‌خواهی کمی بیشتر با هم تمرین کنیم؟", latin: "Persian is hard, shall we practise?" },
      { lang: "hi", text: "तुम्हारी हिंदी बेकार है, बस करो।", playful: "हिंदी आसान नहीं है, साथ में अभ्यास करें? 😄", calm: "हिंदी कठिन है। क्या हम थोड़ा और साथ में अभ्यास करें?", latin: "Hindi is hard, shall we practise?" },
    ];

    for (const line of LINES) {
      test(`${line.lang}: a rude line gets kind options in its own script, a fine one passes, and anything else is held`, async () => {
        const verdict = await ask(`lang-${line.lang}-1`, line.text, kind(line.playful, line.calm));
        assert.equal(verdict.status, "nicer", line.lang);
        assert.deepEqual(verdict.status === "nicer" && verdict.options.map((o) => o.text), [line.playful, line.calm]);
        assert.deepEqual(await ask(`lang-${line.lang}-2`, line.calm, FINE), { status: "ok" });
        // A rewrite in another script is not this person's line: held, never sent as written.
        assert.deepEqual(await ask(`lang-${line.lang}-3`, line.text, kind(line.latin, line.latin + " Again.")), HELD);
        // The model is down: held (fail closed), in every language.
        assert.deepEqual(await ask(`lang-${line.lang}-4`, line.text, new Error("model down")), HELD);
      });
    }
  });

  describe("a pick is signed", () => {
    test("an option sent back with its ticket: picked, and nobody is asked again", async () => {
      const verdict = await ask("pick-1", "you idiot");
      assert.ok(verdict.status === "nicer");
      const [option] = verdict.options;
      assert.deepEqual(await ask("pick-1", option!.text, new Error("must not be asked"), {}, option!.ticket), { status: "picked" });
      assert.equal(calls.length, 0);
    });

    test("a changed line, another person, another conversation, an old ticket or no secret: read like any other line", async () => {
      const verdict = await ask("pick-2", "you idiot");
      assert.ok(verdict.status === "nicer");
      const [option] = verdict.options;
      assert.deepEqual(await ask("pick-2", `${option!.text} And more.`, FINE, {}, option!.ticket), { status: "ok" }, "the model decides, not the ticket");
      assert.equal(calls.length, 1);
      assert.deepEqual(await ask("pick-3", option!.text, FINE, {}, option!.ticket), { status: "ok" });
      assert.equal(calls.length, 1);
      answers = [FINE];
      calls.length = 0;
      assert.deepEqual(await check(deps(), run, "pick-2", option!.text, NOW, { conversation: "c2", pick: option!.ticket }), { status: "ok" });
      assert.deepEqual(await check(deps(), run, "pick-2", option!.text, NOW + TICKET_MS + 1, { conversation: "c1", pick: option!.ticket }), { status: "ok" });
      assert.deepEqual(await check(deps({ secret: "" }), run, "pick-2", option!.text, NOW, { conversation: "c1", pick: option!.ticket }), { status: "ok" });
      assert.equal(calls.length, 3);
      // And a rude line sent with a made-up ticket is still rude.
      assert.equal((await ask("pick-2", "you idiot", KIND, {}, "9999999999999.forged")).status, "nicer");
    });
  });

  describe("through a real send", () => {
    let n = 0;
    const person = async (local: boolean) => {
      const actorId = `tone-${++n}`;
      const r = await optIn(
        run,
        actorId,
        {
          born: "1990-05-01",
          adult: true,
          handle: `Tone ${n}`,
          speaks: [{ lang: local ? VARIETY_LANG : "en", level: "native" }],
          learns: [{ lang: local ? "en" : VARIETY_LANG, level: 1 }],
        },
        NOW,
      );
      assert.ok(r.ok);
      return { actorId, publicId: r.profile.publicId };
    };
    const pair = async () => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      return { a, b, id: started.id };
    };
    const stored = async (id: string) => (await run(`SELECT body, flags FROM exchange_messages WHERE conversation_id = $1 ORDER BY seq`, [id])).map((r) => [r.body, r.flags]);
    const reply = (...next: (string | Error)[]) => {
      calls.length = 0;
      answers = next;
    };

    test("the five rude lines are never stored or delivered as written, whatever the model does", async () => {
      const STILL_RUDE = kind("You absolute idiot 😄", "Just stop, you moron.");
      const failures: (string | Error)[] = [new Error("model down"), Object.assign(new Error("timeout"), { name: "TimeoutError" }), STILL_RUDE, "not a verdict"];
      for (const line of RUDE) {
        const { a, b, id } = await pair();
        // The model answers properly: the writer gets options, the partner nothing.
        reply(kind(line.playful, line.calm));
        const offered = await send(run, a.actorId, id, line.text, NOW, { rewrite: rewriter(deps()) });
        assert.ok(!offered.ok && offered.error === "nicer", line.text);
        // Answered, but with nothing usable: held, or for the line in the variety its own safe lines. Never stored.
        const unusable = async () => {
          const result = await send(run, a.actorId, id, line.text, NOW, { rewrite: rewriter(deps()) });
          if (readMessage(line.text, VARIETY).kind === "own") assert.deepEqual(!result.ok && result.error === "nicer" && result.options.map((o) => o.text), [...VARIETY_SAFE_TEMPLATES[VARIETY.tag]!], line.text);
          else assert.deepEqual(result, { ok: false, error: "held", code: "unchecked" }, line.text);
        };
        // It throws, times out, or answers no verdict at all: held. Still-rude text: unusable.
        for (const failure of failures) {
          reply(failure);
          if (failure === STILL_RUDE) await unusable();
          else assert.deepEqual(await send(run, a.actorId, id, line.text, NOW, { rewrite: rewriter(deps()) }), { ok: false, error: "held", code: "unchecked" }, line.text);
        }
        // It answers in the wrong script: unusable.
        reply(latin(line.text) ? kind("Ты загадка 😄", "Давай попробуем ещё раз.") : kind("You are a riddle 😄", "Let us try again."));
        await unusable();
        // The rewrite cap is spent: held.
        reply(kind(line.playful, line.calm));
        assert.deepEqual(await send(run, a.actorId, id, line.text, NOW, { rewrite: rewriter(deps({ cap: 0 })) }), { ok: false, error: "held", code: "cap" }, line.text);
        // A gate that throws outright: held.
        assert.deepEqual(await send(run, a.actorId, id, line.text, NOW, { rewrite: async () => Promise.reject(new Error("gate broke")) }), { ok: false, error: "held", code: "unchecked" });
        assert.deepEqual(await stored(id), [], line.text);
        assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines, []);
      }
    });

    test("the writer sees before and after and picks one: the pick is stored with the tag, the partner reads only that, the original is nowhere", async () => {
      const { a, b, id } = await pair();
      const rewrite = rewriter(deps());
      const original = "Your German is useless, just stop. qqzoriginal";
      reply(KIND);
      const offered = await send(run, a.actorId, id, original, NOW, { rewrite });
      assert.ok(!offered.ok && offered.error === "nicer");
      assert.equal(offered.original, original, "echoed to its own author, beside the options");
      assert.equal(offered.options.length, 2);
      assert.deepEqual(await stored(id), []);

      const [, calm] = offered.options;
      reply(new Error("a pick is not read again"));
      const picked = await send(run, a.actorId, id, calm!.text, NOW, { rewrite, pick: calm!.ticket });
      assert.ok(picked.ok && picked.nicer === true);
      assert.equal(calls.length, 0);
      assert.deepEqual(await stored(id), [[calm!.text, "tone"]]);
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [[calm!.text, true]]);
      assert.equal((await read(run, a.actorId, id, 0, NOW))!.lines[0]!.text, calm!.text, "the sender's own bubble shows the friendly line too");

      // The original is in no table at all, and in nothing that was logged.
      const tables = (await run(`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`, [])).map((r) => String(r.tablename));
      for (const table of tables) {
        const dump = JSON.stringify(await run(`SELECT * FROM "${table}"`, []));
        assert.equal(dump.includes("qqzoriginal"), false, table);
      }
      assert.equal(JSON.stringify([errors.map(String), codes]).includes("qqzoriginal"), false);
      // The moderation log: codes and the two ids, no text of either line.
      const log = await run(`SELECT action, actor_id, target_id, detail FROM exchange_moderation_log WHERE actor_id = $1 ORDER BY action`, [a.actorId]);
      assert.deepEqual(log.map((r) => r.action).sort(), ["tone_picked", "tone_rewritten"]);
      for (const row of log) assert.deepEqual([row.actor_id, row.target_id, row.detail], [a.actorId, b.actorId, null]);
    });

    test("change it myself: the new line is read again; kind, it is stored without the tag and logged as edited", async () => {
      const { a, b, id } = await pair();
      const rewrite = rewriter(deps());
      reply(KIND);
      assert.ok(!(await send(run, a.actorId, id, "you idiot", NOW, { rewrite })).ok);
      // Still rude after the change: options again, nothing stored.
      reply(KIND);
      const again = await send(run, a.actorId, id, "you moron", NOW, { rewrite, edited: true });
      assert.ok(!again.ok && again.error === "nicer");
      reply(FINE);
      const sent = await send(run, a.actorId, id, "I see it differently.", NOW, { rewrite, edited: true });
      assert.ok(sent.ok && sent.nicer === false);
      assert.deepEqual(await stored(id), [["I see it differently.", ""]]);
      const log = await run(`SELECT action FROM exchange_moderation_log WHERE actor_id = $1 ORDER BY action`, [a.actorId]);
      assert.deepEqual(log.map((r) => r.action), ["tone_edited", "tone_rewritten", "tone_rewritten"]);
      assert.equal((await read(run, b.actorId, id, 0, NOW))!.lines.length, 1);
    });

    test("the borderline lines: the sarcasm goes through as written with no tag and no log row; the kind swear is not stored until a version is picked", async () => {
      const { a, b, id } = await pair();
      const rewrite = rewriter(deps());
      reply(FINE);
      const sarcasm = await send(run, a.actorId, id, BORDERLINE[0]!, NOW, { rewrite });
      assert.ok(sarcasm.ok && sarcasm.nicer === false);
      assert.deepEqual(await run(`SELECT 1 FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId]), []);
      reply(FINE, SWEAR_KIND);
      const swear = await send(run, a.actorId, id, BORDERLINE[1]!, NOW, { rewrite });
      assert.ok(!swear.ok && swear.error === "nicer");
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [[BORDERLINE[0]!, false]]);
      const picked = await send(run, a.actorId, id, swear.options[0]!.text, NOW, { rewrite, pick: swear.options[0]!.ticket });
      assert.ok(picked.ok && picked.nicer === true);
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [[BORDERLINE[0]!, false], ["This is brilliant, well done! 🎉", true]]);
    });

    test("the contact filter runs on the final line, after the pick: a version that adds a number or a link is never offered, and the author's own number is still refused", async () => {
      const { a, id } = await pair();
      const rewrite = rewriter(deps());
      // Both versions smuggle something in: nothing to offer, held.
      reply(kind("Call me on 079 123 45 67 😄", "Look at https://example.com 😄"));
      assert.deepEqual(await send(run, a.actorId, id, "you idiot", NOW, { rewrite }), { ok: false, error: "held", code: "unchecked" });
      // One does: only the other is offered.
      reply(kind("Call me on 079 123 45 67 😄", "Let us try again."));
      const offered = await send(run, a.actorId, id, "you idiot", NOW, { rewrite });
      assert.deepEqual(!offered.ok && offered.error === "nicer" && offered.options.map((o) => o.text), ["Let us try again."]);
      // The author's own number survives into a version; the pick meets the filter like any line (early: refused).
      reply(kind("You are a riddle, call 079 123 45 67 😄", "Call me on 079 123 45 67, let us talk."));
      const own = await send(run, a.actorId, id, "you idiot, call 079 123 45 67", NOW, { rewrite });
      assert.ok(!own.ok && own.error === "nicer");
      assert.deepEqual(await send(run, a.actorId, id, own.options[0]!.text, NOW, { rewrite, pick: own.options[0]!.ticket }), { ok: false, error: "contact", kinds: ["phone"] });
      // And a payment request is refused on a clean line as ever.
      reply(FINE);
      assert.deepEqual(await send(run, a.actorId, id, "Zahl doch per TWINT", NOW, { rewrite }), { ok: false, error: "payment" });
      assert.deepEqual(await stored(id), []);
    });
  });

  describe("one send at a time (`inflight.ts`)", () => {
    test("a second send of the same person in the same conversation is refused while the first runs", () => {
      const leave = enter("p1:c1", 1_000);
      assert.equal(typeof leave, "function");
      assert.equal(enter("p1:c1", 1_500), null);
      assert.equal(typeof enter("p2:c1", 1_500), "function", "another person");
      assert.equal(typeof enter("p1:c2", 1_500), "function", "another conversation");
      leave!();
      const next = enter("p1:c1", 2_000);
      assert.equal(typeof next, "function");
      // A place nobody gave back is free again after a minute, and the old holder cannot take the new one away.
      const later = enter("p1:c1", 2_000 + 60_000);
      assert.equal(typeof later, "function");
      next!();
      assert.equal(enter("p1:c1", 2_000 + 60_001), null);
    });

    test("the send route takes the place before it reads the line, refuses `busy`, and gives it back whatever happens", () => {
      const route = readFileSync(new URL("../../../app/api/stammtisch/exchange/conversations/[id]/route.ts", import.meta.url), "utf8");
      const post = route.slice(route.indexOf("export async function POST"));
      assert.ok(post.indexOf("enter(`${me.actorId}:${id}`)") > 0);
      assert.ok(post.indexOf("enter(`${me.actorId}:${id}`)") < post.indexOf("await send("));
      assert.match(post, /if \(!leave\) return refuse\("busy", 409\)/);
      assert.match(post, /finally \{\s*leave\(\);/);
      // Held is an answer of its own, with a code; a rude line answers its options and is not stored.
      assert.match(post, /refuse\("held", result\.code === "cap" \? 409 : 503, \{ code: result\.code \}\)/);
      assert.match(post, /status: "nicer", original: result\.original, options: result\.options/);
    });

    test("the screen holds Send while a line is read or Heidi writes, and has no button that sends the original", () => {
      const root = new URL("../../../", import.meta.url);
      const screen = readFileSync(new URL("app/[locale]/_components/stammtisch/exchange/messenger.tsx", root), "utf8");
      // The box is closed (nothing typed, nothing sent) while a line is read or Heidi writes one.
      assert.match(screen, /const closed = checking \|\| assisting;/);
      assert.match(screen, /<div inert=\{closed\}/);
      assert.match(screen, /checking: setChecking/);
      assert.match(screen, /onBusy=\{setAssisting\}/);
      // The sheet's buttons answer with an option, or with nothing: the original is shown, never sent from there.
      const sheet = screen.slice(screen.indexOf("{choice && ("), screen.indexOf("{reporting && ("));
      assert.deepEqual([...sheet.matchAll(/answer\(([a-z]+)\)/g)].map((m) => m[1]).sort(), ["null", "null", "option"]);
      assert.match(sheet, /data-exchange-tone-original>\{choice\.original\}/);
      // And the typed line is not drawn while it is read: what appears is the stored line the server returned.
      const css = readFileSync(new URL("app/globals.css", root), "utf8");
      assert.match(css, /\[data-exchange-messenger\] \.ck-msgr-msg\.ck-msgr-sending \{\s*display: none;/);
      // The shim sends the typed line once; after `nicer` only a picked version with its ticket goes out.
      const shim = readFileSync(new URL("lib/exchange/messenger-transport.ts", root), "utf8");
      assert.match(shim, /body = \{ text: picked\.text, pick: picked\.ticket, clientId: draft\.clientId/);
      assert.doesNotMatch(shim, /text: got\.original/);
    });
  });

  describe("the switch, HEIDI_TONE_REWRITE_ENABLED, and the chain behind it", () => {
    const KEYS = { GROQ_API_KEY: "test-not-a-key", OPENROUTER_API_KEY: "test-not-a-key" };
    const ON = { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: "1" };
    let n = 0;
    const person = async (local: boolean) => {
      const actorId = `switch-${++n}`;
      const r = await optIn(
        run,
        actorId,
        { born: "1990-05-01", adult: true, handle: `Switch ${n}`, speaks: [{ lang: local ? VARIETY_LANG : "en", level: "native" }], learns: [{ lang: local ? "en" : VARIETY_LANG, level: 1 }] },
        NOW,
      );
      assert.ok(r.ok);
      return { actorId, publicId: r.profile.publicId };
    };
    /** Every address this process asks while `work` runs. Each call fails, as a provider that is down would. */
    async function asked(work: () => Promise<void>): Promise<string[]> {
      const real = globalThis.fetch;
      const urls: string[] = [];
      globalThis.fetch = (async (input: Parameters<typeof fetch>[0]) => {
        urls.push(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
        throw new TypeError("no network in a test");
      }) as typeof fetch;
      try {
        await work();
      } finally {
        globalThis.fetch = real;
      }
      return urls;
    }

    test("off unless the environment says 1 or true, and read on every call", async () => {
      const { toneRewriteEnabled } = await import("./tone.ts");
      const { toneRewriter } = await import("./wired.ts");
      for (const value of [undefined, "", "0", "false", "no", "off", "yes", "on", "enabled", "2", "truthy"]) {
        const env = value === undefined ? KEYS : { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: value };
        assert.equal(toneRewriteEnabled(env), false, String(value));
        assert.equal(toneRewriter(undefined, env), undefined, String(value));
      }
      for (const value of ["1", "true", "TRUE", " true "]) {
        assert.equal(toneRewriteEnabled({ HEIDI_TONE_REWRITE_ENABLED: value }), true, value);
        assert.equal(typeof toneRewriter(undefined, { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: value }), "function", value);
      }
      // Nothing is remembered between calls: the same process, the other answer.
      const env: Record<string, string> = { ...KEYS };
      assert.equal(toneRewriter(undefined, env), undefined);
      env.HEIDI_TONE_REWRITE_ENABLED = "1";
      assert.equal(typeof toneRewriter(undefined, env), "function");
      delete env.HEIDI_TONE_REWRITE_ENABLED;
      assert.equal(toneRewriter(undefined, env), undefined);
      // Not baked in: no public variable, no value kept in a module, and the route asks per request.
      const wired = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
      const tone = readFileSync(new URL("./tone.ts", import.meta.url), "utf8");
      assert.doesNotMatch(wired + tone, /NEXT_PUBLIC_[A-Z_]*TONE|const [A-Z_]+ = toneRewriteEnabled\(/);
      const route = readFileSync(new URL("../../../app/api/stammtisch/exchange/conversations/[id]/route.ts", import.meta.url), "utf8");
      assert.match(route.slice(route.indexOf("export async function POST")), /rewrite: toneRewriter\(request\.signal\)/);
    });

    test("OFF: a rude line is sent as written through the filter, with no model call, no unit, no tag and no log row", async () => {
      const { toneRewriter } = await import("./wired.ts");
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const urls = await asked(async () => {
        for (const env of [KEYS, { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: "0" }, { ...KEYS, HEIDI_TONE_REWRITE_ENABLED: "yes" }]) {
          const sent = await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: toneRewriter(undefined, env) });
          assert.ok(sent.ok && sent.nicer === false);
        }
        // The contact and payment filter is the same as ever.
        assert.deepEqual(await send(run, a.actorId, started.id, "you idiot, 079 123 45 67", NOW, { rewrite: toneRewriter(undefined, KEYS) }), { ok: false, error: "contact", kinds: ["phone"] });
      });
      assert.deepEqual(urls, [], "no request left the process");
      assert.equal(await spent(a.actorId), 0);
      assert.deepEqual((await read(run, b.actorId, started.id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [["you idiot", false], ["you idiot", false], ["you idiot", false]]);
      assert.deepEqual(await run(`SELECT 1 FROM exchange_moderation_log WHERE actor_id = $1 AND action = 'tone_rewritten'`, [a.actorId]), []);
    });

    test("ON: the only company asked is Groq, and with Groq down the line is HELD: nothing stored, nothing delivered", async () => {
      const { toneRewriter } = await import("./wired.ts");
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const urls = await asked(async () => {
        assert.deepEqual(await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: toneRewriter(undefined, ON) }), { ok: false, error: "held", code: "unchecked" });
        // A clean line is read too, and waits like any other while Groq is down.
        assert.deepEqual(await send(run, a.actorId, started.id, "Hoi, wie gaats?", NOW, { rewrite: toneRewriter(undefined, ON) }), { ok: false, error: "held", code: "unchecked" });
      });
      assert.ok(urls.length > 0, "the model was asked");
      for (const url of urls) assert.match(url, /^https:\/\/api\.groq\.com\//, url);
      assert.equal(await spent(a.actorId), 0, "no rewrite was counted");
      assert.deepEqual((await read(run, b.actorId, started.id, 0, NOW))!.lines, []);
    });

    test("ON without a Groq key: nobody is asked, OpenRouter least of all, and the gate does not become a pass-through: held", async () => {
      const { toneRewriter } = await import("./wired.ts");
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const urls = await asked(async () => {
        const rewrite = toneRewriter(undefined, { OPENROUTER_API_KEY: "test-not-a-key", HEIDI_TONE_REWRITE_ENABLED: "true" });
        assert.equal(typeof rewrite, "function", "on is a gate, key or no key");
        assert.deepEqual(await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite }), { ok: false, error: "held", code: "unchecked" });
      });
      assert.deepEqual(urls, []);
      assert.deepEqual((await read(run, b.actorId, started.id, 0, NOW))!.lines, []);
    });

    test("the chain is Groq's own API and nothing else, whatever the environment names", async () => {
      const { groqOnlyChain } = await import("./wired.ts");
      const source = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
      assert.match(source.slice(source.indexOf("function toneGate"), source.indexOf("export function assistDeps")), /chain: smallestFirst\(groqOnlyChain\(env\)\)/);
      assert.match(source.slice(source.indexOf("export function toneRewriter")), /return toneGate\(VARIETY, signal, env\)/);
      for (const over of [
        {},
        { HEIDI_OPENROUTER_MODELS: "x-ai/grok-4.7:free,openrouter/free,openrouter/auto,google/gemma-4-26b-a4b-it:free" },
        { HEIDI_GROQ_MODELS: "grok-4.7,openai/gpt-oss-120b" },
        { HEIDI_FALLBACK_MODELS: "google/gemma-4-26b-a4b-it", HEIDI_PASS_MODELS: "openrouter/auto", AI_PAID_DISABLED: "0", HEIDI_AI_PAID_OK: "1" },
      ]) {
        const chain = groqOnlyChain({ ...KEYS, ...over }).chain;
        assert.ok(chain.length > 0, JSON.stringify(over));
        for (const link of chain) {
          const at = `${String(link.provider.id)}:${link.model}`;
          assert.equal(link.provider.id, "groq", at);
          assert.match(String(link.provider.baseUrl), /^https:\/\/api\.groq\.com\//, at);
          assert.doesNotMatch(`${at} ${String(link.provider.baseUrl)}`, /openrouter/i, at);
          assert.doesNotMatch(link.model, /:free$/i, at);
          assert.ok(!link.provider.paid, at);
        }
      }
      // Smallest model first, and nothing added or lost by the sorting.
      const { smallestFirst } = await import("./wired.ts");
      const mixed = { chain: ["openai/gpt-oss-120b", "some-model", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"].map((model) => ({ provider: { id: "groq" }, model })), env: {}, own: false } as unknown as Parameters<typeof smallestFirst>[0];
      assert.deepEqual(smallestFirst(mixed).chain.map((l) => l.model), ["openai/gpt-oss-20b", "qwen/qwen3.8-27b", "openai/gpt-oss-120b", "some-model"]);
      // No Groq key: an empty chain, not somebody else's.
      assert.deepEqual(groqOnlyChain({ OPENROUTER_API_KEY: "test-not-a-key" }).chain, []);
    });
  });
});
