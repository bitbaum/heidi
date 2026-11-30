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

/**
 * THE ACCESS HISTORY (`admin_events`; security review, 2026-11-30). Every
 * change to who may manage writes one row, and writes it IN THE STATEMENT
 * THAT MAKES THE CHANGE (a data-modifying `with`), so there is no change
 * without its row and no row without its change. Nothing here updates or
 * deletes one. `actor` is the `users.id` of who did it; `system` is a change
 * nobody signed in made (a deploy, or a caller that did not say).
 */
export const ADMIN_ACTIONS = ["invited", "accepted", "revoked", "removed", "made-admin", "first-admin"] as const;
export type AdminAction = (typeof ADMIN_ACTIONS)[number];
export const SYSTEM = "system";

/** A new invitation; the token is returned once and never stored. */
export async function invite(run: Run, role: ManagerRole, invitedBy: string, now: Date): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await run(
    `with made as (insert into admin_invites (token_hash, role, invited_by, created_at, expires_at) values ($1, $2, $3, $4, $5) returning role, invited_by)
     insert into admin_events (actor, action, detail) select invited_by, 'invited', role from made`,
    [hashOf(token), role, invitedBy, now.toISOString(), new Date(now.getTime() + INVITE_TTL_MS).toISOString()],
  );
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

/** Cancel an open invitation. `by` is the `users.id` of who cancels; a caller that does not say is recorded as `system`. */
export async function revoke(run: Run, id: string, by?: string): Promise<void> {
  if (!/^[0-9a-f]{16}$/.test(id)) return;
  // `target` is whose invitation it was; an id that matches nothing writes nothing.
  await run(
    `with gone as (delete from admin_invites where left(token_hash, 16) = $1 and used_at is null returning role, invited_by)
     insert into admin_events (actor, action, target, detail) select $2, 'revoked', invited_by, role from gone`,
    [id, by || SYSTEM],
  );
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
  // The history says what the link carried, also when it changed nothing (an
  // admin opening a staff link stays an admin).
  await run(
    `with changed as (update users set role = $1 where id = $2 and (role is null or role not in ('admin')) returning id)
     insert into admin_events (actor, action, target, detail) values ($2, 'accepted', $2, $1)`,
    [taken.role, userId],
  );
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
    `with changed as (update users set role = 'customer' where id = $1
       and (role <> 'admin' or (select count(*) from users where role = 'admin') > 1) returning id)
     insert into admin_events (actor, action, target, detail) select $2, 'removed', id, $3 from changed returning target as id`,
    [targetUserId, actor.userId, target.role],
  );
  if (changed.length === 0) return false;
  // Their open invitations go with them.
  await run(`delete from admin_invites where invited_by = $1 and used_at is null`, [targetUserId]);
  return true;
}

/**
 * Make an account an admin: what the owner link and a deploy do (never a
 * form). `by` is the `users.id` of who did it, `system` when nobody says.
 * Recorded as `first-admin` when the product had no admin until now, as
 * `made-admin` otherwise; an account that already is one writes nothing.
 */
export async function makeAdmin(run: Run, userId: string, by?: string): Promise<void> {
  await run(
    `with changed as (update users set role = 'admin' where id = $1 and role is distinct from 'admin' returning id)
     insert into admin_events (actor, action, target, detail)
     select $2, case when exists (select 1 from users where role = 'admin') then 'made-admin' else 'first-admin' end, id, 'admin' from changed`,
    [userId, by || SYSTEM],
  );
}

export type AdminEvent = {
  id: string;
  at: string;
  action: AdminAction;
  /** `users.id`, `system`, or what a deleted account leaves behind. */
  actor: string;
  /** A name to show: the account's name, else its address if mail reaches it, else none. */
  actorName: string | null;
  target: string | null;
  targetName: string | null;
  detail: string | null;
};

/** The access history, newest first, with names for the People screen. */
export async function recentEvents(run: Run, limit = 30): Promise<AdminEvent[]> {
  const shown = (alias: string) =>
    `coalesce(nullif(${alias}.name, ''), case when ${alias}.email like '%.invalid' then null else ${alias}.email end)`;
  const rows = await run(
    `select e.id, e.at, e.action, e.actor, e.target, e.detail, ${shown("a")} as actor_name, ${shown("t")} as target_name
       from admin_events e left join users a on a.id = e.actor left join users t on t.id = e.target
      order by e.at desc, e.id limit $1`,
    [Math.max(1, Math.min(200, Math.floor(limit) || 30))],
  );
  const text = (v: unknown) => (v == null || v === "" ? null : String(v));
  return rows.map((r) => ({
    id: String(r.id),
    at: new Date(String(r.at)).toISOString(),
    action: String(r.action) as AdminAction,
    actor: String(r.actor),
    actorName: text(r.actor_name),
    target: text(r.target),
    targetName: text(r.target_name),
    detail: text(r.detail),
  }));
}
