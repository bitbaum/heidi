import { dbConfigured } from "../../db/index.ts";
import { isOwner, ownerConfigured } from "../owner/gate.ts";
import { isManagerRole, makeAdmin, type ManagerRole } from "./people.ts";

/**
 * Who is calling, if they may enter the back office.
 *
 * THE ROLE DECIDES (`users.role`). Two older ways in are still honoured and
 * are turned into the role the first time they are seen, so they die out by
 * themselves: an address or id named in the server's env (`owner/gate.ts`),
 * and an account linked by the owner mail (`owner/link.ts`).
 */
export type Caller = { userId: string; actorId: string; role: ManagerRole; name: string | null; email: string | null };

export async function caller(): Promise<Caller | null> {
  if (!dbConfigured()) return null;
  const { authEnabled, getSession } = await import("../../auth/index.ts");
  if (!authEnabled) return null;
  const session = await getSession();
  if (!session) return null;
  const user = session.user as { id: string; actorId: string; role?: unknown; name?: string | null; email?: string | null; emailVerified?: boolean | null };
  const who = { userId: user.id, actorId: user.actorId, name: user.name ?? null, email: user.email ?? null };
  if (isManagerRole(user.role)) return { ...who, role: user.role };

  const { run } = await import("../../db/run.ts");
  let legacy = ownerConfigured() && isOwner({ actorId: user.actorId, email: user.email, emailVerified: user.emailVerified });
  if (!legacy) {
    const { isLinkedOwner } = await import("../owner/link.ts");
    legacy = await isLinkedOwner(run, user.actorId).catch(() => false);
  }
  if (!legacy) return null;
  await makeAdmin(run, user.id).catch(() => undefined);
  return { ...who, role: "admin" };
}
