import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { VARIETY_LANG } from "./languages.ts";
import { moderationOf } from "./moderation.ts";
import {
  DAY_MS,
  EARLY_REPLIES,
  EXCHANGE_MESSAGE_RETENTION_DAYS,
  EXCHANGE_MESSAGE_RETENTION_MS,
  MAX_NEW_PER_DAY,
  home,
  optIn,
  read,
  remove,
  removeForGood,
  report,
  send,
  setVisible,
  start,
} from "./service.ts";
import type { Rewriter, ToneVerdict } from "./tone.ts";
import * as store from "./store.ts";

/**
 * Language exchange against a real Postgres (in process), with the schema
 * built from the migration files the deploy applies: the safety minimum's
 * tests (block visibility, report auto-hide, contact filter, rate limits,
 * adult-to-minor contact impossible), each on the server, not in a screen.
 */
describe("language exchange, in the database", () => {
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
  /** A fresh adult who speaks English and learns the course: everybody's mutual match with `local`. */
  async function person(over: Record<string, unknown> = {}): Promise<{ actorId: string; publicId: string }> {
    const actorId = `actor-${++n}`;
    const result = await optIn(
      run,
      actorId,
      {
        born: "1990-05-01",
        adult: true,
        handle: `Person ${n}`,
        avatar: "🦉",
        city: "Zürich",
        speaks: [{ lang: "en", level: "native" }],
        learns: [{ lang: VARIETY_LANG, level: 1 }],
        ...over,
      },
      NOW,
    );
    assert.ok(result.ok, JSON.stringify(result));
    return { actorId, publicId: result.profile.publicId };
  }
  const local = (over: Record<string, unknown> = {}) => person({ speaks: [{ lang: VARIETY_LANG, level: "native" }], learns: [{ lang: "en", level: 2 }], ...over });
  const listed = async (viewer: string, publicId: string) => (await home(run, viewer, NOW)).partners.some((p) => p.publicId === publicId);

  describe("the age gate", () => {
    test("missing date of birth refused, under 18 refused, nothing stored", async () => {
      const base = { adult: true, handle: "Kid", speaks: [{ lang: "en" }], learns: [{ lang: VARIETY_LANG }] };
      assert.deepEqual(await optIn(run, "kid-1", base, NOW), { ok: false, error: "dob" });
      assert.deepEqual(await optIn(run, "kid-1", { ...base, born: "2010-01-01" }, NOW), { ok: false, error: "minor" });
      assert.deepEqual(await optIn(run, "kid-1", { ...base, born: "1990-01-01", adult: false }, NOW), { ok: false, error: "statement" });
      assert.equal(await store.profileOf(run, "kid-1"), null);
      assert.equal((await stammtisch.person(run, "kid-1")).adultAt, null);
    });

    test("an adult who opts in is also through the Stammtisch's adult gate", async () => {
      const a = await person();
      assert.notEqual((await stammtisch.person(run, a.actorId)).adultAt, null);
    });

    test("a handle with a phone number in it is no handle", async () => {
      assert.deepEqual(await optIn(run, "x-1", { born: "1990-01-01", adult: true, handle: "Anna 0791234567", speaks: [{ lang: "en" }], learns: [{ lang: "de" }] }, NOW), {
        ok: false,
        error: "handle",
      });
    });
  });

  describe("adult-to-minor contact is impossible, on the server", () => {
    test("a row that says under 18 is never listed, never started, never written to, never read", async () => {
      const adult = await person();
      // A row the opt-in would never write: put there directly, as a bug or an edit would.
      await run(
        `INSERT INTO exchange_profiles (actor_id, public_id, handle, avatar, born, adult_at, speaks, learns) VALUES ('minor-1', 'MINORMINOR01', 'Minor', '🦊', '2012-01-01', now(), $1::jsonb, $2::jsonb)`,
        [JSON.stringify([{ lang: VARIETY_LANG, level: "native" }]), JSON.stringify([{ lang: "en", level: 1 }])],
      );
      assert.equal(await listed(adult.actorId, "MINORMINOR01"), false);
      assert.deepEqual(await start(run, adult.actorId, "MINORMINOR01", NOW), { ok: false, error: "gone" });
      assert.equal(await store.reachableProfile(run, adult.actorId, "MINORMINOR01", NOW), null);
      // Even a conversation that exists (by the same kind of bug) carries nothing either way.
      await run(`INSERT INTO exchange_conversations (id, a, b, started_by) VALUES ('MINORCONVERSA01', $1, 'minor-1', $1)`, [adult.actorId]);
      assert.deepEqual(await send(run, adult.actorId, "MINORCONVERSA01", "Hoi", NOW), { ok: false, error: "gone" });
      assert.deepEqual(await send(run, "minor-1", "MINORCONVERSA01", "Hoi", NOW), { ok: false, error: "gone" });
      assert.equal(await read(run, adult.actorId, "MINORCONVERSA01", 0, NOW), null);
      // And the minor sees nobody: their own row is not usable.
      assert.deepEqual(await start(run, "minor-1", adult.publicId, NOW), { ok: false, error: "profile" });
    });
  });

  describe("matching and messages", () => {
    test("a mutual match is listed and can be written to; the other reads it", async () => {
      const a = await person();
      const b = await local();
      const list = (await home(run, a.actorId, NOW)).partners;
      const found = list.find((p) => p.publicId === b.publicId);
      assert.ok(found?.mutual);
      assert.equal(JSON.stringify(list).includes(b.actorId), false, "an account id never reaches the browser");
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      const sent = await send(run, a.actorId, started.id, "Grüezi, wie gaht s?", NOW);
      assert.ok(sent.ok);
      const seen = await read(run, b.actorId, started.id, 0, NOW);
      assert.deepEqual(seen?.lines.map((l) => [l.text, l.mine]), [["Grüezi, wie gaht s?", false]]);
      assert.equal(seen?.other.publicId, a.publicId);
      // A stranger reads nothing of it.
      const c = await person();
      assert.equal(await read(run, c.actorId, started.id, 0, NOW), null);
      assert.deepEqual(await send(run, c.actorId, started.id, "Hallo", NOW), { ok: false, error: "gone" });
    });

    test("hide is one tap out of every list; delete removes the profile and its conversations", async () => {
      const a = await person();
      const b = await local();
      assert.equal(await listed(a.actorId, b.publicId), true);
      await setVisible(run, b.actorId, false, NOW);
      assert.equal(await listed(a.actorId, b.publicId), false);
      assert.deepEqual(await start(run, a.actorId, b.publicId, NOW), { ok: false, error: "gone" });
      await setVisible(run, b.actorId, true, NOW);
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      await remove(run, b.actorId);
      assert.equal(await listed(a.actorId, b.publicId), false);
      assert.equal(await read(run, a.actorId, started.id, 0, NOW), null);
      assert.equal((await home(run, a.actorId, NOW)).conversations.length, 0);
    });
  });

  describe("block visibility, both directions", () => {
    test("a block hides each from the other: lists, profile reads, conversations, messages", async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      assert.ok((await send(run, b.actorId, started.id, "Hoi!", NOW)).ok);
      assert.deepEqual(await report(run, b.actorId, { profile: a.publicId, block: true }, NOW), { ok: true, reported: false, blocked: true });
      for (const [viewer, other] of [
        [a, b],
        [b, a],
      ] as const) {
        assert.equal(await listed(viewer.actorId, other.publicId), false, "list");
        assert.equal(await store.reachableProfile(run, viewer.actorId, other.publicId, NOW), null, "profile fetch");
        assert.deepEqual(await start(run, viewer.actorId, other.publicId, NOW), { ok: false, error: "gone" }, "new conversation");
        assert.equal(await read(run, viewer.actorId, started.id, 0, NOW), null, "messages");
        assert.deepEqual(await send(run, viewer.actorId, started.id, "Hallo?", NOW), { ok: false, error: "gone" }, "send");
        assert.equal((await home(run, viewer.actorId, NOW)).conversations.some((c) => c.id === started.id), false, "conversation list");
      }
    });
  });

  describe("report auto-hide", () => {
    test("a report hides for the reporter at once and queues for the owner", async () => {
      const reporter = await person();
      const target = await local();
      const other = await person();
      assert.deepEqual(await report(run, reporter.actorId, { profile: target.publicId, reason: "insult" }, NOW), { ok: true, reported: true, blocked: false });
      assert.equal(await listed(reporter.actorId, target.publicId), false);
      assert.equal(await listed(other.actorId, target.publicId), true, "one report hides for the reporter only");
      const queued = (await stammtisch.openReports(run)).filter((r) => r.reportedId === target.actorId);
      assert.equal(queued.length, 1);
      assert.equal(queued[0]!.tableId, "exchange");
    });

    test("three distinct reporters hold the profile until reviewed; the same reporter twice counts once", async () => {
      const target = await local();
      const viewer = await person();
      const [r1, r2, r3] = [await person(), await person(), await person()];
      await report(run, r1.actorId, { profile: target.publicId, reason: "insult" }, NOW);
      await report(run, r1.actorId, { profile: target.publicId, reason: "sexual" }, NOW);
      await report(run, r2.actorId, { profile: target.publicId, reason: "insult" }, NOW);
      assert.equal(await listed(viewer.actorId, target.publicId), true, "two distinct reporters: still listed");
      await report(run, r3.actorId, { profile: target.publicId, reason: "other" }, NOW);
      assert.equal(await listed(viewer.actorId, target.publicId), false, "three distinct reporters: held");
      assert.deepEqual(await start(run, viewer.actorId, target.publicId, NOW), { ok: false, error: "gone" });
      // Reviewed: the owner dismisses the open reports, and the profile is back.
      for (const r of (await stammtisch.openReports(run)).filter((x) => x.reportedId === target.actorId)) await stammtisch.resolveReport(run, r.id, "dismissed", NOW);
      assert.equal(await listed(viewer.actorId, target.publicId), true);
    });

    test("a report from a conversation keeps the reported person's messages for the owner", async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      await send(run, b.actorId, started.id, "Du bisch blöd", NOW);
      await report(run, a.actorId, { profile: b.publicId, conversation: started.id, reason: "insult" }, NOW);
      const r = (await stammtisch.openReports(run)).find((x) => x.reportedId === b.actorId)!;
      assert.equal(r.tableId, `exchange:${started.id}`);
      assert.ok(r.excerpt.some((line) => line.body === "Du bisch blöd"));
    });

    test("a suspension takes a profile out of every list", async () => {
      const target = await local();
      const viewer = await person();
      await stammtisch.suspend(run, target.actorId, NOW + DAY_MS, NOW);
      assert.equal(await listed(viewer.actorId, target.publicId), false);
      assert.deepEqual(await start(run, target.actorId, viewer.publicId, NOW), { ok: false, error: "suspended" });
    });
  });

  describe("the contact filter, in a conversation", () => {
    test("early messages: phone, email and link refused; payment always refused; once the partner has answered: sent with a flag", async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      assert.deepEqual(await send(run, a.actorId, started.id, "Ruef mi a: 0 7 9 1 2 3 4 5 6 7", NOW), { ok: false, error: "contact", kinds: ["phone"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "anna at gmail dot com", NOW), { ok: false, error: "contact", kinds: ["email"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "TWINT mir 20.-", NOW), { ok: false, error: "payment" });
      assert.equal((await read(run, a.actorId, started.id, 0, NOW))?.early, true);
      // A short window: the partner answers EARLY_REPLIES times, in a normal back-and-forth.
      for (let i = 0; i < EARLY_REPLIES; i++) {
        assert.ok((await send(run, a.actorId, started.id, `Frag ${i}`, NOW)).ok);
        assert.ok((await send(run, b.actorId, started.id, `Antwort ${i}`, NOW)).ok);
      }
      const later = await send(run, a.actorId, started.id, "079 123 45 67", NOW);
      assert.ok(later.ok && later.flags.includes("phone"));
      assert.deepEqual(await send(run, a.actorId, started.id, "IBAN CH93 0076 2011 6238 5295 7", NOW), { ok: false, error: "payment" });
      const seen = await read(run, b.actorId, started.id, 0, NOW);
      assert.deepEqual(seen?.lines.at(-1)?.flags, ["phone"]);
      assert.equal((await read(run, a.actorId, started.id, 0, NOW))?.early, false);
    });

    test("20 unanswered messages do not unlock phone, email or links", async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      for (let i = 0; i < 20; i++) assert.ok((await send(run, a.actorId, started.id, `Hallo ${i}?`, NOW)).ok);
      assert.deepEqual(await send(run, a.actorId, started.id, "079 123 45 67", NOW), { ok: false, error: "contact", kinds: ["phone"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "anna@example.com", NOW), { ok: false, error: "contact", kinds: ["email"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "lueg uf https://example.com/x", NOW), { ok: false, error: "contact", kinds: ["link"] });
      // Two answers are not three.
      for (let i = 0; i < EARLY_REPLIES - 1; i++) assert.ok((await send(run, b.actorId, started.id, `Ja ${i}`, NOW)).ok);
      assert.deepEqual(await send(run, a.actorId, started.id, "079 123 45 67", NOW), { ok: false, error: "contact", kinds: ["phone"] });
      // The window is each person's own: the one who was written to twenty times has a partner who wrote, and may.
      const theirs = await send(run, b.actorId, started.id, "079 123 45 67", NOW);
      assert.ok(theirs.ok && theirs.flags.includes("phone"));
    });
  });

  describe("rate limits", () => {
    test("the eleventh new conversation in 24 hours is refused; an existing one is free; a day later there is room", async () => {
      const busy = await person();
      const targets = [];
      for (let i = 0; i < MAX_NEW_PER_DAY + 1; i++) targets.push(await local());
      for (let i = 0; i < MAX_NEW_PER_DAY; i++) assert.ok((await start(run, busy.actorId, targets[i]!.publicId, NOW + i)).ok, `conversation ${i + 1}`);
      assert.deepEqual(await start(run, busy.actorId, targets[MAX_NEW_PER_DAY]!.publicId, NOW + 100), { ok: false, error: "limit" });
      assert.ok((await start(run, busy.actorId, targets[0]!.publicId, NOW + 101)).ok, "opening one they already have costs nothing");
      assert.equal((await home(run, busy.actorId, NOW + 102)).left, 0);
      assert.ok((await start(run, busy.actorId, targets[MAX_NEW_PER_DAY]!.publicId, NOW + DAY_MS + 1000)).ok);
    });
  });

  describe("the daily cap cannot be got around", () => {
    test("fifteen starts at once: exactly ten open", async () => {
      const busy = await person();
      const targets = [];
      for (let i = 0; i < 15; i++) targets.push(await local());
      const results = await Promise.all(targets.map((t) => start(run, busy.actorId, t.publicId, NOW)));
      assert.equal(results.filter((r) => r.ok).length, MAX_NEW_PER_DAY);
      assert.equal(results.filter((r) => !r.ok && r.error === "limit").length, 15 - MAX_NEW_PER_DAY);
      assert.equal((await run(`SELECT 1 FROM exchange_conversations WHERE started_by = $1`, [busy.actorId])).length, MAX_NEW_PER_DAY);
    });

    test("deleting the profile and making it again does not give the day back", async () => {
      const busy = await person();
      const targets = [];
      for (let i = 0; i < MAX_NEW_PER_DAY + 1; i++) targets.push(await local());
      for (let i = 0; i < MAX_NEW_PER_DAY; i++) assert.ok((await start(run, busy.actorId, targets[i]!.publicId, NOW)).ok);
      await remove(run, busy.actorId, NOW);
      assert.equal(await store.profileOf(run, busy.actorId), null);
      const again = await optIn(run, busy.actorId, { born: "1990-05-01", adult: true, handle: "Again", speaks: [{ lang: "en", level: "native" }], learns: [{ lang: VARIETY_LANG, level: 1 }] }, NOW + 1000);
      assert.ok(again.ok);
      assert.equal((await home(run, busy.actorId, NOW + 1000)).left, 0);
      assert.deepEqual(await start(run, busy.actorId, targets[MAX_NEW_PER_DAY]!.publicId, NOW + 2000), { ok: false, error: "limit" });
      assert.ok((await start(run, busy.actorId, targets[MAX_NEW_PER_DAY]!.publicId, NOW + DAY_MS + 3000)).ok, "a day later there is room");
    });

    test("opening a pair that already has a conversation takes no slot, whoever opens it", async () => {
      const a = await person();
      const b = await local();
      assert.ok((await start(run, a.actorId, b.publicId, NOW)).ok);
      assert.ok((await start(run, b.actorId, a.publicId, NOW)).ok);
      assert.equal((await home(run, b.actorId, NOW)).left, MAX_NEW_PER_DAY);
      assert.equal((await home(run, a.actorId, NOW)).left, MAX_NEW_PER_DAY - 1);
    });
  });

  describe("held, cut off, suspended, removed: no writing, no reading, in nobody's list", () => {
    const talking = async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      assert.ok((await send(run, a.actorId, started.id, "Hoi", NOW)).ok);
      assert.ok((await send(run, b.actorId, started.id, "Hoi zäme", NOW)).ok);
      return { a, b, id: started.id };
    };
    const inList = async (viewer: string, id: string) => (await home(run, viewer, NOW)).conversations.some((c) => c.id === id);
    const silenced = async (who: { actorId: string }, partner: { actorId: string }, id: string) => {
      assert.deepEqual(await send(run, who.actorId, id, "No öppis", NOW), { ok: false, error: "suspended" }, "cannot write to a partner they already have");
      assert.equal(await read(run, who.actorId, id, 0, NOW), null, "cannot read");
      assert.equal((await home(run, who.actorId, NOW)).conversations.length, 0, "has no conversation list");
      assert.equal((await home(run, who.actorId, NOW)).partners.length, 0, "finds nobody");
      assert.equal(await inList(partner.actorId, id), false, "is in nobody's list");
      assert.equal(await read(run, partner.actorId, id, 0, NOW), null, "their lines are off the partner's screen");
      assert.deepEqual(await send(run, partner.actorId, id, "Bisch no da?", NOW), { ok: false, error: "gone" });
    };

    test("three distinct reporters: held until reviewed, then back", async () => {
      const { a, b, id } = await talking();
      for (const r of [await person(), await person(), await person()]) await report(run, r.actorId, { profile: b.publicId, reason: "insult" }, NOW);
      await silenced(b, a, id);
      for (const r of (await stammtisch.openReports(run)).filter((x) => x.reportedId === b.actorId)) await stammtisch.resolveReport(run, r.id, "dismissed", NOW);
      assert.ok((await send(run, b.actorId, id, "Wider da", NOW)).ok);
      assert.equal(await inList(a.actorId, id), true);
    });

    test("suspended by the owner or by the Stammtisch", async () => {
      const { a, b, id } = await talking();
      await stammtisch.suspend(run, b.actorId, NOW + DAY_MS, NOW);
      await silenced(b, a, id);
    });

    test("a report takes the reported person off the REPORTER's screen at once, with no second tap; it is not a block, so the other side is unchanged", async () => {
      const { a, b, id } = await talking();
      const c = await person();
      const other = await start(run, c.actorId, b.publicId, NOW);
      assert.ok(other.ok);
      assert.deepEqual(await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult" }, NOW), { ok: true, reported: true, blocked: false });
      assert.equal(await read(run, a.actorId, id, 0, NOW), null, "the reporter no longer sees the reported messages");
      assert.equal(await inList(a.actorId, id), false);
      assert.equal(await listed(a.actorId, b.publicId), false, "nor the person among their partners");
      assert.deepEqual(await send(run, a.actorId, id, "Hoi", NOW), { ok: false, error: "gone" }, "and does not write to them");
      // One way: nobody was blocked. The reported person's side is as it was, and they are not told.
      assert.deepEqual(await run(`SELECT 1 FROM stammtisch_blocks WHERE actor_id = $1 OR blocked_id = $1`, [a.actorId]), []);
      assert.ok(await read(run, b.actorId, id, 0, NOW));
      assert.ok((await send(run, b.actorId, id, "Was isch?", NOW)).ok);
      assert.equal(await read(run, a.actorId, id, 0, NOW), null, "what they write after it never reaches the reporter");
      // One report is not a verdict: everybody else still talks to them.
      assert.ok((await send(run, b.actorId, other.id, "Hoi", NOW)).ok);
    });

    test("«also block» is its own choice: ticked, the two are cut both ways; a block alone files no report", async () => {
      const { a, b, id } = await talking();
      assert.deepEqual(await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "insult", block: true }, NOW), { ok: true, reported: true, blocked: true });
      assert.equal(await read(run, b.actorId, id, 0, NOW), null);
      assert.deepEqual(await send(run, b.actorId, id, "Was isch?", NOW), { ok: false, error: "gone" });
      assert.equal(await listed(b.actorId, a.publicId), false);
      const two = await talking();
      const before = (await run(`SELECT count(*) AS c FROM stammtisch_reports`, []))[0]!.c;
      assert.deepEqual(await report(run, two.a.actorId, { profile: two.b.publicId, conversation: two.id, block: true }, NOW), { ok: true, reported: false, blocked: true });
      assert.equal((await run(`SELECT count(*) AS c FROM stammtisch_reports`, []))[0]!.c, before);
      assert.equal(await read(run, two.b.actorId, two.id, 0, NOW), null);
    });

    test("a report may carry a short note in the reporter's own words: kept in the excerpt, marked, cut at 300, contact details marked", async () => {
      const excerptOf = async (reporter: string) => {
        const [row] = await run(`SELECT excerpt FROM stammtisch_reports WHERE reporter_id = $1`, [reporter]);
        const raw = row!.excerpt;
        return (typeof raw === "string" ? JSON.parse(raw) : raw) as { body: string; flag: string }[];
      };
      const one = await talking();
      await send(run, one.b.actorId, one.id, "Du bisch blöd", NOW);
      await report(run, one.a.actorId, { profile: one.b.publicId, conversation: one.id, reason: "insult", note: "  He keeps asking\nwhere I live.  " }, NOW);
      const first = await excerptOf(one.a.actorId);
      assert.deepEqual(first.at(-1), { body: "He keeps asking\nwhere I live.", flag: "note", at: new Date(NOW).toISOString() });
      assert.ok(first.some((l) => l.body === "Du bisch blöd" && l.flag === "ok"), "the reported person's lines are still there, apart from the note");
      const two = await talking();
      await report(run, two.a.actorId, { profile: two.b.publicId, reason: "other", note: `call me on 079 123 45 67 ${"x".repeat(400)}` }, NOW);
      const second = (await excerptOf(two.a.actorId)).at(-1)!;
      assert.equal(Array.from(second.body).length, 300);
      assert.match(second.flag, /^note:contact:/);
      // No note, an empty one, or something that is not text: no entry.
      for (const note of [undefined, "   ", 42]) {
        const three = await talking();
        await report(run, three.a.actorId, { profile: three.b.publicId, reason: "other", note }, NOW);
        assert.equal((await excerptOf(three.a.actorId)).some((l) => l.flag.startsWith("note")), false);
      }
    });

    test("a row that says under 18 never shows in an adult's conversation list, and reads nothing itself", async () => {
      const adult = await person();
      await run(
        `INSERT INTO exchange_profiles (actor_id, public_id, handle, avatar, born, adult_at, speaks, learns) VALUES ('minor-2', 'MINORMINOR02', 'Minor', '🦊', '2012-01-01', now(), '[]'::jsonb, '[]'::jsonb)`,
        [],
      );
      await run(`INSERT INTO exchange_conversations (id, a, b, started_by) VALUES ('MINORCONVERSA02', $1, 'minor-2', $1)`, [adult.actorId]);
      assert.equal(JSON.stringify(await home(run, adult.actorId, NOW)).includes("MINORMINOR02"), false);
      assert.equal((await store.conversationsFor(run, adult.actorId, NOW)).length, 0);
      assert.equal((await store.conversationsFor(run, "minor-2", NOW)).length, 0);
      assert.equal((await home(run, "minor-2", NOW)).conversations.length, 0);
      assert.equal(await read(run, "minor-2", "MINORCONVERSA02", 0, NOW), null);
    });

    test("a confirmed report removes for good: the profile, its conversations, any way back in", async () => {
      const { a, b, id } = await talking();
      await report(run, a.actorId, { profile: b.publicId, conversation: id, reason: "threat" }, NOW);
      const c = await person();
      await report(run, c.actorId, { profile: b.publicId, reason: "threat" }, NOW);
      const mine = (await stammtisch.openReports(run)).filter((x) => x.reportedId === b.actorId);
      assert.equal(mine.length, 2);
      assert.equal(await removeForGood(run, mine[0]!.id, "the-owner", NOW), true);
      assert.equal(await store.profileOf(run, b.actorId), null);
      assert.equal(await store.conversationOf(run, id), null);
      assert.equal((await run(`SELECT 1 FROM exchange_messages WHERE conversation_id = $1`, [id])).length, 0);
      assert.equal((await stammtisch.openReports(run)).filter((x) => x.reportedId === b.actorId).length, 0, "every open report about them is closed");
      assert.equal((await run(`SELECT 1 FROM stammtisch_reports WHERE reported_id = $1 AND resolution = 'removed'`, [b.actorId])).length, 2);
      // No way back: not the next minute, not after any suspension would have run out.
      const again = { born: "1990-05-01", adult: true, handle: "Back again", speaks: [{ lang: VARIETY_LANG, level: "native" }], learns: [{ lang: "en", level: 2 }] };
      assert.deepEqual(await optIn(run, b.actorId, again, NOW + 1000), { ok: false, error: "suspended" });
      assert.deepEqual(await optIn(run, b.actorId, again, NOW + 400 * DAY_MS), { ok: false, error: "suspended" });
      assert.equal(await store.isBanned(run, b.actorId), true);
      assert.deepEqual(await send(run, b.actorId, id, "Hallo", NOW), { ok: false, error: "gone" });
      assert.ok((await moderationOf(run, b.actorId)).some((row) => row.action === "removed" && row.actorId === "the-owner"));
      // Even a profile row that came back by some other road is neither reachable nor usable.
      await run(`INSERT INTO exchange_profiles (actor_id, public_id, handle, avatar, born, adult_at) VALUES ($1, 'BANNEDBANNED', 'Back', '🦊', '1990-01-01', now())`, [b.actorId]);
      assert.equal(await store.reachable(run, a.actorId, b.actorId, NOW), false);
      assert.equal(store.inGoodStanding(await store.standing(run, b.actorId, NOW)), false);
      assert.deepEqual(await start(run, b.actorId, c.publicId, NOW), { ok: false, error: "suspended" });
    });

    test("only an open report from the exchange can be confirmed that way", async () => {
      const target = await local();
      await stammtisch.addReport(run, { tableId: "some-table", reporterId: "r-x", reportedId: target.actorId, reportedName: "x", reason: "other", excerpt: [] }, NOW);
      const [r] = (await stammtisch.openReports(run)).filter((x) => x.reportedId === target.actorId);
      assert.equal(await removeForGood(run, r!.id, "the-owner", NOW), false);
      assert.notEqual(await store.profileOf(run, target.actorId), null);
    });
  });

  describe("retention", () => {
    test(`a conversation idle for more than ${EXCHANGE_MESSAGE_RETENTION_DAYS} days goes with its messages at the next message anybody sends`, async () => {
      assert.equal(EXCHANGE_MESSAGE_RETENTION_DAYS, 365);
      const [a, b, c, d] = [await person(), await local(), await person(), await local()];
      const old = await start(run, a.actorId, b.publicId, NOW);
      const fresh = await start(run, c.actorId, d.publicId, NOW);
      assert.ok(old.ok && fresh.ok);
      assert.ok((await send(run, a.actorId, old.id, "Lang isch es her", NOW)).ok);
      const later = NOW + EXCHANGE_MESSAGE_RETENTION_MS + 60_000;
      // A line in ANOTHER conversation is what sweeps.
      assert.ok((await send(run, c.actorId, fresh.id, "Hoi", later - 120_000)).ok);
      assert.notEqual(await store.conversationOf(run, old.id), null, "still inside the period");
      assert.ok((await send(run, c.actorId, fresh.id, "Hoi nomal", later)).ok);
      assert.equal(await store.conversationOf(run, old.id), null);
      assert.equal((await run(`SELECT 1 FROM exchange_messages WHERE conversation_id = $1`, [old.id])).length, 0);
      assert.notEqual(await store.conversationOf(run, fresh.id), null);
    });
  });

  describe("names and reads", () => {
    test("a handle that passes for Heidi, the team or support is not available", async () => {
      const base = { born: "1990-01-01", adult: true, speaks: [{ lang: "en" }], learns: [{ lang: VARIETY_LANG }] };
      for (const handle of ["Heidi", "HEIDI Support", "Adm1n", "Moderator", "bitbaum team"]) {
        assert.deepEqual(await optIn(run, "imp-1", { ...base, handle }, NOW), { ok: false, error: "handle" }, handle);
      }
      assert.ok((await optIn(run, "imp-1", { ...base, handle: "Heidrun" }, NOW)).ok);
    });

    test("one read of the list never looks at more than CANDIDATES_MAX profiles, whatever is asked", async () => {
      const asked: unknown[][] = [];
      const spy: Run = async (text, params) => {
        asked.push([...params]);
        return run(text, params);
      };
      const viewer = await person();
      await store.candidates(spy, viewer.actorId, NOW, 1_000_000);
      assert.equal(asked[0]!.at(-1), store.CANDIDATES_MAX);
      assert.ok(store.CANDIDATES_MAX <= 150);
    });
  });

  describe("nasty to nice, at send time", () => {
    const talking = async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      return { a, b, id: started.id };
    };

    const KIND = "You are a puzzle I have not solved yet 😄";
    /** A gate as `tone.ts` hands it over, with its verdict fixed: what `send` does with each is what is under test here. */
    const gate = (verdict: ToneVerdict | Error): Rewriter => async () => {
      if (verdict instanceof Error) throw verdict;
      return verdict;
    };
    const offer = (...texts: string[]): ToneVerdict => ({ status: "nicer", options: texts.map((text) => ({ text, ticket: `t:${text}` })) });
    /** The gate of a real exchange: rude until one of its own options comes back with its ticket. */
    const picking = (...texts: string[]): Rewriter => async (_run, _actor, text, _now, context) => (context.pick === `t:${text}` ? { status: "picked" } : offer(...texts));

    test("a rude line is not stored: its author gets it back beside the kind versions; the picked one is stored and delivered with the tag; the original is kept nowhere", async () => {
      const { a, b, id } = await talking();
      const original = "You are a stupid idiot zzqoriginal";
      const rewrite = picking(KIND, "Let us try again.");
      const offered = await send(run, a.actorId, id, original, NOW, { rewrite });
      assert.deepEqual(offered, { ok: false, error: "nicer", original, options: [{ text: KIND, ticket: `t:${KIND}` }, { text: "Let us try again.", ticket: "t:Let us try again." }] });
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines, [], "nothing reached the partner");
      const sent = await send(run, a.actorId, id, KIND, NOW, { rewrite, pick: `t:${KIND}` });
      assert.ok(sent.ok);
      // What the writer gets back is the STORED line: the kind version, tagged.
      assert.deepEqual({ seq: sent.seq, flags: sent.flags, nicer: sent.nicer, text: sent.line.text, tagged: sent.line.nicer }, { seq: 1, flags: [], nicer: true, text: KIND, tagged: true });
      for (const reader of [a, b]) {
        const line = (await read(run, reader.actorId, id, 0, NOW))!.lines[0]!;
        assert.equal(line.text, KIND);
        assert.equal(line.nicer, true, "both sides get the tag");
      }
      // Nowhere: not the message, not the log, not a report's excerpt.
      const everything = JSON.stringify([
        await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1`, [id]),
        await run(`SELECT * FROM exchange_moderation_log`, []),
        await run(`SELECT * FROM stammtisch_reports`, []),
        await run(`SELECT * FROM exchange_conversations WHERE id = $1`, [id]),
      ]);
      assert.equal(everything.includes("zzqoriginal"), false);
      assert.equal(everything.includes("stupid idiot"), false);
      // The log has the codes, the two ids, and nothing else.
      const rows = await run(`SELECT action, actor_id, target_id, detail FROM exchange_moderation_log WHERE action LIKE 'tone_%' AND actor_id = $1 ORDER BY action`, [a.actorId]);
      assert.deepEqual(rows, [
        { action: "tone_picked", actor_id: a.actorId, target_id: b.actorId, detail: null },
        { action: "tone_rewritten", actor_id: a.actorId, target_id: b.actorId, detail: null },
      ]);
    });

    // Until 6 Dec 2026 this test was «fails open»: a gate that had nothing to say sent the line as written.
    // That is how a rude line reached a partner on production; it now asserts the opposite.
    test("fails closed: a gate that could not read the line (an error, a spent meter, no verdict) holds it; nothing is stored", async () => {
      const { a, b, id } = await talking();
      for (const [rewrite, code] of [
        [gate({ status: "held", code: "unchecked" }), "unchecked"],
        [gate({ status: "held", code: "cap" }), "cap"],
        [gate(new Error("model down")), "unchecked"],
        [gate(offer()), "unchecked"],
        [gate(offer("   ", "two\nlines")), "unchecked"],
      ] as const) {
        assert.deepEqual(await send(run, a.actorId, id, "You idiot", NOW, { rewrite }), { ok: false, error: "held", code });
      }
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines, []);
      // With no gate handed in (the switch is off) the line goes on as written: that is the switch, not a failure.
      const off = await send(run, a.actorId, id, "You idiot", NOW);
      assert.ok(off.ok && off.nicer === false);
      // And a line the gate calls fine is stored without the tag.
      const fine = await send(run, a.actorId, id, "Hoi zäme", NOW, { rewrite: gate({ status: "ok" }) });
      assert.ok(fine.ok && fine.nicer === false);
    });

    test("the contact filter runs on the line that is stored: a kind version cannot smuggle in a number, a link or a payment", async () => {
      const { a, b, id } = await talking();
      for (const smuggled of ["Call me on 079 123 45 67 😄", "See https://example.com/nice 😄", "Send it by TWINT, friend 😄"]) {
        assert.deepEqual(await send(run, a.actorId, id, "You idiot", NOW, { rewrite: gate(offer(smuggled)) }), { ok: false, error: "held", code: "unchecked" }, "the version is thrown away, and the line is not sent instead");
        const one = await send(run, a.actorId, id, "You idiot", NOW, { rewrite: gate(offer(smuggled, KIND)) });
        assert.deepEqual(!one.ok && one.error === "nicer" && one.options.map((o) => o.text), [KIND]);
      }
      assert.deepEqual((await read(run, b.actorId, id, 0, NOW))!.lines, []);
      // And the author's own contact detail is refused after a pick exactly as before one.
      const phone = "Call me maybe: 079 123 45 67 😄";
      assert.deepEqual(await send(run, a.actorId, id, phone, NOW, { rewrite: picking(phone), pick: `t:${phone}` }), { ok: false, error: "contact", kinds: ["phone"] });
      const twint = "Zahl doch per TWINT 😄";
      assert.deepEqual(await send(run, a.actorId, id, twint, NOW, { rewrite: picking(twint), pick: `t:${twint}` }), { ok: false, error: "payment" });
    });

    test("a kind version that is too long is not offered", async () => {
      const { a, id } = await talking();
      assert.deepEqual(await send(run, a.actorId, id, "You idiot", NOW, { rewrite: gate(offer("x".repeat(601))) }), { ok: false, error: "held", code: "unchecked" });
    });

    test("the line written again after the options is logged as edited, by code", async () => {
      const { a, b, id } = await talking();
      const sent = await send(run, a.actorId, id, "I see it differently.", NOW, { rewrite: gate({ status: "ok" }), edited: true });
      assert.ok(sent.ok && sent.nicer === false);
      assert.deepEqual(await run(`SELECT action, target_id, detail FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId]), [{ action: "tone_edited", target_id: b.actorId, detail: null }]);
      // Without a gate there is nothing to have edited.
      await send(run, a.actorId, id, "Hoi", NOW, { edited: true });
      assert.equal((await run(`SELECT 1 FROM exchange_moderation_log WHERE actor_id = $1`, [a.actorId])).length, 1);
    });
  });
});
