import { stammtischWrite } from "../../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, tutorsGate, who } from "../../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ tutor, stars, body? }`: review a tutor who seated me at a table
 * that has started. One per learner per tutor. 404 while tutors are off.
 *   200 `{ ok }` · 400 `seated` | `stars` | `body` | `contact` · 404 `gone`
 */
export async function POST(request: Request) {
  const off = await tutorsGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const given = await body(request);
  try {
    const [{ run }, { review }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/tutors.ts")]);
    const result = await review(run, me.actorId, given.tutor, { stars: given.stars, body: given.body }, Date.now());
    return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : 400);
  } catch (error) {
    return failed("review", error);
  }
}
