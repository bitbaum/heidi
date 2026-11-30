import { createManagers, type Managers } from "@bitbaum/accountkit/auth/managers";
import { run as appRun, type Run } from "../../db/run.ts";
import { isOwner, ownerConfigured } from "../owner/gate.ts";
import { isLinkedOwner } from "../owner/link.ts";

/**
 * Who can manage this product, and how they come to (fleet AGENTS.md, "The
 * back office"). The rules are the package's
 * (`@bitbaum/accountkit/auth/managers`): roles, single-use invitations, the
 * last-admin rule and the access history. What is Heidi's is below: which
 * database, and how the FIRST admin is named.
 */
export {
  INVITE_TTL_MS,
  ManagerRefusal,
  isManagerRole,
  mayRemove,
  requireManager,
  type AdminEvent,
  type Manager,
  type ManagerRole,
  type PendingInvite,
} from "@bitbaum/accountkit/auth/managers";

/** What the session knows about the person (`getSession().user`). */
export type SessionUser = { id: string; actorId: string; role?: unknown; name?: string | null; email?: string | null; emailVerified?: boolean | null };

type Env = Readonly<Record<string, string | undefined>>;

/**
 * Heidi's two ways to name its first admin: an address or id named in the
 * server's env (`owner/gate.ts`), or an account linked by the owner mail
 * before links set the role (`owner/link.ts`). The package asks this ONLY
 * WHILE NO ADMIN EXISTS, so it names the first admin and nothing after: an
 * admin who was removed stayed an admin through these, on their next page
 * view (security review, 2026-11-30).
 */
export async function isBootstrapAdmin(user: SessionUser, run: Run = appRun, env: Env = process.env): Promise<boolean> {
  if (ownerConfigured(env) && isOwner({ actorId: user.actorId, email: user.email, emailVerified: user.emailVerified }, env)) return true;
  return isLinkedOwner(run, user.actorId);
}

/** The package's functions on one database: the app's, or a test's in-process one. */
export function managersOn(run: Run, env: Env = process.env): Managers<SessionUser> {
  return createManagers<SessionUser>({ run, isBootstrapAdmin: (user) => isBootstrapAdmin(user, run, env) });
}

/** On the app's database. Built once; the pool itself is opened on first use (`db/run.ts`). */
export const { managers, managerOf, claimFirstAdmin, invite, pendingInvites, revoke, peek, accept, remove, makeAdmin, recentEvents } = managersOn(appRun);
