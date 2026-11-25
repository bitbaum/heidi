import { run } from "../../../../lib/db/run.ts";
import { recentErrors } from "../../../../lib/domain/errors/sink.ts";
import { numbers } from "../../../../lib/domain/owner/numbers.ts";
import { callerIsOwner, notFound } from "../../../../lib/domain/owner/session.ts";

export const dynamic = "force-dynamic";

/**
 * GET /api/owner/numbers: the owner's numbers and the server's recent
 * errors (`lib/domain/errors/sink.ts`), as JSON.
 *
 * Owner only (`lib/domain/owner/gate.ts`: `OWNER_ACTOR_IDS` or a confirmed
 * `OWNER_EMAILS` address); anybody else gets 404. JSON and not a page, on
 * purpose: a page would be seven languages of interface copy for one reader,
 * and a browser shows JSON well enough.
 *
 * Not rate-limited: it is reachable by one account, and a caller who is not
 * that account costs one session read and nothing else.
 */
export async function GET() {
  if (!(await callerIsOwner())) return notFound();
  try {
    // The errors beside the numbers: the same reader, the same visit.
    const body = { ...(await numbers(run)), errors: await recentErrors(run) };
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[owner] the numbers could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
