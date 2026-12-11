import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { COURSE_LANG } from "./languages.ts";
import { DAY_MS, EARLY_MESSAGES, MAX_NEW_PER_DAY, home, optIn, read, remove, report, send, setVisible, start } from "./service.ts";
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
        learns: [{ lang: COURSE_LANG, level: 1 }],
        ...over,
      },
      NOW,
    );
    assert.ok(result.ok, JSON.stringify(result));
    return { actorId, publicId: result.profile.publicId };
  }
  const local = (over: Record<string, unknown> = {}) => person({ speaks: [{ lang: COURSE_LANG, level: "native" }], learns: [{ lang: "en", level: 2 }], ...over });
  const listed = async (viewer: string, publicId: string) => (await home(run, viewer, NOW)).partners.some((p) => p.publicId === publicId);

  describe("the age gate", () => {
    test("missing date of birth refused, under 18 refused, nothing stored", async () => {
      const base = { adult: true, handle: "Kid", speaks: [{ lang: "en" }], learns: [{ lang: COURSE_LANG }] };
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
        [JSON.stringify([{ lang: COURSE_LANG, level: "native" }]), JSON.stringify([{ lang: "en", level: 1 }])],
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
      assert.deepEqual(await report(run, b.actorId, { profile: a.publicId, block: true }, NOW), { ok: true });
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
      assert.deepEqual(await report(run, reporter.actorId, { profile: target.publicId, reason: "insult" }, NOW), { ok: true });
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
    test("early messages: phone, email and link refused; payment always refused; later: sent with a flag", async () => {
      const a = await person();
      const b = await local();
      const started = await start(run, a.actorId, b.publicId, NOW);
      assert.ok(started.ok);
      assert.deepEqual(await send(run, a.actorId, started.id, "Ruef mi a: 0 7 9 1 2 3 4 5 6 7", NOW), { ok: false, error: "contact", kinds: ["phone"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "anna at gmail dot com", NOW), { ok: false, error: "contact", kinds: ["email"] });
      assert.deepEqual(await send(run, a.actorId, started.id, "TWINT mir 20.-", NOW), { ok: false, error: "payment" });
      for (let i = 0; i < EARLY_MESSAGES; i++) assert.ok((await send(run, i % 2 ? a.actorId : b.actorId, started.id, `Satz ${i}`, NOW)).ok);
      const later = await send(run, a.actorId, started.id, "079 123 45 67", NOW);
      assert.ok(later.ok && later.flags.includes("phone"));
      assert.deepEqual(await send(run, a.actorId, started.id, "IBAN CH93 0076 2011 6238 5295 7", NOW), { ok: false, error: "payment" });
      const seen = await read(run, b.actorId, started.id, 0, NOW);
      assert.deepEqual(seen?.lines.at(-1)?.flags, ["phone"]);
      assert.equal(seen?.early, false);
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
});
