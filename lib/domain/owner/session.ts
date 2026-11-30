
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
  // One rule for who runs the product (`admin/access.ts`): the account's role.
  const { caller } = await import("../admin/access.ts");
  const who = await caller();
  return who?.role === "admin" ? who.actorId : null;
}

export function notFound(): Response {
  return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
}
