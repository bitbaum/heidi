import { createHash, randomBytes } from "node:crypto";
import type { Run } from "../../db/run.ts";

/**
 * Who can manage this product, and how they come to (fleet AGENTS.md, "The
 * back office"). Access is the account's role in `users`: `admin` runs the
 * product, `staff` works in it. Everybody after the first admin is invited
 * from inside, by a single-use link that carries the role; only the link's
 * hash is stored, so a copy of the table opens nothing.
 *
 * Written to move: nothing here knows Heidi. It is the People half of the
 * planned back-office package.
 */
export const MANAGER_ROLES = ["admin", "staff"] as const;
export type ManagerRole = (typeof MANAGER_ROLES)[number];
export const isManagerRole = (value: unknown): value is ManagerRole => (MANAGER_ROLES as readonly unknown[]).includes(value);

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");

export type Manager = { userId: string; name: string | null; email: string | null; role: ManagerRole };

export async function managers(run: Run): Promise<Manager[]> {
  const rows = await run(`select id, name, email, role from users where role in ('admin','staff') order by role, created_at`, []);
  return rows.map((r) => ({
    userId: String(r.id),
    name: r.name ? String(r.name) : null,
    email: r.email ? String(r.email) : null,
    role: String(r.role) as ManagerRole,
  }));
}

/** A new invitation; the token is returned once and never stored. */
export async function invite(run: Run, role: ManagerRole, invitedBy: string, now: Date): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await run(`insert into admin_invites (token_hash, role, invited_by, created_at, expires_at) values ($1, $2, $3, $4, $5)`, [
    hashOf(token),
    role,
    invitedBy,
    now.toISOString(),
    new Date(now.getTime() + INVITE_TTL_MS).toISOString(),
  ]);
  return token;
}

export type Pending = { id: string; role: ManagerRole; createdAt: string; expiresAt: string };

/** Invitations still open, made by somebody who is still an admin. `id` is a prefix of the hash: enough to cancel one, useless as a link. */
export async function pendingInvites(run: Run, now: Date): Promise<Pending[]> {
  const rows = await run(
    `select left(token_hash, 16) as id, role, created_at, expires_at from admin_invites i
      where used_at is null and expires_at > $1 and exists (select 1 from users u where u.id = i.invited_by and u.role = 'admin')
      order by created_at desc`,
    [now.toISOString()],
  );
  return rows.map((r) => ({
    id: String(r.id),
    role: String(r.role) as ManagerRole,
    createdAt: new Date(String(r.created_at)).toISOString(),
    expiresAt: new Date(String(r.expires_at)).toISOString(),
  }));
}

/** Cancel an open invitation. */
export async function revoke(run: Run, id: string): Promise<void> {
  if (!/^[0-9a-f]{16}$/.test(id)) return;
  await run(`delete from admin_invites where left(token_hash, 16) = $1 and used_at is null`, [id]);
}

/** What an open invitation offers, without using it: for the page that asks before accepting. */
export async function peek(run: Run, token: string, now: Date): Promise<ManagerRole | null> {
  if (!token) return null;
  const [row] = await run(
    `select role from admin_invites i where token_hash = $1 and used_at is null and expires_at > $2
       and exists (select 1 from users u where u.id = i.invited_by and u.role = 'admin')`,
    [hashOf(token), now.toISOString()],
  );
  return row && isManagerRole(row.role) ? row.role : null;
}

/**
 * Use an invitation: the signed-in account takes its role. Single use, in one
 * statement, so two people opening one link cannot both get in. Returns the
 * role, or null for a link that is unknown, used or older than a week.
 * Somebody who already manages is never lowered by a link. `invitedBy` is the
 * inviter's user id (`users.id`), which is what the check above joins on.
 */
export async function accept(run: Run, token: string, userId: string, actorId: string, now: Date): Promise<ManagerRole | null> {
  if (!token || !userId) return null;
  const [taken] = await run(
    // The inviter must still be an admin: a link outlived the admin who made
    // it, and a removed admin could let themselves back in with one.
    `update admin_invites i set used_by = $1, used_at = $2 where token_hash = $3 and used_at is null and expires_at > $2
       and exists (select 1 from users u where u.id = i.invited_by and u.role = 'admin') returning role`,
    [actorId, now.toISOString(), hashOf(token)],
  );
  if (!taken || !isManagerRole(taken.role)) return null;
  await run(`update users set role = $1 where id = $2 and (role is null or role not in ('admin'))`, [taken.role, userId]);
  return taken.role;
}

/**
 * May `actor` remove `target`? An admin may remove anybody but themselves,
 * and the last admin stays: a product nobody can manage is a support case.
 */
export function mayRemove(actor: { userId: string; role: ManagerRole }, target: Manager, all: readonly Manager[]): boolean {
  if (actor.role !== "admin" || actor.userId === target.userId) return false;
  if (target.role === "admin" && all.filter((m) => m.role === "admin").length <= 1) return false;
  return true;
}

export async function remove(run: Run, actor: { userId: string; role: ManagerRole }, targetUserId: string): Promise<boolean> {
  const all = await managers(run);
  const target = all.find((m) => m.userId === targetUserId);
  if (!target || !mayRemove(actor, target, all)) return false;
  // The last-admin rule again, in the statement itself: two admins removing
  // each other at the same moment must not leave none.
  const changed = await run(
    `update users set role = 'customer' where id = $1
       and (role <> 'admin' or (select count(*) from users where role = 'admin') > 1) returning id`,
    [targetUserId],
  );
  if (changed.length === 0) return false;
  // Their open invitations go with them.
  await run(`delete from admin_invites where invited_by = $1 and used_at is null`, [targetUserId]);
  return true;
}

/** Make an account an admin: what the owner link and a deploy do (never a form). */
export async function makeAdmin(run: Run, userId: string): Promise<void> {
  await run(`update users set role = 'admin' where id = $1`, [userId]);
}
