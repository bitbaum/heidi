import { exchangeRead, stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

const STATUS: Record<string, number> = { profile: 409, suspended: 403, gone: 404, limit: 409, tutor: 403 };

/**
 * POST `{ to }` (a profile's public id): open a conversation, or the one the
 * two already have. At most ten new ones in 24 hours.
 *   200 `{ id }` · 404 `gone` · 409 `profile` · 403 `suspended` | `tutor` · 409 `limit` (429 is the flood limit)
 */
/** The reader's conversations, for the messenger's list: the last line, what is unread, pinned and muted. */
export async function GET(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, exchangeRead, "exchange-read");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { list }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    return Response.json({ conversations: await list(run, me.actorId, Date.now()) }, { headers: PRIVATE });
  } catch (error) {
    return failed("list", error);
  }
}

export async function POST(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischWrite, "stammtisch-write");
  if (me instanceof Response) return me;
  const { to } = await body(request);
  try {
    const [{ run }, { start }] = await Promise.all([import("../../../../../lib/db/run.ts"), import("../../../../../lib/domain/exchange/service.ts")]);
    const result = await start(run, me.actorId, to, Date.now());
    return result.ok ? Response.json({ id: result.id }, { headers: PRIVATE }) : refuse(result.error, STATUS[result.error] ?? 400);
  } catch (error) {
    return failed("start", error);
  }
}
