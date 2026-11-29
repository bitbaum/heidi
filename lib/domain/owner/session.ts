import { dbConfigured } from "../../db/index.ts";
import { isOwner, ownerConfigured } from "./gate.ts";

/**
 * Is the caller this deployment's owner? The one place a route asks.
 *
 * Reads the whole session rather than `auth()`, because the gate needs to
 * know whether the address was confirmed and `auth()` deliberately drops
 * everything a page does not need.
 */
export async function callerIsOwner(): Promise<boolean> {
  return (await ownerActor()) !== null;
}

/** The owner's account id when the caller is the owner, else null: for a route that records who did something. */
export async function ownerActor(): Promise<string | null> {
  if (!ownerConfigured() || !dbConfigured()) return null;
  const { authEnabled, getSession } = await import("../../auth/index.ts");
  if (!authEnabled) return null;
  const session = await getSession();
  if (!session) return null;
  const { actorId, email, emailVerified } = session.user as { actorId: string; email?: string | null; emailVerified?: boolean | null };
  if (isOwner({ actorId, email, emailVerified })) return actorId;
  // Linked by a mail to the owner address (`link.ts`).
  const { run } = await import("../../db/run.ts");
  const { isLinkedOwner } = await import("./link.ts");
  return (await isLinkedOwner(run, actorId).catch(() => false)) ? actorId : null;
}

/** What everybody else gets: the same answer as for a path that was never there. */
export function notFound(): Response {
  return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
}
