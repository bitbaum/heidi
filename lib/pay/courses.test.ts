import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { applySettlement, type Plan, type SettledEvent } from "@bitbaum/paykit/checkout";
import * as schema from "../db/schema.ts";
import { coveredCourses, covers, readCourseList, withCourses } from "./courses.ts";
import { grantDays } from "./grants.ts";
import { entitlementOf, entitlementStoreOn } from "./store.ts";
import { tierOfEntitlement } from "./tier.ts";
import { orgsOn } from "../domain/orgs/store.ts";

/**
 * AI07: A NEWLY LAUNCHED COURSE DOES NOT SILENTLY EXPAND A LEGACY PASS.
 * Every pass names its courses; a row from before the list covers only the
 * course it was bought for. "gsw-be" stands for a course launched later: it
 * is not in the registry yet, which is exactly the case to guard.
 */
const NOW = new Date("2026-12-15T10:00:00.000Z");
const DAY = 86_400_000;
const LATER = "gsw-be";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) {
      if (statement.trim()) await pg.exec(statement);
    }
  }
  const db = drizzle(pg, { schema }) as never;
  return { pg, db };
}

test("a legacy pass (no course list) covers the course it was bought for and nothing launched later", async () => {
  const { pg, db } = await database();
  // Exactly what a row written before 0061 looks like: no `courses`.
  await pg.query("insert into entitlements (actor_id, plan_id, expires_at) values ('legacy', 'pass-365', $1)", [new Date(NOW.getTime() + 100 * DAY)]);
  const pass = await entitlementOf("legacy", db);
  assert.deepEqual(pass?.courses, ["gsw-zh"]);
  assert.equal(tierOfEntitlement(pass, NOW, "gsw-zh"), "plus");
  assert.equal(tierOfEntitlement(pass, NOW, LATER), "free", "a course launched later is not under the legacy pass");
});

test("the pure rules: legacy rows, unions, the owner's list", () => {
  assert.deepEqual(coveredCourses(null), []);
  assert.deepEqual(coveredCourses({ course: "gsw-zh", courses: null }), ["gsw-zh"]);
  assert.deepEqual(coveredCourses({ course: "gsw-zh", courses: ["gsw-zh", LATER, LATER] }), ["gsw-zh", LATER]);
  assert.equal(covers({ courses: ["gsw-zh"] }, LATER), false);
  assert.deepEqual(withCourses(["gsw-zh"], [LATER, "gsw-zh"]), ["gsw-zh", LATER]);
  // Unknown ids are dropped; nothing known means the deployment's own course, never "all".
  assert.deepEqual(readCourseList(["gsw-zh", "mars"]), ["gsw-zh"]);
  assert.deepEqual(readCourseList("mars"), ["gsw-zh"]);
  assert.deepEqual(readCourseList(undefined), ["gsw-zh"]);
});

test("a payment adds the course its checkout sold, and only that one", async () => {
  const { pg, db } = await database();
  const month: Plan = { id: "month", days: 30, price: { amount: 1500, currency: "CHF" }, providerRef: "p" };
  await pg.query("insert into pay_checkouts (id, actor_id, provider, plan_id, amount, currency, course) values ('c1', 'buyer', 'stripe', 'month', 1500, 'CHF', $1)", [LATER]);
  const event: SettledEvent = { provider: "stripe", externalId: "c1", amount: { amount: 1500, currency: "CHF" }, providerRef: "p", eventId: null };
  await applySettlement({ event, plans: [month], store: entitlementStoreOn(db), paidAt: NOW });
  const pass = await entitlementOf("buyer", db);
  assert.deepEqual(pass?.courses, [LATER]);
  assert.equal(tierOfEntitlement(pass, NOW, LATER), "plus");
  assert.equal(tierOfEntitlement(pass, NOW, "gsw-zh"), "free", "buying one course does not open another");
});

test("a grant adds its own courses to a running pass; an expired pass is replaced, not widened", async () => {
  const { pg, db } = await database();
  await pg.query("insert into entitlements (actor_id, plan_id, expires_at) values ('a', 'pass-30', $1), ('b', 'pass-30', $2)", [
    new Date(NOW.getTime() + 10 * DAY),
    new Date(NOW.getTime() - DAY),
  ]);
  const tx = db as unknown as Parameters<typeof grantDays>[0];
  assert.deepEqual((await grantDays(tx, { actorId: "a", source: "code", ref: "r1", days: 7, courses: [LATER] }, NOW))?.courses, ["gsw-zh", LATER]);
  assert.deepEqual((await grantDays(tx, { actorId: "b", source: "code", ref: "r1", days: 7, courses: [LATER] }, NOW))?.courses, [LATER]);
  // No list: the deployment's own course, never every course.
  assert.deepEqual((await grantDays(tx, { actorId: "c", source: "invite", ref: "r1", days: 7 }, NOW))?.courses, ["gsw-zh"]);
});

test("an organisation's seat gives its explicit course list, and a course launched after it is not added", async () => {
  const { db } = await database();
  const orgs = orgsOn(db);
  const { org } = await orgs.create({ name: "AOZ", sector: "everyday", seats: 5, passDays: 90, courses: ["gsw-zh"], createdBy: "owner" }, NOW);
  assert.deepEqual(org.courses, ["gsw-zh"]);
  const joined = await orgs.join(org.joinToken, { actorId: "learner", displayName: "L" }, NOW);
  assert.equal(joined.outcome, "joined");
  const pass = await entitlementOf("learner", db);
  assert.equal(tierOfEntitlement(pass, NOW, "gsw-zh"), "plus");
  assert.equal(tierOfEntitlement(pass, NOW, LATER), "free");
});
