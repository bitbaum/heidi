import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { checksPerCourse, orgCheck, orgsOn, readNewOrg } from "./store.ts";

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
  const db = drizzle(pg, { schema }) as never;
  return { pg, orgs: orgsOn(db) };
}

const person = (id: string) => ({ actorId: id, displayName: `Person ${id}` });

test("the owner's form: a name, a sector Heidi has, whole seats and days in range", () => {
  const sectors = ["care", "everyday"];
  assert.deepEqual(readNewOrg({ name: "  Pflegeheim  Seeblick ", sector: "care", seats: "12", passDays: 42 }, sectors), { name: "Pflegeheim Seeblick", sector: "care", seats: 12, passDays: 42, courses: ["gsw-zh"] });
  assert.equal(readNewOrg({ name: "X", sector: "care", seats: 12, passDays: 42 }, sectors), null, "too short a name");
  assert.equal(readNewOrg({ name: "Seeblick", sector: "mars", seats: 12, passDays: 42 }, sectors), null, "no such sector");
  assert.equal(readNewOrg({ name: "Seeblick", sector: "care", seats: 0, passDays: 42 }, sectors), null);
  assert.equal(readNewOrg({ name: "Seeblick", sector: "care", seats: 2.5, passDays: 42 }, sectors), null);
  assert.equal(readNewOrg({ name: "Seeblick", sector: "care", seats: 12, passDays: 3 }, sectors), null);
  assert.equal(readNewOrg(null, sectors), null);
});

test("the admin link makes one admin and is spent; the admin takes no seat", async () => {
  const { orgs } = await database();
  const { org, adminToken } = await orgs.create({ name: "Seeblick", sector: "care", seats: 2, passDays: 42, createdBy: "owner" }, NOW);
  assert.equal((await orgs.claimAdmin(adminToken, person("lead"), NOW))?.id, org.id);
  assert.equal(await orgs.claimAdmin(adminToken, person("someone-else"), NOW), null, "spent");
  assert.equal(await orgs.claimAdmin("not-a-token", person("x"), NOW), null);
  assert.ok(await orgs.asAdmin(org.id, "lead"));
  assert.equal(await orgs.asAdmin(org.id, "someone-else"), null);
  const [listed] = await orgs.list();
  assert.deepEqual({ taken: listed!.taken, hasAdmin: listed!.hasAdmin }, { taken: 0, hasAdmin: true });
});

test("joining takes a seat and grants the pass once; a full organisation says so; leaving frees the seat", async () => {
  const { pg, orgs } = await database();
  const { org } = await orgs.create({ name: "Seeblick", sector: "care", seats: 2, passDays: 42, createdBy: "owner" }, NOW);
  assert.equal((await orgs.join(org.joinToken, person("a"), NOW)).outcome, "joined");
  assert.equal((await orgs.join(org.joinToken, person("a"), NOW)).outcome, "already");
  assert.equal((await orgs.join(org.joinToken, person("b"), NOW)).outcome, "joined");
  assert.equal((await orgs.join(org.joinToken, person("c"), NOW)).outcome, "full");
  assert.equal((await orgs.join("x".repeat(32), person("c"), NOW)).outcome, "unknown");

  const pass = await pg.query<{ plan_id: string; expires_at: Date }>("select plan_id, expires_at from entitlements where actor_id = 'a'");
  assert.equal(pass.rows[0]!.plan_id, "org-seat");
  assert.equal(new Date(pass.rows[0]!.expires_at).getTime(), NOW.getTime() + 42 * DAY);

  await orgs.leave(org.id, "a", NOW);
  assert.equal((await orgs.join(org.joinToken, person("c"), NOW)).outcome, "joined", "a's seat is free");
  // a comes back when a seat is free again: no second pass for the same organisation.
  await orgs.leave(org.id, "b", NOW);
  assert.equal((await orgs.join(org.joinToken, person("a"), new Date(NOW.getTime() + DAY))).outcome, "joined");
  const again = await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'a'");
  assert.equal(new Date(again.rows[0]!.expires_at).getTime(), NOW.getTime() + 42 * DAY);
  assert.deepEqual((await orgs.members(org.id)).map((m) => m.actorId).sort(), ["a", "c"]);
});

test("the admin who opens their own join link stays the admin", async () => {
  const { orgs } = await database();
  const { org, adminToken } = await orgs.create({ name: "Seeblick", sector: "care", seats: 2, passDays: 42, createdBy: "owner" }, NOW);
  await orgs.claimAdmin(adminToken, person("lead"), NOW);
  assert.equal((await orgs.join(org.joinToken, person("lead"), NOW)).outcome, "already");
  assert.ok(await orgs.asAdmin(org.id, "lead"), "the page they run the pilot from is still theirs");
  assert.equal(await orgs.asMember(org.id, "lead"), null);
});

test("extending gives everybody in it more days once, says until when, and seats never go below those taken", async () => {
  const { pg, orgs } = await database();
  const { org } = await orgs.create({ name: "Seeblick", sector: "care", seats: 3, passDays: 42, createdBy: "owner" }, NOW);
  const other = (await orgs.create({ name: "Bergblick", sector: "care", seats: 3, passDays: 42, createdBy: "owner" }, NOW)).org;
  assert.equal(await orgs.extend(org.id, 30, "form-0000", NOW), 0, "nobody has joined");
  for (const id of ["a", "b", "gone"]) await orgs.join(org.joinToken, person(id), NOW);
  await orgs.join(other.joinToken, person("a"), NOW);
  await orgs.leave(org.id, "gone", NOW);

  const later = new Date(NOW.getTime() + 40 * DAY);
  assert.equal(await orgs.extend(org.id, 30, "form-0001", later), 2);
  assert.equal(await orgs.extend(org.id, 30, "form-0001", later), 0, "the same form sent twice");
  assert.equal(await orgs.extend(org.id, 3, "form-0002", later), 0, "too few days");
  const ends = await orgs.seatEnds(org.id);
  assert.deepEqual([...ends].map(([id, end]) => [id, end.getTime()]).sort(), [["a", NOW.getTime() + 72 * DAY], ["b", NOW.getTime() + 72 * DAY]], "from this organisation only: a's other seat is not shown here");
  const pass = await pg.query<{ expires_at: Date }>("select expires_at from entitlements where actor_id = 'b'");
  assert.equal(new Date(pass.rows[0]!.expires_at).getTime(), NOW.getTime() + 72 * DAY);

  assert.equal(await orgs.setSeats(org.id, 1), false, "two are taken");
  assert.equal(await orgs.setSeats(org.id, 20), true);
  assert.equal((await orgs.asMember(org.id, "b"))!.seats, 20);
});

test("a new join link stops the old one", async () => {
  const { orgs } = await database();
  const { org } = await orgs.create({ name: "Seeblick", sector: "care", seats: 5, passDays: 42, createdBy: "owner" }, NOW);
  const fresh = await orgs.rotateJoin(org.id);
  assert.equal((await orgs.join(org.joinToken, person("a"), NOW)).outcome, "unknown");
  assert.equal((await orgs.join(fresh, person("a"), NOW)).outcome, "joined");
});

test("the organisation's check: first sittings only, out of ten, and no average below three people", () => {
  const rows = [
    { actorId: "a", form: "before", score: 4, total: 10 },
    { actorId: "a", form: "before", score: 9, total: 10 },
    { actorId: "a", form: "after", score: 8, total: 10 },
    { actorId: "b", form: "before", score: 6, total: 10 },
    { actorId: "b", form: "after", score: 7, total: 10 },
    { actorId: "c", form: "before", score: 5, total: 10 },
  ];
  const figures = orgCheck(rows);
  assert.deepEqual(figures.before, { mean: 5, n: 3 });
  assert.equal(figures.after, null, "two people only");
  assert.equal(figures.change, null);
  assert.deepEqual(orgCheck([...rows, { actorId: "c", form: "after", score: 9, total: 10 }]).change, { mean: 3, n: 3 });
});

test("two courses are two checks: neither lends the other people, scores or a finished form", () => {
  const row = (actorId: string, course: string, form: string, score: number) => ({ actorId, course, form, score, total: 10 });
  const rows = [
    row("a", "de-ch", "before", 4),
    row("b", "de-ch", "before", 6),
    row("c", "de-ch", "before", 5),
    row("a", "fr-ch", "before", 9),
    row("a", "fr-ch", "after", 10),
    row("b", "fr-ch", "before", 9),
  ];
  const checked = checksPerCourse(["de-ch", "fr-ch", "gsw-zh"], rows);
  assert.deepEqual(checked.get("de-ch")!.figures.before, { mean: 5, n: 3 });
  assert.equal(checked.get("fr-ch")!.figures.before, null, "two people in French, however many sat High German");
  assert.deepEqual(checked.get("de-ch")!.done.get("a"), { before: true, after: false });
  assert.deepEqual(checked.get("fr-ch")!.done.get("a"), { before: true, after: true });
  assert.equal(checked.get("gsw-zh")!.done.size, 0, "a course nobody sat is there, and empty");
});
