import { stammtischWrite } from "../../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, tutorsGate, who } from "../../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ title, lang, startsAt, seats }`: a tutor sets a table. No price:
 * there is no field for one. 404 while tutors are off.
 *   200 `{ id }` · 400 `tutor` | `title` | `contact` | `lang` | `when` | `seats` · 403 `suspended`
 */
export async function POST(request: Request) {
  const off = await tutorsGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { title, lang, startsAt, seats } = await body(request);
  try {
    const [{ run }, { createTable }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/tutors.ts")]);
    const result = await createTable(run, me.actorId, { title, lang, startsAt, seats }, Date.now());
    return result.ok ? Response.json({ id: result.id }, { headers: PRIVATE }) : refuse(result.error, result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("table", error);
  }
}
