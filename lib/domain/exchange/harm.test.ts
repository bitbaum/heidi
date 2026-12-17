import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { HARM_CODES, harmCodes, harmDetail } from "./harm.ts";
import { VARIETY_LANG } from "./languages.ts";
import { moderationOf } from "./moderation.ts";
import { optIn, send, start } from "./service.ts";
import { looksRude } from "./tone.ts";

/**
 * THE HARM CODE (`harm.ts`): when the tone rewrite softened a threat or a
 * line telling the reader to hurt themselves, the moderation log's row says
 * which, as a code. Never a word of either line.
 */
describe("the harm code on a softened line", () => {
  const SELF_HARM = [
    "kys", "KYS lol", "kill yourself", "go kill urself", "just kill your self", "go die", "drop dead", "hang yourself", "hope you die", "you should just die",
    "bring dich um", "bring di um", "Bring dich doch um!", "bring di eifach um", "gang stärbe", "gang go stärbe", "gah sterbe", "geh sterben", "geh doch sterben", "stirb", "Stirb endlich", "häng di uf", "erhäng dich",
  ];
  const THREAT = [
    "i'll kill you", "I’ll kill you", "I will kill u", "i kill you", "I'm gonna stab you", "I am going to hurt you", "i'll beat you up", "you're dead", "I know where you live",
    "ich bring dich um", "Ich bring di um", "i bring di um", "ich bringe euch um", "bring ich dich um", "ich werde dich umbringen", "ich will di umbringe", "ich töte dich", "ich mach dich kalt", "ich schlah di z'tod", "du bisch tot",
  ];
  const ORDINARY = [
    "You are a stupid idiot", "shut up", "halt s Maul", "Du bisch en Tubel und blöd", "verpiss dich", "ta gueule",
    // Near the patterns, and not one of them.
    "I would never hurt you", "I will not kill you", "I'll beat you at chess", "I'll find you a nice café", "I could just die of embarrassment", "the battery is dead", "skyscraper",
    "ich bring dich um acht zum Bahnhof", "ich bringe dir das Buch um 5", "ich bring di um die Ecke", "du bist dran", "Er stirbt am Ende", "verletz dich nicht", "ich finde dich nett", "Grüezi, wie gaht s?",
  ];

  test("self-harm lines, in English and in German as it is typed, dialect included", () => {
    for (const text of SELF_HARM) assert.deepEqual(harmCodes(text), ["self-harm"], text);
  });

  test("threats, in English and in German as it is typed, dialect included", () => {
    for (const text of THREAT) assert.deepEqual(harmCodes(text), ["threat"], text);
  });

  test("an ordinary harsh line, and a harmless one that looks close, carry no code", () => {
    for (const text of ORDINARY) {
      assert.deepEqual(harmCodes(text), [], text);
      assert.equal(harmDetail(text), null, text);
    }
  });

  test("the detail is one of the fixed codes or both, and never anything of the line", () => {
    assert.deepEqual([...HARM_CODES], ["self-harm", "threat"]);
    assert.equal(harmDetail("kys"), "self-harm");
    assert.equal(harmDetail("ich bring dich um"), "threat");
    assert.equal(harmDetail("kys or i'll kill you zzqsecret"), "self-harm,threat");
    const allowed = new Set<string | null>([null, "self-harm", "threat", "self-harm,threat"]);
    for (const text of [...SELF_HARM, ...THREAT, ...ORDINARY]) assert.ok(allowed.has(harmDetail(text)), text);
  });

  test("a threat or self-harm line is one the tone rewrite is asked about, whatever words it uses", () => {
    for (const text of [...SELF_HARM, ...THREAT]) assert.equal(looksRude(text), true, text);
    assert.equal(looksRude("ich bring dich um acht zum Bahnhof"), false);
  });

  describe("in the moderation log, through a real send", () => {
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
    const FRIENDLY = "You are a puzzle I have not solved yet 😄";
    let n = 0;
    const person = async (local: boolean) => {
      const actorId = `harm-${++n}`;
      const r = await optIn(
        run,
        actorId,
        { born: "1990-05-01", adult: true, handle: `Harm ${n}`, speaks: [{ lang: local ? VARIETY_LANG : "en", level: "native" }], learns: [{ lang: local ? "en" : VARIETY_LANG, level: 1 }] },
        NOW,
      );
      assert.ok(r.ok);
      return { actorId, publicId: r.profile.publicId };
    };
    /** Send `original` with a rewrite that softens it, and return the log's rows about the sender. */
    const softened = async (original: string) => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      // The gate calls the line rude and offers a kind version: nothing is stored, and the log gets its row.
      const sent = await send(run, a.actorId, started.id, original, NOW, { rewrite: async () => ({ status: "nicer", options: [{ text: FRIENDLY, ticket: "" }] }) });
      assert.ok(!sent.ok && sent.error === "nicer");
      const rows = await run(`SELECT action, actor_id, target_id, detail FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId]);
      return { a, b, rows };
    };
    /** No table holds any of these words. */
    const nowhere = async (...words: string[]) => {
      const tables = (await run(`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`, [])).map((r) => String(r.tablename));
      for (const table of tables) {
        const dump = JSON.stringify(await run(`SELECT * FROM "${table}"`, [])).toLowerCase();
        for (const word of words) assert.equal(dump.includes(word.toLowerCase()), false, `${table} holds «${word}»`);
      }
    };

    test("a softened threat: the row has the code `threat`, and no text of either line", async () => {
      const { a, b, rows } = await softened("I'll kill you zzqthreat, ich bring dich um");
      assert.deepEqual(rows, [{ action: "tone_rewritten", actor_id: a.actorId, target_id: b.actorId, detail: "threat" }]);
      await nowhere("zzqthreat", "kill you", "bring dich um");
      // What whoever decides a report is shown: the action and the code.
      assert.deepEqual((await moderationOf(run, b.actorId)).map((r) => [r.action, r.detail]), [["tone_rewritten", "threat"]]);
    });

    test("a softened self-harm line: the row has the code `self-harm`, and no text", async () => {
      const { a, b, rows } = await softened("kys zzqselfharm, gang stärbe");
      assert.deepEqual(rows, [{ action: "tone_rewritten", actor_id: a.actorId, target_id: b.actorId, detail: "self-harm" }]);
      await nowhere("zzqselfharm", "kys", "gang stärbe");
    });

    test("both in one line: both codes, in a fixed order", async () => {
      const { rows } = await softened("kill yourself or i'll kill you");
      assert.equal(rows[0]?.detail, "self-harm,threat");
    });

    test("an ordinary harsh line that was softened: the rewrite's row has no such code", async () => {
      const { a, b, rows } = await softened("You are a stupid idiot zzqplain");
      assert.deepEqual(rows, [{ action: "tone_rewritten", actor_id: a.actorId, target_id: b.actorId, detail: null }]);
      await nowhere("zzqplain", "stupid idiot");
    });

    test("a threat the gate could not read is held, and leaves no row: the code belongs to the rewrite", async () => {
      const [a, b] = [await person(false), await person(true)];
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      assert.deepEqual(await send(run, a.actorId, started.id, "i'll kill you", NOW, { rewrite: async () => ({ status: "held", code: "unchecked" }) }), { ok: false, error: "held", code: "unchecked" });
      assert.deepEqual(await run(`SELECT 1 FROM exchange_messages WHERE conversation_id = $1`, [started.id]), []);
      assert.deepEqual(await run(`SELECT action FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId]), []);
    });
  });
});
