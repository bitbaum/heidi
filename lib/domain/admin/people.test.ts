import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { ManagerRefusal, isBootstrapAdmin, managersOn, mayRemove, type SessionUser } from "./people.ts";

// The rules themselves are the package's and are tested there
// (`@bitbaum/accountkit`, `test/managers.test.js`). This proves the wiring:
// the package's statements against the tables Heidi's own migrations made,
// and Heidi's rule for who the first admin is.
describe("the back office on Heidi's own tables", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const now = new Date("2026-11-30T08:00:00Z");
  const role = async (id: string) => (await run(`select role from users where id = $1`, [id]))[0]?.role;
  const user = (id: string, more: Partial<SessionUser> = {}): SessionUser => ({ id, actorId: `actor-${id}`, role: "customer", ...more });
  const OWNER = { OWNER_ACTOR_IDS: "actor-first", OWNER_EMAILS: "owner@example.org" };

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    for (const [id, name] of [["first", "Erste"], ["new", ""], ["linked", ""], ["other", ""]] as const) {
      await run(`insert into users (id, name, email, email_verified, created_at, updated_at, role) values ($1, $2, $3, true, now(), now(), 'customer')`, [id, name, `${id}@example.org`]);
    }
  });
  after(async () => db.close());

  test("the first admin is who the env names or the owner mail linked, and only while there is none", async () => {
    // The predicate alone: Heidi's rule, with no "is there an admin" in it.
    assert.equal(await isBootstrapAdmin(user("first"), run, OWNER), true, "named by id");
    assert.equal(await isBootstrapAdmin(user("x", { email: "Owner@example.org", emailVerified: true }), run, OWNER), true, "named by a confirmed address");
    assert.equal(await isBootstrapAdmin(user("x", { email: "owner@example.org", emailVerified: false }), run, OWNER), false, "an unconfirmed address proves nothing");
    assert.equal(await isBootstrapAdmin(user("linked"), run, {}), false);
    await run(`insert into owner_links (actor_id, confirmed_by) values ('actor-linked', 'owner@example.org')`, []);
    assert.equal(await isBootstrapAdmin(user("linked"), run, {}), true, "linked by the owner mail");
    assert.equal(await isBootstrapAdmin(user("other"), run, OWNER), false);

    // Through the package: reading changes nothing, claiming sets the role once.
    const people = managersOn(run, OWNER);
    assert.deepEqual(await people.managerOf(user("first")), { userId: "first", role: "admin" });
    assert.deepEqual(await people.managerOf(user("linked")), { userId: "linked", role: "admin" });
    assert.equal(await people.managerOf(user("other")), null);
    assert.equal(await role("first"), "customer", "looking made somebody an admin");
    assert.equal(await people.claimFirstAdmin(user("other")), false);
    assert.equal(await people.claimFirstAdmin(user("first")), true);
    assert.equal(await role("first"), "admin");
    // An admin exists: the old ways in name nobody any more.
    assert.equal(await people.managerOf(user("linked")), null);
    assert.equal(await people.claimFirstAdmin(user("linked")), false);
    assert.equal(await role("linked"), "customer");
    assert.equal(await people.managerOf(null), null);
  });

  test("an admin's invitation is accepted by a second account, once; staff and strangers invite nobody", async () => {
    const people = managersOn(run, {});
    const boss = { userId: "first", role: "admin" };
    const token = await people.invite(boss, "staff", now);
    const [stored] = await run(`select token_hash, invited_by from admin_invites`, []);
    assert.ok(!JSON.stringify(stored).includes(token), "the link itself is in the table");
    assert.equal(stored!.invited_by, "first");
    assert.equal(await people.peek(token, now), "staff");
    assert.equal((await people.pendingInvites(now)).length, 1);

    // `usedBy` is the actor id: what account erasure looks invitations up by (`account/erase.ts`).
    assert.equal(await people.accept(token, "new", { usedBy: "actor-new", now }), "staff");
    assert.equal(await role("new"), "staff");
    assert.equal((await run(`select used_by from admin_invites`, []))[0]!.used_by, "actor-new");
    assert.equal(await people.accept(token, "other", { usedBy: "actor-other", now }), null, "used twice");
    assert.equal(await role("other"), "customer");
    assert.deepEqual((await people.managers()).map((m) => [m.userId, m.role]), [["first", "admin"], ["new", "staff"]]);

    // What the pages catch to stay silent.
    await assert.rejects(people.invite({ userId: "new", role: "staff" }, "admin", now), ManagerRefusal);
    await assert.rejects(people.invite({ userId: "other", role: "admin" }, "admin", now), ManagerRefusal, "a session that says admin when the database does not");
    await assert.rejects(people.remove({ userId: "new", role: "staff" }, "first"), ManagerRefusal);
    await assert.rejects(people.revoke({ userId: "new", role: "staff" }, "0123456789abcdef"), ManagerRefusal);
    assert.equal((await people.pendingInvites(now)).length, 0);
  });

  test("the last admin cannot be removed; staff can, and the history names who did what", async () => {
    const people = managersOn(run, {});
    const boss = { userId: "first", role: "admin" };
    const all = await people.managers();
    const me = all.find((m) => m.userId === "first")!;
    assert.equal(mayRemove(boss, me, all), false);
    assert.equal(await people.remove(boss, "first"), false, "yourself");
    // A second admin, then each removes the other: the second removal is refused.
    assert.equal(await people.makeAdmin("other", "first"), true);
    assert.equal(await people.remove({ userId: "other", role: "admin" }, "first"), true);
    assert.equal(await people.remove(boss, "other"), false, "removed a moment ago, the session still says admin");
    assert.equal(await role("other"), "admin");
    assert.equal(await people.remove({ userId: "other", role: "admin" }, "other"), false);
    assert.equal(await people.remove({ userId: "other", role: "admin" }, "new"), true);
    assert.equal(await role("new"), "customer");
    assert.deepEqual((await people.managers()).map((m) => m.userId), ["other"]);

    const events = await people.recentEvents();
    assert.deepEqual(events.map((e) => e.action).sort(), ["accepted", "first-admin", "invited", "made-admin", "removed", "removed"]);
    const first = events.find((e) => e.action === "first-admin")!;
    assert.equal(first.actorName, "Erste", "a name where there is one");
    assert.equal(events.find((e) => e.action === "accepted")!.actorName, "new@example.org", "no name: the address");
  });
});
