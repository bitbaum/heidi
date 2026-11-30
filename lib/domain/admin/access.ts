import { dbConfigured } from "../../db/index.ts";
import { isOwner, ownerConfigured } from "../owner/gate.ts";
import { isManagerRole, makeAdmin, type ManagerRole } from "./people.ts";

/**
 * Who is calling, if they may enter the back office.
 *
 * THE ROLE DECIDES (`users.role`). The two older ways in — an address or id
 * named in the server's env (`owner/gate.ts`), an account linked by the owner
 * mail before links set the role (`owner/link.ts`) — count ONLY WHILE NO
 * ADMIN EXISTS. They name the first admin of a product and nothing after: an
 * admin who was removed stayed an admin through them, on their next page view
 * (security review, 2026-11-30).
 *
 * Read-only: this runs in the header of every page. Turning the first admin's
 * old way in into the role is `claimFirstAdmin`, called from the back office.
 */
export type Caller = { userId: string; actorId: string; role: ManagerRole; name: string | null; email: string | null };

type SessionUser = { id: string; actorId: string; role?: unknown; name?: string | null; email?: string | null; emailVerified?: boolean | null };

async function sessionUser(): Promise<SessionUser | null> {
  if (!dbConfigured()) return null;
  const { authEnabled, getSession } = await import("../../auth/index.ts");
  if (!authEnabled) return null;
  const session = await getSession();
  return session ? (session.user as SessionUser) : null;
}

async function bootstrapAdmin(user: SessionUser): Promise<boolean> {
  const { run } = await import("../../db/run.ts");
  const [any] = await run(`select 1 from users where role = 'admin' limit 1`, []);
  if (any) return false;
  if (ownerConfigured() && isOwner({ actorId: user.actorId, email: user.email, emailVerified: user.emailVerified })) return true;
  const { isLinkedOwner } = await import("../owner/link.ts");
  return isLinkedOwner(run, user.actorId);
}

export async function caller(): Promise<Caller | null> {
  const user = await sessionUser();
  if (!user) return null;
  const who = { userId: user.id, actorId: user.actorId, name: user.name ?? null, email: user.email ?? null };
  if (isManagerRole(user.role)) return { ...who, role: user.role };
  return (await bootstrapAdmin(user).catch(() => false)) ? { ...who, role: "admin" } : null;
}

/** The first admin's old way in becomes the role, once. Called when they open the back office. */
export async function claimFirstAdmin(): Promise<void> {
  const user = await sessionUser();
  if (!user || isManagerRole(user.role)) return;
  if (!(await bootstrapAdmin(user).catch(() => false))) return;
  const { run } = await import("../../db/run.ts");
  await makeAdmin(run, user.id, user.id);
}
