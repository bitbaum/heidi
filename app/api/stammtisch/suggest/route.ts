import { failed, PRIVATE, ready } from "../../../../lib/domain/stammtisch/http.ts";
import { suggest } from "../../../../lib/domain/stammtisch/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST: tables and people who share this person's interests
 * (`stammtisch/match.ts`). Empty while their own switch is off. A person is
 * shown by the handle they chose and the interests shared, nothing else.
 *
 *   200 `{ people, tables, counts }` · 401 `sign-in` · 503 `unavailable`
 */
export async function POST(request: Request) {
  const ctx = await ready(request, null, "stammtisch");
  if (ctx instanceof Response) return ctx;
  try {
    return Response.json(await suggest(ctx.deps, ctx.who.actorId, Date.now()), { headers: PRIVATE });
  } catch (error) {
    return failed("suggest", error);
  }
}
