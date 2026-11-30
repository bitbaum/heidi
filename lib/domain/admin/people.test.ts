import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { INVITE_TTL_MS, accept, invite, makeAdmin, managers, mayRemove, peek, pendingInvites, recentEvents, remove, revoke, type Manager } from "./people.ts";

const admin = (id: string): Manager => ({ userId: id, name: null, email: null, role: "admin" });
const staff = (id: string): Manager => ({ userId: id, name: null, email: null, role: "staff" });

test("an admin removes anybody but themselves, and the last admin stays", () => {
  const a = admin("a");
  const b = admin("b");
  const s = staff("s");
  assert.equal(mayRemove(a, s, [a, s]), true);
  assert.equal(mayRemove(a, a, [a, b]), false, "not yourself");
  assert.equal(mayRemove(a, b, [a, b]), true);
  assert.equal(mayRemove({ userId: "s", role: "staff" }, a, [a, b, s]), false, "staff remove nobody");
  // One admin only: nobody else can be the last one removed, and they cannot remove themselves.
  assert.equal(mayRemove(a, a, [a, s]), false);
});

describe("invitations", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const now = new Date("2026-11-30T08:00:00Z");
  const role = async (id: string) => (await run(`select role from users where id = $1`, [id]))[0]?.role;

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    for (const id of ["boss", "new", "second", "late"]) {
      await run(`insert into users (id, name, email, email_verified, created_at, updated_at, role) values ($1, $1, $2, true, now(), now(), $3)`, [id, `${id}@example.org`, id === "boss" ? "admin" : "customer"]);
    }
  });
  after(async () => db.close());

  test("a link works once, for the role it carries, and only its hash is stored", async () => {
    const token = await invite(run, "staff", "boss", now);
    const stored = await run(`select token_hash from admin_invites`, []);
    assert.ok(!JSON.stringify(stored).includes(token), "the link itself is in the table");
    assert.equal((await pendingInvites(run, now)).length, 1);
    assert.equal(await accept(run, token, "new", "new", now), "staff");
    assert.equal(await role("new"), "staff");
    assert.equal(await accept(run, token, "second", "second", now), null, "used twice");
    assert.equal(await role("second"), "customer");
    assert.equal((await pendingInvites(run, now)).length, 0);
  });

  test("a link older than a week, or one nobody made, opens nothing", async () => {
    const token = await invite(run, "admin", "boss", now);
    assert.equal(await accept(run, token, "late", "late", new Date(now.getTime() + INVITE_TTL_MS + 1)), null);
    assert.equal(await accept(run, "made-up", "late", "late", now), null);
    assert.equal(await role("late"), "customer");
  });

  test("a staff link never lowers an admin", async () => {
    const token = await invite(run, "staff", "boss", now);
    assert.equal(await accept(run, token, "boss", "boss", now), "staff");
    assert.equal(await role("boss"), "admin");
  });

  test("removing makes them a customer again; the rules hold on the server", async () => {
    const all = await managers(run);
    assert.deepEqual(all.map((m) => [m.userId, m.role]), [["boss", "admin"], ["new", "staff"]]);
    assert.equal(await remove(run, { userId: "new", role: "staff" }, "boss"), false);
    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "boss"), false);
    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "new"), true);
    assert.equal(await role("new"), "customer");
  });

  test("an invitation dies with its inviter, can be cancelled, and looking at it does not use it", async () => {
    await run(`update users set role = 'admin' where id = 'second'`, []);
    const token = await invite(run, "admin", "second", now);
    assert.equal(await peek(run, token, now), "admin");
    assert.equal(await peek(run, token, now), "admin", "looking used it up");
    // The inviter is removed: their open link opens nothing, for them or anybody.
    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "second"), true);
    assert.equal(await peek(run, token, now), null);
    assert.equal(await accept(run, token, "second", "second", now), null);
    assert.equal(await role("second"), "customer");

    const other = await invite(run, "staff", "boss", now);
    // Earlier tests left open links too; cancel every one.
    for (const open of await pendingInvites(run, now)) await revoke(run, open.id);
    assert.equal((await pendingInvites(run, now)).length, 0);
    assert.equal(await accept(run, other, "late", "late", now), null, "a cancelled link still worked");
  });

  test("the last admin cannot be removed even past the check", async () => {
    // Straight at the statement, as two simultaneous removals would arrive.
    const before = await managers(run);
    assert.equal(before.filter((m) => m.role === "admin").length, 1);
    const changed = await run(`update users set role = 'customer' where id = 'boss' and (role <> 'admin' or (select count(*) from users where role = 'admin') > 1) returning id`, []);
    assert.equal(changed.length, 0);
  });
});

describe("the access history", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  const now = new Date("2026-11-30T08:00:00Z");
  /** What was written since the last look: [action, actor, target, detail]. */
  let seen = 0;
  const written = async () => {
    const rows = await run(`select action, actor, target, detail from admin_events order by at, id`, []);
    const fresh = (await run(`select action, actor, target, detail from admin_events where id not in (select unnest($1::uuid[]))`, [known])).map((r) => [r.action, r.actor, r.target, r.detail]);
    known = (await run(`select id from admin_events`, [])).map((r) => String(r.id));
    seen = rows.length;
    return fresh;
  };
  let known: string[] = [];

  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
    const people: [string, string | null, string][] = [
      ["boss", "Boss", "boss@example.org"],
      ["new", null, "new@example.org"],
      ["ghost", null, "ghost@orangecat.invalid"],
    ];
    for (const [id, name, email] of people) {
      await run(`insert into users (id, name, email, email_verified, created_at, updated_at, role) values ($1, $2, $3, true, now(), now(), 'customer')`, [id, name ?? "", email]);
    }
  });
  after(async () => db.close());

  test("the first admin is recorded as that, the next as made one, and an admin made again as nothing", async () => {
    await makeAdmin(run, "boss", "boss");
    assert.deepEqual(await written(), [["first-admin", "boss", "boss", "admin"]]);
    await makeAdmin(run, "boss", "boss");
    assert.deepEqual(await written(), []);
    await makeAdmin(run, "ghost");
    assert.deepEqual(await written(), [["made-admin", "system", "ghost", "admin"]]);
  });

  test("inviting, accepting, cancelling and removing each write one row", async () => {
    const token = await invite(run, "staff", "boss", now);
    assert.deepEqual(await written(), [["invited", "boss", null, "staff"]]);

    assert.equal(await accept(run, token, "new", "new", now), "staff");
    assert.deepEqual(await written(), [["accepted", "new", "new", "staff"]]);

    await invite(run, "admin", "boss", now);
    await invite(run, "staff", "ghost", now);
    await written();
    const [first, second] = await pendingInvites(run, now);
    await revoke(run, first!.id, "boss");
    await revoke(run, second!.id);
    const cancelled = await written();
    assert.equal(cancelled.length, 2);
    assert.deepEqual(cancelled.map((e) => [e[0], e[1]]).sort(), [["revoked", "boss"], ["revoked", "system"]]);
    assert.deepEqual(cancelled.map((e) => e[2]).sort(), ["boss", "ghost"], "whose invitation it was");

    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "new"), true);
    assert.deepEqual(await written(), [["removed", "boss", "new", "staff"]]);
  });

  test("what did not happen is not in it", async () => {
    await written();
    const token = await invite(run, "staff", "boss", now);
    await written();
    assert.equal(await accept(run, "made-up", "new", "new", now), null);
    assert.equal(await accept(run, token, "new", "new", new Date(now.getTime() + INVITE_TTL_MS + 1)), null, "too late");
    assert.equal(await remove(run, { userId: "new", role: "staff" }, "boss"), false, "staff remove nobody");
    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "boss"), false, "not yourself");
    assert.equal(await remove(run, { userId: "boss", role: "admin" }, "nobody-there"), false);
    await revoke(run, "0123456789abcdef", "boss");
    await revoke(run, "not-an-id", "boss");
    assert.deepEqual(await written(), []);
    assert.ok(seen > 0);
  });

  test("it reads newest first, with a name where there is one to show", async () => {
    await run(`update admin_events set at = now() - interval '1 day' where action = 'first-admin'`, []);
    const events = await recentEvents(run);
    assert.equal(events.length, seen);
    assert.deepEqual([...events].sort((a, b) => b.at.localeCompare(a.at)).map((e) => e.id), events.map((e) => e.id));
    assert.equal(events.at(-1)!.action, "first-admin");
    assert.equal(events.at(-1)!.actorName, "Boss");
    const accepted = events.find((e) => e.action === "accepted")!;
    assert.equal(accepted.actorName, "new@example.org", "no name: the address");
    const made = events.find((e) => e.action === "made-admin")!;
    assert.equal(made.actor, "system");
    assert.equal(made.actorName, null);
    assert.equal(made.targetName, null, "an address no mail reaches is not a name");
    assert.equal((await recentEvents(run, 2)).length, 2);
  });
});
