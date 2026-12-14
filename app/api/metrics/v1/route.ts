import { run } from "../../../../lib/db/run.ts";
import { heidiFacts } from "../../../../lib/domain/owner/metrics-source.ts";
import { readWithKey } from "../../../../lib/domain/owner/shares.ts";
import { toFeed } from "../../../../lib/kits/metrics/feed.ts";
import { covenantTestsFor, readout } from "../../../../lib/kits/metrics/readout.ts";

export const dynamic = "force-dynamic";

const NO_STORE = { "cache-control": "no-store" };

/**
 * GET /api/metrics/v1: Heidi's metrics feed (`lib/kits/metrics/feed.ts`) for
 * an outside reader holding a key the owner made on `/manage/money/sharing`.
 *
 *     curl -H "Authorization: Bearer mk_…" https://<host>/api/metrics/v1
 *
 * The key decides the lens (what the reader sees); every figure comes with
 * its formula, basis, cases and status. Computed on each read from Heidi's
 * own rows, so it is never staler than the request; one read per key every
 * ten seconds (`domain/owner/shares.ts`). A missing, revoked or expired key
 * gets 401 without saying which.
 */
export async function GET(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const key = header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
  if (!key) return Response.json({ error: "a key is needed: Authorization: Bearer <key>" }, { status: 401, headers: { ...NO_STORE, "www-authenticate": "Bearer" } });
  try {
    const used = await readWithKey(run, key);
    if (!used.ok) {
      return used.reason === "wait"
        ? Response.json({ error: "one read every 10 seconds per key" }, { status: 429, headers: { ...NO_STORE, "retry-after": "10" } })
        : Response.json({ error: "this key is not valid" }, { status: 401, headers: { ...NO_STORE, "www-authenticate": "Bearer" } });
    }
    const now = new Date();
    const facts = await heidiFacts(run, now);
    const read = readout(facts, now, 12);
    return Response.json(toFeed(read, { company: "Heidi", lens: used.share.lens, generatedAt: now, covenants: covenantTestsFor(facts, read.report, now) }), { headers: NO_STORE });
  } catch (error) {
    console.error("[metrics feed] could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: NO_STORE });
  }
}
