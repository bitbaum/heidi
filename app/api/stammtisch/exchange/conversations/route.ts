import { stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

const STATUS: Record<string, number> = { profile: 409, suspended: 403, gone: 404, limit: 409, tutor: 403 };

/**
 * POST `{ to }` (a profile's public id): open a conversation, or the one the
 * two already have. At most ten new ones in 24 hours.
 *   200 `{ id }` · 404 `gone` · 409 `profile` · 403 `suspended` | `tutor` · 409 `limit` (429 is the flood limit)
 */
export async function POST(request: Request) {
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { to } = await body(request);
  try {
    const [{ run }, { start }, { tutorsEnabled }] = await Promise.all([
      import("../../../../../lib/db/run.ts"),
      import("../../../../../lib/domain/exchange/service.ts"),
      import("../../../../../lib/domain/exchange/tutors.ts"),
    ]);
    const result = await start(run, me.actorId, to, Date.now(), { tutorsOn: tutorsEnabled() });
    return result.ok ? Response.json({ id: result.id }, { headers: PRIVATE }) : refuse(result.error, STATUS[result.error] ?? 400);
  } catch (error) {
    return failed("start", error);
  }
}
