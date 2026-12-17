import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY_LANG } from "./languages.ts";
import { logModeration, moderationOf, MODERATION_RETENTION_DAYS, MODERATION_RETENTION_MS } from "./moderation.ts";
import { optIn, remove, removeForGood, report, send, setVisible, start } from "./service.ts";

/** The moderation log: what is written, never a message's text, and gone after the retention period. */
describe("the moderation log", () => {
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
  async function person(local: boolean) {
    const actorId = `m-${++n}`;
    const r = await optIn(
      run,
      actorId,
      { born: "1990-01-01", adult: true, handle: `M ${n}`, speaks: [{ lang: local ? VARIETY_LANG : "en" }], learns: [{ lang: local ? "en" : VARIETY_LANG }] },
      NOW,
    );
    assert.ok(r.ok);
    return { actorId, publicId: r.profile.publicId };
  }

  test("the retention period is named in code: two years", () => {
    assert.equal(MODERATION_RETENTION_DAYS, 730);
    assert.equal(MODERATION_RETENTION_MS, 730 * 24 * 60 * 60_000);
  });

  test("reports, blocks, refused contact details, auto-hide, hide and delete are logged, without the message text", async () => {
    const a = await person(false);
    const b = await person(true);
    const started = await start(run, a.actorId, b.publicId, NOW);
    assert.ok(started.ok);
    await send(run, a.actorId, started.id, "Ruef mi a: 079 123 45 67", NOW);
    await send(run, a.actorId, started.id, "TWINT mir 20 Franke", NOW);
    await report(run, b.actorId, { profile: a.publicId, conversation: started.id, reason: "insult", block: true }, NOW);
    const r2 = await person(true);
    const r3 = await person(true);
    await report(run, r2.actorId, { profile: a.publicId, reason: "other" }, NOW);
    await report(run, r3.actorId, { profile: a.publicId, reason: "other" }, NOW);
    await setVisible(run, a.actorId, false, NOW);
    await remove(run, a.actorId, NOW);
    const actions = (await moderationOf(run, a.actorId)).map((e) => e.action).sort();
    assert.deepEqual(actions, ["auto_hide", "block", "contact_refused", "payment_refused", "profile_deleted", "profile_hidden", "report", "report", "report"]);
    const all = JSON.stringify(await run(`SELECT * FROM exchange_moderation_log`, []));
    assert.equal(all.includes("079 123"), false, "never a message's text");
    assert.equal(all.includes("TWINT mir"), false);
  });

  test("entries older than the retention period are deleted by the next write", async () => {
    await logModeration(run, { action: "block", actorId: "old-1", targetId: "old-2" }, NOW - MODERATION_RETENTION_MS - 1000);
    assert.equal((await moderationOf(run, "old-2")).length, 1);
    await logModeration(run, { action: "block", actorId: "new-1", targetId: "new-2" }, NOW);
    assert.equal((await moderationOf(run, "old-2")).length, 0);
    assert.equal((await moderationOf(run, "new-2")).length, 1);
  });
  describe("the exchange's reports are kept two years too, and purged by the same write", () => {
    const OLD = NOW - MODERATION_RETENTION_MS - 86_400_000;
    const reports = async (reportedId: string) => run(`SELECT id, resolved_at, excerpt FROM stammtisch_reports WHERE reported_id = $1`, [reportedId]);
    const decide = (reportedId: string, at: number) =>
      run(`UPDATE stammtisch_reports SET resolved_at = $2, resolution = 'dismissed' WHERE reported_id = $1`, [reportedId, new Date(at).toISOString()]);
    /** Any later write of the log: here somebody else blocks somebody else. */
    async function laterWrite() {
      const x = await person(false);
      const y = await person(true);
      await report(run, x.actorId, { profile: y.publicId, block: true }, NOW);
    }

    test("an old report that was decided is gone, with its excerpt", async () => {
      const bad = await person(false);
      const by = await person(true);
      await report(run, by.actorId, { profile: bad.publicId, reason: "insult" }, OLD);
      await decide(bad.actorId, OLD + 1000);
      assert.equal((await reports(bad.actorId)).length, 1);
      await laterWrite();
      assert.deepEqual(await reports(bad.actorId), []);
    });

    test("an old report nobody has decided is an open case, and stays", async () => {
      const bad = await person(false);
      const by = await person(true);
      await report(run, by.actorId, { profile: bad.publicId, reason: "insult" }, OLD);
      await laterWrite();
      const left = await reports(bad.actorId);
      assert.equal(left.length, 1);
      assert.equal(left[0]!.resolved_at, null);
    });

    test("an old report about somebody removed for good stays: it is the record of why", async () => {
      const bad = await person(false);
      const by = await person(true);
      await report(run, by.actorId, { profile: bad.publicId, reason: "insult" }, OLD);
      const [open] = await reports(bad.actorId);
      assert.equal(await removeForGood(run, String(open!.id), "owner", OLD + 1000), true);
      await laterWrite();
      const left = await reports(bad.actorId);
      assert.equal(left.length, 1);
      assert.notEqual(left[0]!.resolved_at, null);
      assert.equal((await run(`SELECT 1 FROM exchange_bans WHERE actor_id = $1`, [bad.actorId])).length, 1);
    });

    test("a young report stays, decided or not", async () => {
      const bad = await person(false);
      const by = await person(true);
      await report(run, by.actorId, { profile: bad.publicId, reason: "insult" }, NOW - MODERATION_RETENTION_MS + 86_400_000);
      await decide(bad.actorId, NOW - 1000);
      await laterWrite();
      assert.equal((await reports(bad.actorId)).length, 1);
    });

    test("a Stammtisch table's report is not the exchange's to delete", async () => {
      await run(
        `INSERT INTO stammtisch_reports (table_id, reporter_id, reported_id, reported_name, reason, excerpt, created_at, resolved_at, resolution) VALUES ('t-old', 'r-x', 't-bad', 'T', 'insult', '[]'::jsonb, $1, $1, 'dismissed')`,
        [new Date(OLD).toISOString()],
      );
      await laterWrite();
      assert.equal((await reports("t-bad")).length, 1);
    });
  });
});
