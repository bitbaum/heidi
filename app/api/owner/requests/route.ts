import { run } from "../../../../lib/db/run.ts";
import { recentOrgRequests } from "../../../../lib/domain/orgs/request.ts";
import { callerIsOwner, notFound } from "../../../../lib/domain/owner/session.ts";

export const dynamic = "force-dynamic";

/** GET /api/owner/requests: pilot requests from the sector pages, newest first. Owner only. */
export async function GET() {
  if (!(await callerIsOwner())) return notFound();
  try {
    return Response.json({ requests: await recentOrgRequests(run) }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
