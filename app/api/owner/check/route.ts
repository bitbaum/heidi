import { dbConfigured } from "../../../../lib/db/index.ts";
import { isOwner, isOwnerAddress, ownerConfigured } from "../../../../lib/domain/owner/gate.ts";

export const dynamic = "force-dynamic";

/**
 * GET /api/owner/check: why the owner pages do or do not open, for the
 * person asking, about themselves.
 *
 * WHY. Every owner route answers 404 to anybody it does not recognise, and
 * gives no reason: right for a stranger, and a dead end for the owner. On
 * 2026-11-28 the owner had been named on the server (`owner.configured` true
 * in /api/health) and still got 404 on the numbers, with nothing to tell a
 * missing sign-in from an unconfirmed address from a different address.
 *
 * It says only what the caller already is: signed in or not, whether THEIR
 * address is confirmed, and whether the server takes them for the owner. It
 * never says who the owner is, and a stranger learns nothing a 404 on the
 * other routes had not told them.
 */
export async function GET() {
  const headers = { "cache-control": "no-store" };
  const configured = ownerConfigured();
  if (!dbConfigured()) return Response.json({ configured, signedIn: false, problem: "no-database" }, { headers });
  const { authEnabled, getSession } = await import("../../../../lib/auth/index.ts");
  const session = authEnabled ? await getSession() : null;
  if (!session) return Response.json({ configured, signedIn: false, problem: "not-signed-in", next: "/de/owner" }, { headers });
  const { actorId, email, emailVerified } = session.user as { actorId: string; email?: string | null; emailVerified?: boolean | null };
  const { run } = await import("../../../../lib/db/run.ts");
  const { isLinkedOwner } = await import("../../../../lib/domain/owner/link.ts");
  const owner = isOwner({ actorId, email, emailVerified }) || (configured && (await isLinkedOwner(run, actorId).catch(() => false)));
  // The address is asked about BEFORE confirmation: on 2026-11-28 this said
  // `address-not-confirmed` to an account whose address was not the owner's
  // at all, and sent it to a page that could only answer 404.
  const problem = owner
    ? null
    : !configured
      ? "no-owner-named"
      : !isOwnerAddress(email)
        ? "address-is-not-the-owner's"
        : emailVerified !== true
          ? "address-not-confirmed"
          : "address-is-not-the-owner's";
  // Where to go next, for the one problem the owner can fix on the site.
  return Response.json({ configured, signedIn: true, addressConfirmed: emailVerified === true, owner, problem, next: "/de/owner" }, { headers });
}
