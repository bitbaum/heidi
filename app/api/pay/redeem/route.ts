import { requireActor } from "../../../../lib/domain/actor.ts";
import { allow, passRedeem, tooMany } from "../../../../lib/domain/limits.ts";
import { codes } from "../../../../lib/pay/codes.ts";

export const dynamic = "force-dynamic";

const FEATURE = { name: "Passes", toDo: "to redeem a pass code" };

/**
 * POST `{ code }`: the signed-in person redeems a pass code.
 *
 *   200  `{ expiresAt }`: the days were added, and this is when the pass ends
 *   404  `unknown`: not a code, or not one issued here (one answer for both)
 *   409  `used`: a real code that somebody has redeemed already
 *
 * Works whether or not passes are sold for Bitcoin here: a code needs a
 * database and an account and nothing else (`lib/pay/codes.ts`).
 */
export async function POST(request: Request) {
  const who = await requireActor(FEATURE);
  if (!who.ok) return Response.json({ error: who.error }, { status: who.status });

  const allowed = await allow(passRedeem, request, "pass-redeem", who.actorId);
  if (!allowed.allowed) return tooMany(allowed);

  const body = (await request.json().catch(() => null)) as { code?: unknown } | null;
  try {
    const result = await codes.redeem(who.actorId, body?.code);
    if (result.outcome === "granted") return Response.json({ expiresAt: result.entitlement.expiresAt });
    return Response.json({ error: result.outcome }, { status: result.outcome === "used" ? 409 : 404 });
  } catch (error) {
    console.error("[pay/redeem] the code could not be redeemed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
