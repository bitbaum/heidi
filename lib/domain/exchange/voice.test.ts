import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { Run } from "../../db/run.ts";
import { eraseExchange } from "./erase.ts";
import { VARIETY_LANG } from "./languages.ts";
import { EARLY_REPLIES, optIn, read, remove, report, send, start } from "./service.ts";
import { sendVoice, voiceAudio } from "./voice.ts";
import { VOICE_NOTE_MAX_BYTES, VOICE_NOTE_RETENTION_MS } from "./voice-note.ts";

/**
 * Voice notes (PRD T04) against an in-process Postgres built from the
 * migrations: who can hear one, and that it goes with the conversation, the
 * profile, the account and its time.
 */
describe("exchange voice notes, in the database", () => {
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

  const NOW = Date.UTC(2026, 11, 15, 12);
  const AUDIO = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4]);
  let n = 0;
  async function person(speaks: string, learns: string) {
    const actorId = `voice-${++n}`;
    const made = await optIn(run, actorId, { born: "1990-05-01", adult: true, handle: `Voice ${n}`, avatar: "🦉", speaks: [{ lang: speaks, level: "native" }], learns: [{ lang: learns, level: 2 }] }, NOW);
    assert.ok(made.ok, JSON.stringify(made));
    return { actorId, publicId: made.profile.publicId };
  }
  /** Two people in a conversation in which `b` has answered enough for `a` to send a voice note. */
  async function pair() {
    const a = await person("en", VARIETY_LANG);
    const b = await person(VARIETY_LANG, "en");
    const opened = await start(run, a.actorId, b.publicId, NOW);
    assert.ok(opened.ok);
    for (let i = 0; i < EARLY_REPLIES; i += 1) assert.ok((await send(run, b.actorId, opened.id, `Grüezi ${i}`, NOW)).ok);
    return { a, b, id: opened.id };
  }
  const note = (over: Partial<{ mime: string; audio: Uint8Array; durationMs: number }> = {}) => ({ mime: "audio/webm;codecs=opus", audio: AUDIO, durationMs: 4_000, ...over });

  test("only the two people of the conversation hear it, and it reads as a voice line", async () => {
    const { a, b, id } = await pair();
    const sent = await sendVoice(run, a.actorId, id, note(), NOW);
    assert.ok(sent.ok, JSON.stringify(sent));
    assert.deepEqual(sent.line.voice, { ms: 4000, mime: "audio/webm" });
    assert.equal(sent.line.text, "");

    for (const who of [a.actorId, b.actorId]) {
      const heard = await voiceAudio(run, who, id, sent.line.seq, NOW);
      assert.deepEqual(heard && [...heard.audio], [...AUDIO], who);
    }
    const stranger = await person("en", VARIETY_LANG);
    assert.equal(await voiceAudio(run, stranger.actorId, id, sent.line.seq, NOW), null, "a stranger hears nothing");
    assert.equal(await voiceAudio(run, a.actorId, "AAAAAAAAAAAAAAAA", sent.line.seq, NOW), null);

    const view = await read(run, b.actorId, id, 0, NOW);
    assert.deepEqual(view?.lines.at(-1)?.voice, { ms: 4000, mime: "audio/webm" });
  });

  test("refused before the other person has answered, and for a wrong type, size or length", async () => {
    const a = await person("en", VARIETY_LANG);
    const b = await person(VARIETY_LANG, "en");
    const opened = await start(run, a.actorId, b.publicId, NOW);
    assert.ok(opened.ok);
    assert.deepEqual(await sendVoice(run, a.actorId, opened.id, note(), NOW), { ok: false, error: "early" });
    const { a: x, id } = await pair();
    assert.deepEqual(await sendVoice(run, x.actorId, id, note({ mime: "video/mp4" }), NOW), { ok: false, error: "type" });
    assert.deepEqual(await sendVoice(run, x.actorId, id, note({ audio: new Uint8Array(VOICE_NOTE_MAX_BYTES + 1) }), NOW), { ok: false, error: "size" });
    assert.deepEqual(await sendVoice(run, x.actorId, id, note({ durationMs: 100 }), NOW), { ok: false, error: "length" });
    assert.deepEqual(await sendVoice(run, b.actorId, id, note(), NOW), { ok: false, error: "gone" }, "nobody sends into somebody else's conversation");
  });

  test("a block or a report ends hearing it, at once and both ways", async () => {
    const { a, b, id } = await pair();
    const sent = await sendVoice(run, a.actorId, id, note(), NOW);
    assert.ok(sent.ok);
    assert.ok((await report(run, b.actorId, { conversation: id, profile: a.publicId, block: true }, NOW)).ok);
    assert.equal(await voiceAudio(run, a.actorId, id, sent.line.seq, NOW), null);
    assert.equal(await voiceAudio(run, b.actorId, id, sent.line.seq, NOW), null);
  });

  test("past its time the audio goes and the line says it expired; deleting the profile takes the conversation and its notes", async () => {
    const { a, b, id } = await pair();
    const sent = await sendVoice(run, a.actorId, id, note(), NOW);
    assert.ok(sent.ok);
    const later = NOW + VOICE_NOTE_RETENTION_MS + 60_000;
    // The sweep runs on the next send by anybody, no timer.
    assert.ok((await send(run, b.actorId, id, "Merci!", later)).ok);
    assert.equal(await voiceAudio(run, b.actorId, id, sent.line.seq, later), null);
    const view = await read(run, b.actorId, id, 0, later);
    assert.deepEqual(view?.lines.find((l) => l.seq === sent.line.seq)?.voice, { ms: 4000, mime: null });

    const again = await sendVoice(run, a.actorId, id, note(), later);
    assert.ok(again.ok);
    await remove(run, a.actorId, later);
    const left = await run(`SELECT count(*)::int AS c FROM exchange_voice_notes WHERE conversation_id = $1`, [id]);
    assert.equal(left[0]!.c, 0, "the conversation went with the profile, and its notes with it");
  });

  test("deleting an account takes every voice note of their conversations and leaves others'", async () => {
    const one = await pair();
    const two = await pair();
    assert.ok((await sendVoice(run, one.a.actorId, one.id, note(), NOW)).ok);
    assert.ok((await sendVoice(run, two.a.actorId, two.id, note(), NOW)).ok);
    await eraseExchange(drizzle(db) as never, one.b.actorId);
    const rows = await run(`SELECT conversation_id FROM exchange_voice_notes WHERE conversation_id = ANY($1::text[])`, [[one.id, two.id]]);
    assert.deepEqual(rows.map((r) => r.conversation_id), [two.id]);
  });
});
