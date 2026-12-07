import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { MODERATION_RETENTION_MS } from "../exchange/moderation.ts";
import * as store from "./store.ts";

/**
 * A Stammtisch table's reports are kept as long as the exchange's (one period,
 * `MODERATION_RETENTION_MS`), then the decided ones go, excerpt and all. Open
 * cases and the record of a ban stay.
 */
describe("a table's reports are purged after the moderation retention period", () => {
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

  const NOW = Date.UTC(2026, 11, 7, 12);
  const OLD = NOW - MODERATION_RETENTION_MS - 86_400_000;
  const YOUNG = NOW - MODERATION_RETENTION_MS + 86_400_000;
  const iso = (at: number) => new Date(at).toISOString();
  let n = 0;

  /** A report about a new person at a table, filed at `at`; decided a second later when `decided`. */
  async function reported(at: number, decided: boolean, tableId = `t-${n + 1}`): Promise<string> {
    const reportedId = `rr-${++n}`;
    await store.addReport(run, { tableId, reporterId: `by-${n}`, reportedId, reportedName: "R", reason: "insult", excerpt: [{ body: "line", flag: "rude", at: iso(at) }] }, at);
    if (decided) await run(`UPDATE stammtisch_reports SET resolved_at = $2, resolution = 'dismissed' WHERE reported_id = $1`, [reportedId, iso(at + 1000)]);
    return reportedId;
  }
  const reports = async (reportedId: string) => run(`SELECT resolved_at, excerpt FROM stammtisch_reports WHERE reported_id = $1`, [reportedId]);

  test("an old report that was decided is gone, with its excerpt", async () => {
    const id = await reported(OLD, true);
    assert.equal((await reports(id)).length, 1);
    await store.purgeTableReports(run, NOW);
    assert.deepEqual(await reports(id), []);
  });

  test("an old report nobody has decided is an open case, and stays", async () => {
    const id = await reported(OLD, false);
    await store.purgeTableReports(run, NOW);
    const left = await reports(id);
    assert.equal(left.length, 1);
    assert.equal(left[0]!.resolved_at, null);
  });

  test("an old report about somebody removed for good stays: it is the record of why", async () => {
    const id = await reported(OLD, true);
    await run(`INSERT INTO exchange_bans (actor_id, at) VALUES ($1, $2)`, [id, iso(OLD + 2000)]);
    await store.purgeTableReports(run, NOW);
    assert.equal((await reports(id)).length, 1);
  });

  test("an old report about somebody kept out right now stays while they are; it goes once that is over", async () => {
    const id = await reported(OLD, true);
    await store.suspend(run, id, NOW + 60 * 60_000, NOW - 1000);
    await store.purgeTableReports(run, NOW);
    assert.equal((await reports(id)).length, 1);
    await store.purgeTableReports(run, NOW + 2 * 60 * 60_000);
    assert.deepEqual(await reports(id), []);
  });

  test("a young report stays, decided or not", async () => {
    const decided = await reported(YOUNG, true);
    const open = await reported(YOUNG, false);
    await store.purgeTableReports(run, NOW);
    assert.equal((await reports(decided)).length, 1);
    assert.equal((await reports(open)).length, 1);
  });

  test("the exchange's reports are not the table's to delete (they have their own purge, on the same period)", async () => {
    const plain = await reported(OLD, true, "exchange");
    const conversation = await reported(OLD, true, "exchange:c-1");
    await store.purgeTableReports(run, NOW);
    assert.equal((await reports(plain)).length, 1);
    assert.equal((await reports(conversation)).length, 1);
  });

  test("asking for a table runs the purge, as it runs the idle-table sweep", () => {
    const src = readFileSync(new URL("./service.ts", import.meta.url), "utf8");
    assert.match(src, /await store\.sweep\(run, now, idleMs\(rules\)\);[\s\S]{0,200}await store\.purgeTableReports\(run, now\)/);
    // One period for every report: the store reads the exchange's constant, it does not keep its own.
    const storeSrc = readFileSync(new URL("./store.ts", import.meta.url), "utf8");
    assert.match(storeSrc, /import \{ MODERATION_RETENTION_MS \} from "\.\.\/exchange\/moderation\.ts";/);
    assert.doesNotMatch(storeSrc, /730|RETENTION_DAYS\s*=/);
  });
});
