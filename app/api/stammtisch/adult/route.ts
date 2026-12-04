import { failed, PRIVATE, ready } from "../../../../lib/domain/stammtisch/http.ts";
import { stammtischWrite } from "../../../../lib/domain/limits.ts";
import { confirmAdult } from "../../../../lib/domain/stammtisch/store.ts";

export const dynamic = "force-dynamic";

/**
 * POST: the person says they are 18 or older. Asked once; without it nobody
 * is seated with a stranger. What is stored is when they said so.
 */
export async function POST(request: Request) {
  const ctx = await ready(request, stammtischWrite, "stammtisch-write");
  if (ctx instanceof Response) return ctx;
  try {
    await confirmAdult(ctx.deps.run, ctx.who.actorId, Date.now());
    return Response.json({ adult: true }, { headers: PRIVATE });
  } catch (error) {
    return failed("adult", error);
  }
}
