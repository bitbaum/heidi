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
  if (!ownerConfigured() || !dbConfigured()) return false;
  const { authEnabled, getSession } = await import("../../auth/index.ts");
  if (!authEnabled) return false;
  const session = await getSession();
  if (!session) return false;
  const { actorId, email, emailVerified } = session.user as { actorId: string; email?: string | null; emailVerified?: boolean | null };
  return isOwner({ actorId, email, emailVerified });
}

/** What everybody else gets: the same answer as for a path that was never there. */
export function notFound(): Response {
  return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
}
