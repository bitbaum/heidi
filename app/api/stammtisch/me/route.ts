import { body, failed, PRIVATE, ready } from "../../../../lib/domain/stammtisch/http.ts";
import { share } from "../../../../lib/domain/stammtisch/service.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ meet, interests, level, handle }`: whether this person may be
 * suggested to others, and others to them, by shared interests
 * (`stammtisch/match.ts`). Sent by the profile when its switch or its answers
 * change. `meet: false` (or anything but `true`) empties what was shared.
 *
 *   200 `{ meet }` · 401 `sign-in` · 503 `unavailable`
 */
export async function POST(request: Request) {
  const ctx = await ready(request, null, "stammtisch");
  if (ctx instanceof Response) return ctx;
  try {
    const next = await share(ctx.deps, ctx.who.actorId, await body(request), Date.now());
    return Response.json({ meet: next.meet }, { headers: PRIVATE });
  } catch (error) {
    return failed("me", error);
  }
}
