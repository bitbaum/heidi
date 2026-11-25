import { notFound, ownerActor } from "../../../../lib/domain/owner/session.ts";
import { codes, readMint } from "../../../../lib/pay/codes.ts";

export const dynamic = "force-dynamic";

const PRIVATE = { "cache-control": "no-store" };

/**
 * The owner's pass codes (`lib/pay/codes.ts`).
 *
 *   GET   what has been issued, by label, and how much of it is redeemed
 *   POST  `{ count, days, label }`: issue codes; the answer is the only place
 *         they are ever shown
 *
 * Owner only (`lib/domain/owner/gate.ts`); anybody else gets 404, as on
 * `/api/owner/numbers`. Not rate-limited for the same reason: it is reachable
 * by one account. POST takes JSON only, so another site cannot make the
 * owner's browser send it with a plain form.
 */
export async function GET() {
  if (!(await ownerActor())) return notFound();
  try {
    return Response.json({ batches: await codes.batches() }, { headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the pass codes could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}

export async function POST(request: Request) {
  const owner = await ownerActor();
  if (!owner) return notFound();
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return Response.json({ error: "bad-request" }, { status: 415, headers: PRIVATE });
  }

  const wanted = readMint(await request.json().catch(() => null));
  if (!wanted) return Response.json({ error: "bad-request" }, { status: 400, headers: PRIVATE });

  try {
    const issued = await codes.mint({ ...wanted, createdBy: owner });
    return Response.json({ ...wanted, codes: issued }, { status: 201, headers: PRIVATE });
  } catch (error) {
    console.error("[owner] the pass codes could not be issued", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: PRIVATE });
  }
}
