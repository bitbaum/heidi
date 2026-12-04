import { body, failed, PRIVATE, ready } from "../../../lib/domain/stammtisch/http.ts";
import { lobby } from "../../../lib/domain/stammtisch/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ learned: string[] }`: the lobby, for the person asking. `learned`
 * is the situations their browser says they can follow (their progress lives
 * there, HEIDI.md §10); it decides what is unlocked (`stammtisch/unlock.ts`).
 *
 *   200 `{ adult, suspendedMs, unlocked, left, waiting, current, totals }`
 *   401 `sign-in` · 503 `unavailable`
 *
 * A POST because the list does not belong in a URL; it changes nothing.
 */
export async function POST(request: Request) {
  const ctx = await ready(request, null, "stammtisch");
  if (ctx instanceof Response) return ctx;
  const { learned } = await body(request);
  try {
    return Response.json(await lobby(ctx.deps, ctx.rules, ctx.who.actorId, Array.isArray(learned) ? learned.slice(0, 500) : [], Date.now()), { headers: PRIVATE });
  } catch (error) {
    return failed("lobby", error);
  }
}
