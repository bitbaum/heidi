import { stammtischSay } from "../../../../../../lib/domain/limits.ts";
import { body, failed, PRIVATE, refuse, who } from "../../../../../../lib/domain/exchange/http.ts";
import { isConversationId } from "../../../../../../lib/domain/exchange/store.ts";

export const dynamic = "force-dynamic";

/**
 * GET `?after=n`: the lines after line n. 404 `gone` for somebody not in the
 * conversation, and for both once either blocked the other.
 * POST `{ text }`: send a line. The contact filter: 422 `payment` always for
 * a payment request; 422 `contact` with `kinds` for a phone number, address
 * or link in the early messages.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, null, "exchange-read");
  if (me instanceof Response) return me;
  const after = Number(new URL(request.url).searchParams.get("after") ?? 0);
  try {
    const [{ run }, { read }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/service.ts")]);
    const view = await read(run, me.actorId, id, Number.isFinite(after) ? after : 0, Date.now());
    return view ? Response.json(view, { headers: PRIVATE }) : refuse("gone", 404);
  } catch (error) {
    return failed("read", error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, stammtischSay, "stammtisch-say");
  if (me instanceof Response) return me;
  const { text } = await body(request);
  try {
    const [{ run }, { send }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/service.ts")]);
    const result = await send(run, me.actorId, id, text, Date.now());
    if (result.ok) return Response.json(result, { headers: PRIVATE });
    if (result.error === "contact") return refuse("contact", 422, { kinds: result.kinds });
    return refuse(result.error, result.error === "gone" ? 404 : result.error === "payment" ? 422 : result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("send", error);
  }
}
