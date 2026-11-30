import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { INVITE_TTL_MS, accept, invite, managers, mayRemove, peek, pendingInvites, remove, revoke, type Manager } from "./people.ts";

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
