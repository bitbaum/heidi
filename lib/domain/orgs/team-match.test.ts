import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { orgsOn } from "./store.ts";
import { MATCH_MS, leaders, matchBoard, matchLine, matchOver, matchView, sideOf, teamMatchesOn } from "./team-match.ts";

const NOW = new Date("2026-12-28T09:00:00.000Z");

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema });
  return { db, orgs: orgsOn(db as never), matches: teamMatchesOn(db as never) };
}

const side = (orgId: string, players: number, right: number) => ({ orgId, name: `Team ${orgId}`, players, right });

test("a team's average shows only once three have played, and nobody is ranked before", () => {
  const board = matchBoard([side("a", 2, 20), side("b", 3, 21), side("c", 5, 40)], "a");
  assert.deepEqual(board.map((r) => [r.orgId, r.mean, r.rank]), [["c", 8, 1], ["b", 7, 2], ["a", null, null]]);
  assert.equal(board.find((r) => r.orgId === "a")!.mine, true);
});

test("teams the page prints alike share a rank, and a draw has no winner", () => {
  // 22/3 = 7.33 and 29/4 = 7.25 both print as 7.3.
  const board = matchBoard([side("a", 3, 22), side("b", 4, 29)]);
  assert.deepEqual(board.map((r) => r.rank), [1, 1]);
  assert.equal(leaders(board).length, 2);
  assert.deepEqual(matchLine({ board, over: true }), { kind: "tie" });
});

test("the line over the board: alone, ahead while it runs, won when it is over", () => {
  const alone = matchBoard([side("a", 4, 30)]);
  assert.deepEqual(matchLine({ board: alone, over: false }), { kind: "alone" });
  assert.equal(matchLine({ board: alone, over: true }), null);
  const two = matchBoard([side("a", 4, 30), side("b", 3, 15)]);
  assert.deepEqual(matchLine({ board: two, over: false }), { kind: "ahead", team: "Team a" });
  assert.deepEqual(matchLine({ board: two, over: true }), { kind: "won", team: "Team a" });
  // One team with an average and one still short of three: nobody is ahead of anybody.
  assert.equal(matchLine({ board: matchBoard([side("a", 4, 30), side("b", 2, 20)]), over: false }), null);
});

test("a person plays for the team that started the game when they are in it, else for their own", () => {
  assert.equal(sideOf({ orgId: "b" }, [{ id: "a" }, { id: "b" }]), "b");
  assert.equal(sideOf({ orgId: "x" }, [{ id: "a" }, { id: "b" }]), "a");
  assert.equal(sideOf({ orgId: "x" }, []), null);
});

test("in the database: first go only, only while it runs, and teams as sums", async () => {
  const { db, orgs, matches } = await database();
  const a = (await orgs.create({ name: "Pflegeheim Seeblick", sector: "care", seats: 12, passDays: 42, createdBy: "owner" }, NOW)).org;
  const b = (await orgs.create({ name: "Alterszentrum Linde", sector: "care", seats: 12, passDays: 42, createdBy: "owner" }, NOW)).org;
  await db.insert(schema.playChallenges).values({ id: "abcdefghijkl", course: a.course, subject: "area:care", itemIds: [], seed: 1, createdAt: NOW });
  const match = await matches.start("abcdefghijkl", a.id, NOW);
  assert.equal(Date.parse(match.endsAt) - NOW.getTime(), MATCH_MS);
  assert.equal(matchOver(match, NOW), false);

  // Before anybody played, the team that started it is on the board.
  assert.deepEqual((await matches.sides(match)).map((s) => [s.name, s.players]), [["Pflegeheim Seeblick", 0]]);

  for (const [actorId, right] of [["a1", 8], ["a2", 6], ["a3", 7]] as const) assert.equal(await matches.record(match, { orgId: a.id, actorId, right }, NOW), true);
  for (const [actorId, right] of [["b1", 10], ["b2", 9]] as const) await matches.record(match, { orgId: b.id, actorId, right }, NOW);
  assert.equal(await matches.record(match, { orgId: a.id, actorId: "a1", right: 10 }, NOW), false, "a second go does not replace the first");
  assert.equal(await matches.record(match, { orgId: a.id, actorId: "a4", right: 10 }, new Date(NOW.getTime() + MATCH_MS)), false, "nothing counts after the end");

  const view = await matchView(matches, match, { side: b.id, actorId: "b1" }, NOW);
  assert.deepEqual(view.board.map((r) => [r.name, r.players, r.mean, r.mine]), [["Pflegeheim Seeblick", 3, 7, false], ["Alterszentrum Linde", 2, null, true]]);
  assert.deepEqual(view.mine, { orgId: b.id, right: 10 });
  assert.equal((await matches.playOf(match.challengeId, "nobody")), null);

  // Both teams find it as their newest game; a team that never touched it does not.
  assert.equal((await matches.latestOf(a.id))?.challengeId, "abcdefghijkl");
  assert.equal((await matches.latestOf(b.id))?.challengeId, "abcdefghijkl");
  const c = (await orgs.create({ name: "Spitex Tal", sector: "care", seats: 5, passDays: 42, createdBy: "owner" }, NOW)).org;
  assert.equal(await matches.latestOf(c.id), null);

  // The game goes with its challenge.
  await db.delete(schema.playChallenges);
  assert.equal(await matches.read("abcdefghijkl"), null);
});
