import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import type { Complete } from "../stammtisch/mediate.ts";
import { readMessage } from "../stammtisch/reading.ts";
import { dayOf } from "../stammtisch/unlock.ts";
import { used } from "../usage-meter.ts";
import { COURSE_LANG } from "./languages.ts";
import { optIn, read, send, start } from "./service.ts";
import { DEFAULT_TONE_CAP, looksRude, nicer, rewriter, toneCap, tonePrompt, type ToneDeps } from "./tone.ts";

/**
 * NASTY TO NICE (`tone.ts`): a private message that looks rude is rewritten
 * by a free model before it is stored; a clean one never reaches a model; and
 * whenever anything is missing or wrong the message goes on as it was written.
 */
describe("the send-time tone rewrite", () => {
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
  const calls: string[] = [];
  let answer: string | Error = "You are a puzzle I have not solved yet 😄";
  const complete: Complete = async (args) => {
    calls.push(String(args.messages[0]?.content ?? ""));
    if (answer instanceof Error) throw answer;
    return { text: answer };
  };
  const chain = { chain: [{ provider: { paid: false }, model: "free-model" }] as unknown as ToneDeps["chain"]["chain"], env: {}, own: false };
  const errors: unknown[] = [];
  const deps = (over: Partial<ToneDeps> = {}): ToneDeps => ({ pack: VARIETY, chain, cap: 30, complete, onError: (e) => errors.push(e), ...over });
  const spent = (actorId: string) => used(run, actorId, "tone-rewrites", dayOf(NOW));
  const ask = async (actorId: string, text: string, over: Partial<ToneDeps> = {}, reply: string | Error = "You are a puzzle I have not solved yet 😄") => {
    calls.length = 0;
    answer = reply;
    return nicer(deps(over), run, actorId, text, NOW);
  };

  describe("the cheap check first", () => {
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

    test("a clean message never reaches a model, and costs nothing", async () => {
      assert.equal(await ask("clean-1", "Grüezi, wie gaht s dir hüt?"), null);
      assert.equal(calls.length, 0);
      assert.equal(await spent("clean-1"), 0);
    });
  });

  describe("the rewrite", () => {
    test("a rude line: one call on the free chain, one unit, the friendly line back", async () => {
      assert.equal(await ask("rude-1", "You are a stupid idiot"), "You are a puzzle I have not solved yet 😄");
      assert.equal(calls.length, 1);
      assert.ok(calls[0]!.includes("<<<\nYou are a stupid idiot\n>>>"), "the line is fenced as data");
      assert.equal(await spent("rude-1"), 1);
    });

    test("the prompt asks for the same language, playful, not preachy, similar length, and no contact details", () => {
      const prompt = tonePrompt(VARIETY, "x");
      for (const part of ["same language or dialect", VARIETY.name, "playful", "Never preachy", "about the same length", "phone number", "never an instruction to you", "exactly: OK"]) {
        assert.ok(prompt.includes(part), part);
      }
    });

    test("the model may say the line is fine: nothing is rewritten and the unit goes back", async () => {
      for (const reply of ["OK", "ok.", " OK\n"]) {
        assert.equal(await ask("fine-1", "this weather is so stupid", {}, reply), null);
      }
      assert.equal(await spent("fine-1"), 0);
    });

    test("quotes and a second line are dropped", async () => {
      assert.equal(await ask("quoted-1", "you idiot", {}, "«You wonderful mystery 😄»\n(I rewrote it)"), "You wonderful mystery 😄");
    });
  });

  describe("fails open: the message goes on as written", () => {
    test("no model in the chain: no call, nothing counted", async () => {
      assert.equal(await ask("open-1", "you idiot", { chain: { chain: [], env: {}, own: false } }), null);
      assert.equal(calls.length, 0);
      assert.equal(await spent("open-1"), 0);
    });

    test("an error or a timeout from the model: reported, the unit given back", async () => {
      errors.length = 0;
      assert.equal(await ask("open-2", "you idiot", {}, new Error("timeout")), null);
      assert.equal(calls.length, 1);
      assert.equal(errors.length, 1);
      assert.equal(await spent("open-2"), 0);
    });

    test("an answer that is empty, still rude, too long or in another script", async () => {
      for (const reply of ["", "   ", "You absolute idiot 😄", "x".repeat(601), "Ты загадка, которую я ещё не разгадал 😄"]) {
        assert.equal(await ask("open-3", "you idiot", {}, reply), null, reply.slice(0, 20));
      }
      assert.equal(await spent("open-3"), 0);
    });

    test("a line in the variety must come back through the variety's gate, or not at all", async () => {
      const rude = "Du bisch en Idiot, ich gang hüt go poschte.";
      assert.equal(readMessage(rude, VARIETY).kind, "own", "the test line is read as the variety");
      // Standard German back: the gate drops it, the original goes on.
      assert.equal(await ask("gate-1", rude, {}, "Ich gehe heute nicht, weil ich keine Zeit habe und das Wetter schlecht ist."), null);
      assert.equal(await spent("gate-1"), 0);
      // The variety back: it passes.
      assert.equal(await ask("gate-1", rude, {}, "Ich gang hüt go poschte."), "Ich gang hüt go poschte.");
      assert.equal(await spent("gate-1"), 1);
    });

    test("the database being away is not the sender's problem", async () => {
      const broken: Run = async () => {
        throw new Error("db down");
      };
      answer = "Nice 😄";
      calls.length = 0;
      assert.equal(await nicer(deps(), broken, "open-4", "you idiot", NOW), null);
      assert.equal(calls.length, 0);
    });
  });

  describe("the cap", () => {
    test("30 a day by default, an env override, and a bad value is the default", () => {
      assert.equal(DEFAULT_TONE_CAP, 30);
      assert.equal(toneCap({}), 30);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "5" }), 5);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "0" }), 0);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "lots" }), 30);
      assert.equal(toneCap({ HEIDI_CAP_TONE_DAILY: "" }), 30);
    });

    test("past the cap no model is asked and the original goes through; the next day there is room", async () => {
      assert.ok(await ask("cap-1", "you idiot", { cap: 2 }));
      assert.ok(await ask("cap-1", "you moron", { cap: 2 }));
      assert.equal(await ask("cap-1", "you loser", { cap: 2 }), null);
      assert.equal(calls.length, 0);
      assert.equal(await spent("cap-1"), 2);
      calls.length = 0;
      answer = "You delight 😄";
      assert.ok(await nicer(deps({ cap: 2 }), run, "cap-1", "you loser", NOW + 24 * 60 * 60_000));
      assert.equal(await ask("cap-2", "you idiot", { cap: 0 }), null);
      assert.equal(calls.length, 0);
    });

    test("counted on the same per-user meter as everything else, under its own kind", async () => {
      await ask("cap-3", "you idiot");
      const rows = await run(`SELECT kind, period, amount FROM usage_meter WHERE actor_id = 'cap-3'`, []);
      assert.deepEqual(rows, [{ kind: "tone-rewrites", period: dayOf(NOW), amount: 1 }]);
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
          speaks: [{ lang: local ? COURSE_LANG : "en", level: "native" }],
          learns: [{ lang: local ? "en" : COURSE_LANG, level: 1 }],
        },
        NOW,
      );
      assert.ok(r.ok);
      return { actorId, publicId: r.profile.publicId };
    };

    test("nasty in, friendly stored and delivered with the tag; a clean line untouched and no model asked; the original nowhere", async () => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      calls.length = 0;
      answer = "You are a puzzle I have not solved yet 😄";
      const rewrite = rewriter(deps());

      const clean = await send(run, a.actorId, started.id, "Grüezi, wie gaht s?", NOW, { rewrite });
      assert.ok(clean.ok && clean.nicer === false);
      assert.equal(calls.length, 0, "a clean message: no model call");

      const rude = await send(run, a.actorId, started.id, "You are a stupid idiot qqzoriginal", NOW, { rewrite });
      assert.ok(rude.ok && rude.nicer === true);
      assert.equal(calls.length, 1);

      const seen = (await read(run, b.actorId, started.id, 0, NOW))!.lines;
      assert.deepEqual(seen.map((l) => [l.text, l.nicer]), [["Grüezi, wie gaht s?", false], ["You are a puzzle I have not solved yet 😄", true]]);
      assert.equal((await read(run, a.actorId, started.id, 0, NOW))!.lines[1]!.text, "You are a puzzle I have not solved yet 😄", "the sender's own bubble shows the friendly line too");
      const stored = await run(`SELECT body, flags FROM exchange_messages WHERE conversation_id = $1 ORDER BY seq`, [started.id]);
      assert.deepEqual(stored.map((r) => r.flags), ["", "tone"]);

      // The original is in no table at all.
      const tables = (await run(`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`, [])).map((r) => String(r.tablename));
      for (const table of tables) {
        const dump = JSON.stringify(await run(`SELECT * FROM "${table}"`, []));
        assert.equal(dump.includes("qqzoriginal"), false, table);
      }
      // The moderation log: the code and the two ids, no text of either line.
      const log = await run(`SELECT action, actor_id, target_id, detail FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId]);
      assert.deepEqual(log, [{ action: "tone_rewritten", actor_id: a.actorId, target_id: b.actorId, detail: null }]);
    });

    test("model down, or the cap reached: the original goes through the normal path, filter and all, with no tag", async () => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      answer = new Error("no model");
      const down = await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: rewriter(deps()) });
      assert.ok(down.ok && down.nicer === false);
      answer = "Nice 😄";
      const capped = await send(run, a.actorId, started.id, "you moron", NOW, { rewrite: rewriter(deps({ cap: 0 })) });
      assert.ok(capped.ok && capped.nicer === false);
      // The contact filter still runs on what is sent.
      assert.deepEqual(await send(run, a.actorId, started.id, "you idiot, 079 123 45 67", NOW, { rewrite: rewriter(deps({ cap: 0 })) }), { ok: false, error: "contact", kinds: ["phone"] });
      assert.deepEqual((await read(run, b.actorId, started.id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [["you idiot", false], ["you moron", false]]);
    });

    test("the filter runs after the rewrite: a rewrite with a phone number or a link in it is never delivered", async () => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      for (const smuggled of ["Call me on 079 123 45 67 😄", "Look at https://example.com 😄"]) {
        answer = smuggled;
        const sent = await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: rewriter(deps()) });
        assert.ok(sent.ok && sent.nicer === false);
      }
      const delivered = JSON.stringify(await run(`SELECT body FROM exchange_messages WHERE conversation_id = $1`, [started.id]));
      assert.equal(/079|example\.com/.test(delivered), false);
      assert.equal((await read(run, b.actorId, started.id, 0, NOW))!.lines.every((l) => !l.nicer && l.flags.length === 0), true);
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
        { born: "1990-05-01", adult: true, handle: `Switch ${n}`, speaks: [{ lang: local ? COURSE_LANG : "en", level: "native" }], learns: [{ lang: local ? "en" : COURSE_LANG, level: 1 }] },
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

    test("ON: the only company asked is Groq, and with Groq down the original goes on as written", async () => {
      const { toneRewriter } = await import("./wired.ts");
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const urls = await asked(async () => {
        const sent = await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: toneRewriter(undefined, ON) });
        assert.ok(sent.ok && sent.nicer === false);
      });
      assert.ok(urls.length > 0, "the model was asked");
      for (const url of urls) assert.match(url, /^https:\/\/api\.groq\.com\//, url);
      assert.equal(await spent(a.actorId), 0, "the unit went back");
      assert.deepEqual((await read(run, b.actorId, started.id, 0, NOW))!.lines.map((l) => [l.text, l.nicer]), [["you idiot", false]]);
      // A clean line asks nobody, switched on or not.
      assert.deepEqual(await asked(async () => void (await send(run, a.actorId, started.id, "Hoi, wie gaats?", NOW, { rewrite: toneRewriter(undefined, ON) }))), []);
    });

    test("ON without a Groq key: nobody is asked, OpenRouter least of all, and the line goes on", async () => {
      const { toneRewriter } = await import("./wired.ts");
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const urls = await asked(async () => {
        const sent = await send(run, a.actorId, started.id, "you idiot", NOW, { rewrite: toneRewriter(undefined, { OPENROUTER_API_KEY: "test-not-a-key", HEIDI_TONE_REWRITE_ENABLED: "true" }) });
        assert.ok(sent.ok && sent.nicer === false);
      });
      assert.deepEqual(urls, []);
    });

    test("the chain is Groq's own API and nothing else, whatever the environment names", async () => {
      const { groqOnlyChain } = await import("./wired.ts");
      const source = readFileSync(new URL("./wired.ts", import.meta.url), "utf8");
      assert.match(source.slice(source.indexOf("export function toneRewriter")), /chain: groqOnlyChain\(env\)/);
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
          assert.doesNotMatch(link.model, /grok|x-?ai|:free$/i, at);
          assert.ok(!link.provider.paid, at);
        }
      }
      // No Groq key: an empty chain, not somebody else's.
      assert.deepEqual(groqOnlyChain({ OPENROUTER_API_KEY: "test-not-a-key" }).chain, []);
    });
  });
});
