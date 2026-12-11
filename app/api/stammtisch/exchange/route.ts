import { failed, PRIVATE, who } from "../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * GET: the exchange page's one read: my profile (or none), the partners I
 * may reach best first, my conversations, and how many new ones I have left
 * today. Nothing of anybody else but a handle, an emoji, a city and languages.
 */
export async function GET(request: Request) {
  const me = await who(request, null, "exchange-read");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { home }] = await Promise.all([import("../../../../lib/db/run.ts"), import("../../../../lib/domain/exchange/service.ts")]);
    return Response.json(await home(run, me.actorId, Date.now()), { headers: PRIVATE });
  } catch (error) {
    return failed("home", error);
  }
}
