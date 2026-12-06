import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { COURSE_LANG } from "./languages.ts";
import { logModeration, moderationOf, MODERATION_RETENTION_DAYS, MODERATION_RETENTION_MS } from "./moderation.ts";
import { optIn, remove, report, send, setVisible, start } from "./service.ts";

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
      { born: "1990-01-01", adult: true, handle: `M ${n}`, speaks: [{ lang: local ? COURSE_LANG : "en" }], learns: [{ lang: local ? "en" : COURSE_LANG }] },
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
});
