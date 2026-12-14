import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { groupPlayOn, groupWeek, WEEK_MS } from "./play.ts";

const NOW = new Date("2026-12-14T09:00:00.000Z");
const DAY = 86_400_000;

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema });
  return { pg, db, play: groupPlayOn(db as never) };
}

test("a group's week: challenges and plays of the last seven days; the latest whenever it was", () => {
  const now = NOW.getTime();
  assert.deepEqual(groupWeek([], now), { challenges: 0, plays: 0, latest: null });
  const week = groupWeek(
    [
      { challengeId: "old", createdAt: now - WEEK_MS - 1, plays: 9 },
      { challengeId: "mon", createdAt: now - 3 * DAY, plays: 4 },
      { challengeId: "today", createdAt: now - 1000, plays: 2 },
    ],
    now,
  );
  assert.deepEqual(week, { challenges: 2, plays: 6, latest: { challengeId: "today", createdAt: now - 1000 } });
  assert.deepEqual(groupWeek([{ challengeId: "old", createdAt: now - 20 * DAY, plays: 3 }], now), { challenges: 0, plays: 0, latest: { challengeId: "old", createdAt: now - 20 * DAY } });
});

test("a challenge made in a group is counted there with its plays, and goes when the challenge goes", async () => {
  const { pg, play } = await database();
  const [g] = (await pg.query<{ id: string }>(`insert into study_groups (name, created_by, invite_token) values ('Stammtisch', 'a', 'tok-1') returning id`)).rows;
  const [other] = (await pg.query<{ id: string }>(`insert into study_groups (name, created_by, invite_token) values ('Other', 'b', 'tok-2') returning id`)).rows;
  for (const id of ["ch-1", "ch-2", "ch-3"]) {
    await pg.query(`insert into play_challenges (id, subject, item_ids, seed, created_at) values ($1, 'all', '[]', 1, $2)`, [id, NOW.toISOString()]);
  }
  await play.link(g!.id, "ch-1", "a", new Date(NOW.getTime() - 2 * DAY));
  await play.link(g!.id, "ch-2", "b", new Date(NOW.getTime() - DAY));
  await play.link(g!.id, "ch-2", "b", new Date(NOW.getTime() - DAY));
  await play.link(other!.id, "ch-3", "a", NOW);
  for (const [i, ch] of ["ch-1", "ch-2", "ch-2", "ch-3"].entries()) {
    await pg.query(`insert into play_challenge_players (challenge_id, nickname, answers, "right", ms) values ($1, $2, '[]', 7, 60000)`, [ch, `p${i}`]);
  }
  const plays = await play.plays(g!.id);
  assert.deepEqual(
    plays.map((p) => [p.challengeId, p.plays]),
    [["ch-2", 2], ["ch-1", 1]],
    "newest first, linked once, the other group's not counted",
  );
  assert.equal(await play.madeSince(g!.id, "b", new Date(NOW.getTime() - 3 * DAY)), 1);
  assert.equal(await play.madeSince(g!.id, "a", new Date(NOW.getTime() - DAY)), 0);
  await pg.query(`delete from play_challenges where id = 'ch-2'`);
  assert.deepEqual((await play.plays(g!.id)).map((p) => p.challengeId), ["ch-1"], "a swept challenge leaves the group's list");
  await pg.query(`delete from study_groups where id = $1`, [g!.id]);
  assert.equal((await pg.query(`select * from group_challenges where group_id = $1`, [g!.id])).rows.length, 0);
});
