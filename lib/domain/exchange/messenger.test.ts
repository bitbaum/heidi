import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY_LANG } from "./languages.ts";
import { PAGE, cleanPrivate, home, list, mark, optIn, read, report, send, showAgain, start, unblock, MAX_PRIVATE } from "./service.ts";
import type { Rewriter } from "./tone.ts";
import * as stammtisch from "../stammtisch/store.ts";
import * as store from "./store.ts";

/**
 * What the messenger needs from the exchange beyond a line and a list
 * (`lib/exchange/messenger-transport.ts`): a send that is not stored twice,
 * a reply, pages, and one reader's own marks (read, pinned, muted, a line off
 * their screen, a conversation cleared). Migration 0042, on PGlite. Every
 * rule of `service.test.ts` still stands; none of this loosens one.
 */
describe("the exchange behind the messenger (migration 0042)", () => {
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
  let n = 0;
  async function person(localSpeaker: boolean) {
    const actorId = `m-actor-${++n}`;
    const result = await optIn(
      run,
      actorId,
      { born: "1990-05-01", adult: true, handle: `Mess ${n}`, avatar: "🦉", speaks: [{ lang: localSpeaker ? VARIETY_LANG : "en", level: "native" }], learns: [{ lang: localSpeaker ? "en" : VARIETY_LANG, level: 1 }] },
      NOW,
    );
    assert.ok(result.ok, JSON.stringify(result));
    return { actorId, publicId: result.profile.publicId };
  }
  const talking = async () => {
    const a = await person(false);
    const b = await person(true);
    const started = await start(run, a.actorId, b.publicId, NOW);
    assert.ok(started.ok);
    return { a, b, id: started.id };
  };
  const say = async (who: { actorId: string }, id: string, text: string, at: number, opts: Parameters<typeof send>[5] = {}) => {
    const sent = await send(run, who.actorId, id, text, at, opts);
    assert.ok(sent.ok, JSON.stringify(sent));
    return sent;
  };
  const texts = async (who: { actorId: string }, id: string) => (await read(run, who.actorId, id, 0, NOW + 60_000))!.lines.map((l) => l.text);
  const rowOf = async (who: { actorId: string }, id: string) => (await list(run, who.actorId, NOW + 60_000)).find((c) => c.id === id);

  test("migration 0042 adds exactly a client id on a message and one table of a reader's marks", () => {
    const sql = readFileSync(new URL("0042_exchange_messenger.sql", DIR), "utf8");
    assert.deepEqual([...sql.matchAll(/CREATE TABLE "(\w+)"/g)].map((m) => m[1]), ["exchange_reads"]);
    assert.deepEqual([...sql.matchAll(/ALTER TABLE "(\w+)" ADD COLUMN "(\w+)"/g)].map((m) => `${m[1]}.${m[2]}`), ["exchange_messages.client_id"]);
    assert.match(sql, /CREATE UNIQUE INDEX "exchange_messages_client_idx" ON "exchange_messages" USING btree \("conversation_id","client_id"\)/);
    assert.match(sql, /REFERENCES "public"\."exchange_conversations"\("id"\) ON DELETE cascade/);
    assert.doesNotMatch(sql, /DROP |ALTER COLUMN|DELETE FROM|UPDATE "/);
  });

  describe("a message may have several lines", () => {
    test("single line breaks stay; empty lines, runs of spaces and invisible characters go; the limit is still 600", async () => {
      assert.equal(cleanPrivate("  Hoi\r\n\n\n  wie   gaht s?​ \n"), "Hoi\nwie gaht s?");
      assert.equal(cleanPrivate("one line"), "one line");
      assert.equal(cleanPrivate(" \n \n"), null);
      assert.equal(cleanPrivate(42), null);
      const { a, b, id } = await talking();
      await say(a, id, "Hoi\n\nzäme", NOW);
      assert.deepEqual(await texts(b, id), ["Hoi\nzäme"]);
      assert.equal(MAX_PRIVATE, 600);
      assert.deepEqual(await send(run, a.actorId, id, `${"x".repeat(300)}\n${"y".repeat(300)}`, NOW), { ok: false, error: "too-long" });
    });
  });

  describe("the same message is never stored twice", () => {
    test("a second send with the same client id answers the stored line: no second row, no second look by the gate", async () => {
      const { a, b, id } = await talking();
      let asked = 0;
      const rewrite: Rewriter = async () => {
        asked += 1;
        return { status: "ok" };
      };
      const first = await say(a, id, "Hoi", NOW, { rewrite, clientId: "m-11111111-aaaa" });
      const again = await say(a, id, "Hoi", NOW + 5_000, { rewrite, clientId: "m-11111111-aaaa" });
      assert.equal(again.seq, first.seq);
      assert.equal(again.line.at, NOW, "the first one, not a new one");
      assert.equal(asked, 1);
      assert.deepEqual(await texts(b, id), ["Hoi"]);
      // The writer's own lines come back with the id their browser gave them; the reader's copy carries none.
      assert.equal((await read(run, a.actorId, id, 0, NOW))!.lines[0]!.clientId, "m-11111111-aaaa");
      assert.equal((await read(run, b.actorId, id, 0, NOW))!.lines[0]!.clientId, null);
    });

    test("a client id is the writer's own and only an id: the other person's id answers nothing, and a string that is not an id is ignored", async () => {
      const { a, b, id } = await talking();
      await say(a, id, "Hoi", NOW, { clientId: "m-22222222-aaaa" });
      assert.deepEqual(await send(run, b.actorId, id, "Grüezi", NOW, { clientId: "m-22222222-aaaa" }), { ok: false, error: "gone" });
      for (const clientId of ["short", "has space in it", "x".repeat(65), 7, null]) await say(a, id, "Nomal", NOW, { clientId });
      assert.equal((await texts(b, id)).length, 6);
      assert.deepEqual(await run(`SELECT client_id FROM exchange_messages WHERE conversation_id = $1 AND client_id IS NOT NULL`, [id]), [{ client_id: "m-22222222-aaaa" }]);
    });

    test("the same client id in another conversation is another message", async () => {
      const one = await talking();
      const two = await talking();
      await say(one.a, one.id, "Hoi", NOW, { clientId: "m-33333333-aaaa" });
      await say(two.a, two.id, "Salü", NOW, { clientId: "m-33333333-aaaa" });
      assert.deepEqual(await texts(two.b, two.id), ["Salü"]);
    });

    test("a retry of a rude line that was never stored meets the gate again: the client id clears nothing", async () => {
      const { a, b, id } = await talking();
      const rewrite: Rewriter = async (_run, _actor, text) => (text === "You idiot" ? { status: "held", code: "unchecked" } : { status: "ok" });
      for (let i = 0; i < 3; i += 1) assert.deepEqual(await send(run, a.actorId, id, "You idiot", NOW, { rewrite, clientId: "m-44444444-aaaa" }), { ok: false, error: "held", code: "unchecked" });
      assert.deepEqual(await texts(b, id), []);
    });
  });

  describe("a reply", () => {
    test("names the line it answers; both readers get the quote; a line of another conversation, or none, is no reply", async () => {
      const { a, b, id } = await talking();
      await say(a, id, "Wie gaht s?", NOW);
      const answer = await say(b, id, "Guet, merci", NOW + 1_000, { replyTo: 1 });
      assert.deepEqual(answer.line.replyTo, { seq: 1, mine: false, text: "Wie gaht s?" });
      assert.deepEqual((await read(run, a.actorId, id, 0, NOW))!.lines[1]!.replyTo, { seq: 1, mine: true, text: "Wie gaht s?" });
      for (const replyTo of [99, 0, -1, "1", 1.5, null]) assert.equal((await say(a, id, "Hm", NOW + 2_000, { replyTo })).line.replyTo, null, String(replyTo));
      // The mark is not a contact flag: the line is not shown as flagged.
      assert.deepEqual(answer.flags, []);
    });
  });

  describe("pages", () => {
    test("the newest page first, then the one before it, with nothing twice and nothing missing", async () => {
      const { a, b, id } = await talking();
      for (let i = 1; i <= PAGE + 15; i += 1) await say(i % 2 ? a : b, id, `line ${i}`, NOW + i);
      const newest = (await read(run, a.actorId, id, 0, NOW + 60_000, { before: null }))!;
      assert.equal(newest.lines.length, PAGE);
      assert.equal(newest.lines.at(-1)!.text, `line ${PAGE + 15}`);
      assert.equal(newest.older, 16);
      const before = (await read(run, a.actorId, id, 0, NOW + 60_000, { before: newest.older }))!;
      assert.deepEqual(before.lines.map((l) => l.seq), Array.from({ length: 15 }, (_, i) => i + 1));
      assert.equal(before.older, null);
      // Without a page it is what it was: everything after a line (the poll).
      assert.equal((await read(run, a.actorId, id, PAGE + 13, NOW + 60_000))!.lines.length, 2);
    });
  });

  describe("one reader's marks", () => {
    test("unread counts the other person's lines after my mark; reading moves it, never back; writing is reading", async () => {
      const { a, b, id } = await talking();
      await say(a, id, "eis", NOW);
      await say(a, id, "zwei", NOW + 1_000);
      assert.equal((await rowOf(b, id))!.unread, 2);
      assert.equal((await rowOf(a, id))!.unread, 0, "my own lines are not unread to me");
      assert.equal(await mark(run, b.actorId, id, { read: 1 }, NOW + 2_000), true);
      assert.equal((await rowOf(b, id))!.unread, 1);
      await mark(run, b.actorId, id, { read: 2 }, NOW + 2_000);
      await mark(run, b.actorId, id, { read: 1 }, NOW + 3_000);
      const row = (await rowOf(b, id))!;
      assert.equal(row.unread, 0);
      assert.equal(row.readAt, NOW + 1_000);
      // The other side sees how far it was read: the "read" tick.
      assert.equal((await rowOf(a, id))!.otherReadAt, NOW + 1_000);
      assert.equal((await read(run, a.actorId, id, 0, NOW + 4_000))!.otherRead, 2);
      await say(a, id, "drü", NOW + 5_000);
      await say(b, id, "vier", NOW + 6_000);
      assert.equal((await rowOf(b, id))!.unread, 0, "whoever answers has read what they answer");
      // By a moment, when the number is not known; a line beyond the last, or nonsense, marks nothing.
      const two = await talking();
      await say(two.a, two.id, "eis", NOW);
      await say(two.a, two.id, "zwei", NOW + 10_000);
      await mark(run, two.b.actorId, two.id, { readAt: NOW + 5_000 }, NOW + 20_000);
      assert.equal((await rowOf(two.b, two.id))!.unread, 1);
      for (const given of [{ read: 99 }, { read: "2" }, { read: -1 }, {}]) assert.equal(await mark(run, two.b.actorId, two.id, given, NOW + 20_000), false);
      assert.equal((await rowOf(two.b, two.id))!.unread, 1);
    });

    test("pin and mute are mine alone, and a pinned conversation leads the list", async () => {
      const one = await talking();
      await say(one.a, one.id, "alt", NOW);
      const other = await person(true);
      const second = await start(run, one.a.actorId, other.publicId, NOW);
      assert.ok(second.ok);
      await say(one.a, second.id, "neu", NOW + 10_000);
      assert.deepEqual((await list(run, one.a.actorId, NOW + 60_000)).map((c) => c.id), [second.id, one.id]);
      await mark(run, one.a.actorId, one.id, { pinned: true, muted: true }, NOW);
      const mine = await list(run, one.a.actorId, NOW + 60_000);
      assert.deepEqual(mine.map((c) => [c.id, c.pinned, c.muted]), [[one.id, true, true], [second.id, false, false]]);
      const theirs = (await rowOf(one.b, one.id))!;
      assert.deepEqual([theirs.pinned, theirs.muted], [false, false]);
      await mark(run, one.a.actorId, one.id, { pinned: false }, NOW);
      assert.equal((await rowOf(one.a, one.id))!.pinned, false);
    });

    test("«delete for me» takes one line off MY screen only: the other person keeps it, a report still carries it, and a reply to it quotes nothing for me", async () => {
      const { a, b, id } = await talking();
      await say(b, id, "Du bisch blöd", NOW);
      await say(b, id, "Sorry", NOW + 1_000);
      await say(a, id, "Scho guet", NOW + 2_000, { replyTo: 1 });
      await mark(run, a.actorId, id, { hide: 1 }, NOW + 3_000);
      await mark(run, a.actorId, id, { hide: 1 }, NOW + 3_000);
      assert.deepEqual(await texts(a, id), ["Sorry", "Scho guet"]);
      assert.equal((await read(run, a.actorId, id, 0, NOW + 4_000))!.lines[1]!.replyTo, null);
      assert.deepEqual(await texts(b, id), ["Du bisch blöd", "Sorry", "Scho guet"]);
      assert.equal((await read(run, a.actorId, id, 0, NOW + 4_000, { before: null }))!.lines.length, 2, "nor on a page");
      await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult" }, NOW + 5_000);
      const [row] = await run(`SELECT excerpt FROM stammtisch_reports WHERE reporter_id = $1`, [a.actorId]);
      assert.match(JSON.stringify(row!.excerpt), /Du bisch blöd/, "the line is still there for the team");
    });

    test("the preview in my list is the newest line I can still see", async () => {
      const { a, b, id } = await talking();
      await say(b, id, "eis", NOW);
      await say(b, id, "zwei", NOW + 1_000);
      assert.deepEqual((await rowOf(a, id))!.last, { seq: 2, mine: false, body: "zwei", at: NOW + 1_000 });
      await mark(run, a.actorId, id, { hide: 2 }, NOW + 2_000);
      assert.equal((await rowOf(a, id))!.last!.body, "eis");
      assert.equal((await rowOf(b, id))!.last!.body, "zwei");
    });

    test("«delete conversation» clears it for me: off my list and empty until a new line arrives; the other person keeps everything", async () => {
      const { a, b, id } = await talking();
      await say(a, id, "eis", NOW);
      await say(b, id, "zwei", NOW + 1_000);
      await mark(run, a.actorId, id, { clear: true }, NOW + 2_000);
      assert.equal(await rowOf(a, id), undefined);
      assert.deepEqual(await texts(a, id), []);
      assert.deepEqual(await texts(b, id), ["eis", "zwei"]);
      assert.ok(await rowOf(b, id));
      await say(b, id, "drü", NOW + 3_000);
      const back = (await rowOf(a, id))!;
      assert.equal(back.unread, 1);
      assert.equal(back.last!.body, "drü");
      assert.deepEqual(await texts(a, id), ["drü"], "what was cleared stays cleared");
      // Nothing was deleted: both lines are still rows.
      assert.equal((await run(`SELECT 1 FROM exchange_messages WHERE conversation_id = $1`, [id])).length, 3);
    });

    test("«delete conversation» with no line in it stays deleted for me, however often I load, until the other person writes", async () => {
      const { a, b, id } = await talking();
      assert.equal((await rowOf(a, id))!.last, null, "listed while it is empty");
      assert.equal(await mark(run, a.actorId, id, { clear: true }, NOW), true);
      for (let load = 0; load < 2; load += 1) {
        assert.equal(await rowOf(a, id), undefined);
        assert.deepEqual((await home(run, a.actorId, NOW + 60_000)).conversations, []);
      }
      // A second delete, and the other marks, do not bring it back.
      await mark(run, a.actorId, id, { clear: true, muted: true, readAt: NOW }, NOW + 1_000);
      assert.equal(await rowOf(a, id), undefined);
      assert.ok(await rowOf(b, id), "the other person keeps it");
      await say(b, id, "Hoi", NOW + 2_000);
      const back = (await rowOf(a, id))!;
      assert.deepEqual([back.last!.body, back.unread], ["Hoi", 1]);
      assert.deepEqual(await texts(a, id), ["Hoi"], "the first line is not swallowed");
      await mark(run, a.actorId, id, { clear: true }, NOW + 3_000);
      assert.equal(await rowOf(a, id), undefined);
    });

    test("marks are the reader's own: somebody outside the conversation sets none, and reads none", async () => {
      const { a, id } = await talking();
      await say(a, id, "Hoi", NOW);
      const stranger = await person(true);
      for (const given of [{ read: 1 }, { pinned: true }, { muted: true }, { hide: 1 }, { clear: true }]) assert.equal(await mark(run, stranger.actorId, id, given, NOW), false);
      assert.equal(await mark(run, a.actorId, "not-an-id", { read: 1 }, NOW), false);
      assert.deepEqual(await run(`SELECT 1 FROM exchange_reads WHERE actor_id = $1`, [stranger.actorId]), []);
      assert.equal(await read(run, stranger.actorId, id, 0, NOW, { before: null }), null);
      assert.deepEqual(await list(run, stranger.actorId, NOW), []);
    });

    test("the list follows the rules of a conversation: a blocked or reported person's conversation leaves it at once, and marks go with a deleted profile", async () => {
      const { a, b, id } = await talking();
      await say(b, id, "Hoi", NOW);
      await mark(run, a.actorId, id, { read: 1, pinned: true }, NOW);
      await report(run, a.actorId, { profile: b.publicId, block: true }, NOW);
      assert.equal(await rowOf(a, id), undefined);
      assert.equal(await rowOf(b, id), undefined);
      assert.equal(await read(run, b.actorId, id, 0, NOW, { before: null }), null);
      await store.deleteProfile(run, a.actorId);
      assert.deepEqual(await run(`SELECT 1 FROM exchange_reads WHERE conversation_id = $1`, [id]), []);
    });

    test("a report without the block leaves blocking one tap away: the person is off my lists, and «only block» still reaches them", async () => {
      const { a, b, id } = await talking();
      await say(b, id, "Hoi", NOW);
      assert.deepEqual(await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult" }, NOW), { ok: true, reported: true, blocked: false });
      assert.equal(await rowOf(a, id), undefined, "gone from my list, so the button cannot be there");
      const blocks = () => run(`SELECT 1 FROM stammtisch_blocks WHERE actor_id = $1 AND blocked_id = $2`, [a.actorId, b.actorId]);
      assert.equal((await blocks()).length, 0);
      // What the button on the confirmation sends: the profile and the block, no reason.
      assert.deepEqual(await report(run, a.actorId, { profile: b.publicId, block: true }, NOW + 1_000), { ok: true, reported: false, blocked: true });
      assert.equal((await blocks()).length, 1);
      assert.equal((await run(`SELECT 1 FROM stammtisch_reports WHERE reporter_id = $1`, [a.actorId])).length, 1, "the report stays, and there is no second one");
    });

    describe("whom I reported or blocked, in my profile sheet", () => {
      const off = async (who: { actorId: string }) => (await home(run, who.actorId, NOW + 60_000)).off.map((p) => [p.publicId, p.blocked]);

      test("a reported person can still be blocked, and unblocked, after a reload; the report keeps them off my lists throughout", async () => {
        const { a, b, id } = await talking();
        await say(b, id, "Hoi", NOW);
        assert.deepEqual(await off(a), []);
        await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult" }, NOW);
        assert.deepEqual(await off(a), [[b.publicId, false]]);
        await report(run, a.actorId, { profile: b.publicId, block: true }, NOW + 1_000);
        assert.deepEqual(await off(a), [[b.publicId, true]]);
        assert.equal(await rowOf(b, id), undefined, "a block works both ways");
        assert.equal(await unblock(run, a.actorId, b.publicId, NOW + 2_000), true);
        assert.deepEqual(await off(a), [[b.publicId, false]]);
        assert.equal(await rowOf(a, id), undefined, "the report still stands");
        assert.ok(await rowOf(b, id));
        assert.deepEqual(await off(b), [], "nobody is told who reported or blocked them");
      });

      test("«show again» after a report and an unblock: both see each other and can write; the report stays with the team", async () => {
        const { a, b, id } = await talking();
        await say(b, id, "Hoi", NOW);
        await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult", block: true }, NOW);
        await unblock(run, a.actorId, b.publicId, NOW + 1_000);
        const partners = async (who: { actorId: string }) => (await home(run, who.actorId, NOW + 60_000)).partners.map((p) => p.publicId);
        assert.equal((await partners(a)).includes(b.publicId), false, "the unblock alone does not bring them back");
        assert.equal(await read(run, a.actorId, id, 0, NOW + 60_000), null);

        assert.equal(await showAgain(run, a.actorId, b.publicId, NOW + 2_000), true);
        assert.deepEqual(await off(a), []);
        assert.ok((await partners(a)).includes(b.publicId));
        assert.ok((await partners(b)).includes(a.publicId));
        assert.ok(await rowOf(a, id));
        assert.ok(await rowOf(b, id));
        await say(a, id, "Sali", NOW + 3_000);
        await say(b, id, "Guete Morge", NOW + 4_000);
        for (const who of [a, b]) assert.deepEqual(await texts(who, id), ["Hoi", "Sali", "Guete Morge"]);

        assert.equal(await store.openReporters(run, b.actorId), 1, "the report is still open");
        await showAgain(run, a.actorId, b.publicId, NOW + 5_000);
        const log = await run(`SELECT action FROM exchange_moderation_log WHERE actor_id = $1 ORDER BY id`, [a.actorId]);
        assert.deepEqual(log.map((r) => r.action), ["report", "block", "unblock", "shown_again"], "a second tap logs nothing");
      });

      test("«show again» ends only my own hiding: a block, mine or theirs, and their report of me stand", async () => {
        const { a, b, id } = await talking();
        await report(run, a.actorId, { profile: b.publicId, reason: "insult", block: true }, NOW);
        await showAgain(run, a.actorId, b.publicId, NOW);
        assert.deepEqual(await off(a), [[b.publicId, true]], "still blocked by me");
        await unblock(run, a.actorId, b.publicId, NOW);
        await report(run, b.actorId, { profile: a.publicId, reason: "insult" }, NOW);
        await showAgain(run, a.actorId, b.publicId, NOW);
        assert.equal(await rowOf(b, id), undefined, "b reported a, and b alone can end that");
        await report(run, b.actorId, { profile: a.publicId, block: true }, NOW);
        assert.equal(await showAgain(run, a.actorId, b.publicId, NOW), true);
        assert.equal(await store.cut(run, a.actorId, b.actorId), true);
        for (const bad of [undefined, 7, "nope", "AAAAAAAAAAAA"]) assert.equal(await showAgain(run, a.actorId, bad, NOW), false);
      });

      test("a block without a report, also of somebody I never wrote with, is taken back whole", async () => {
        const { a, b, id } = await talking();
        const other = await person(true);
        await report(run, a.actorId, { profile: b.publicId, block: true }, NOW);
        await report(run, a.actorId, { profile: other.publicId, block: true }, NOW + 1_000);
        assert.deepEqual(await off(a), [[other.publicId, true], [b.publicId, true]], "newest first");
        await unblock(run, a.actorId, b.publicId, NOW + 2_000);
        await unblock(run, a.actorId, other.publicId, NOW + 2_000);
        assert.deepEqual(await off(a), []);
        assert.ok(await rowOf(a, id));
        assert.equal((await start(run, a.actorId, other.publicId, NOW + 3_000)).ok, true);
        const log = await run(`SELECT action FROM exchange_moderation_log WHERE actor_id = $1 ORDER BY id`, [a.actorId]);
        assert.deepEqual(log.map((r) => r.action), ["block", "block", "unblock", "unblock"]);
      });

      test("I take back only my own block, and nobody by an id that is not one", async () => {
        const { a, b } = await talking();
        await report(run, b.actorId, { profile: a.publicId, block: true }, NOW);
        assert.equal(await unblock(run, a.actorId, b.publicId, NOW), true);
        assert.equal(await store.cut(run, a.actorId, b.actorId), true);
        for (const id of [undefined, 7, "nope", "AAAAAAAAAAAA"]) assert.equal(await unblock(run, a.actorId, id, NOW), false);
      });

      test("a block made at a table does not tell me which exchange profile that person has", async () => {
        const a = await person(false);
        const b = await person(true);
        await stammtisch.block(run, a.actorId, b.actorId, NOW);
        assert.deepEqual(await off(a), []);
      });
    });

    test("the confirmation of a report that did not block carries the «only block» button", () => {
      const screen = readFileSync(new URL("../../../app/[locale]/_components/stammtisch/exchange/messenger.tsx", import.meta.url), "utf8");
      assert.match(screen, /setNotice\(\{ text: x\[done\], block: done === "reported" \? reporting\.profile : undefined \}\)/);
      assert.match(screen, /\{notice\?\.block && \(\s*<button[^>]*onClick=\{\(\) => blockReported\(notice\.block!\)\}[^>]*>\s*\{x\.blockOnly\}/);
      // Never «No report was sent»: one was.
      assert.match(screen, /got\.ok \? \{ text: x\.reportedBlocked \}/);
    });
  });
});
