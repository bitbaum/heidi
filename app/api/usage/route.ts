import { dbConfigured } from "../../../lib/db/index.ts";
import { run } from "../../../lib/db/run.ts";
import { allow, usage as usageLimit } from "../../../lib/domain/limits.ts";
import { PACK_ITEMS } from "../../../lib/domain/practice/published.ts";
import { SECTORS } from "../../../lib/config/sectors.ts";
import { RUN_SCENES } from "../../../lib/domain/situations/scenes.ts";
import { countUsage } from "../../../lib/domain/usage/count.ts";
import { usageKey, type Known } from "../../../lib/domain/usage/keys.ts";

export const dynamic = "force-dynamic";

/** What this deployment has, so a key can only name something real. Built once. */
const KNOWN: Known = {
  scenes: new Map(RUN_SCENES.map((scene) => [scene.id, scene.parts.length])),
  items: new Set(PACK_ITEMS.map((item) => item.id)),
  sectors: new Set(SECTORS.map((sector) => sector.id)),
};

/**
 * POST /api/usage: raise one anonymous total by one (`usage/keys.ts`).
 *
 * ALWAYS 204, whatever happened: a key that was refused, a spent rate limit,
 * no database. The page that sent it does nothing with the answer, and a
 * status that distinguished them would only tell a script which keys exist.
 * Nothing about the caller is read except what the rate limit needs, and
 * that is not stored with the count.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!dbConfigured()) return done;
  if (!(await allow(usageLimit, request, "usage")).allowed) return done;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return done;
  }
  const key = usageKey((body as { key?: unknown } | null)?.key, KNOWN);
  if (!key) return done;
  try {
    await countUsage(run, key, new Date());
  } catch {
    // A total that could not be written is a total that is one short.
  }
  return done;
}
