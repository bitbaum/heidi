import { exchangeRead, stammtischSay } from "../../../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../../lib/domain/exchange/http.ts";
import { isConversationId } from "../../../../../../lib/domain/exchange/store.ts";

export const dynamic = "force-dynamic";

/**
 * GET `?after=n`: the lines after line n. 404 `gone` for somebody not in the
 * conversation, and for both once either blocked the other.
 * POST `{ text }`: send a line. A rude line is made friendlier first
 * (`nicer: true` in the answer; the original is kept nowhere). Then the
 * contact filter: 422 `payment` always for a payment request; 422 `contact`
 * with `kinds` for a phone number, address or link while the conversation is
 * early for the sender.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const off = await exchangeGate();
  if (off) return off;
  const { id } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, exchangeRead, "exchange-read");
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
  const off = await exchangeGate();
  if (off) return off;
  const { id } = await params;
  if (!isConversationId(id)) return refuse("gone", 404);
  const me = await who(request, stammtischSay, "stammtisch-say");
  if (me instanceof Response) return me;
  const { text } = await body(request);
  try {
    const [{ run }, { send }, { toneRewriter }] = await Promise.all([
      import("../../../../../../lib/db/run.ts"),
      import("../../../../../../lib/domain/exchange/service.ts"),
      import("../../../../../../lib/domain/exchange/wired.ts"),
    ]);
    // The one model call a private message can meet without a tap: a rude line made friendly (`exchange/tone.ts`).
    const result = await send(run, me.actorId, id, text, Date.now(), { rewrite: toneRewriter(request.signal) });
    if (result.ok) return Response.json(result, { headers: PRIVATE });
    if (result.error === "contact") return refuse("contact", 422, { kinds: result.kinds });
    return refuse(result.error, result.error === "gone" ? 404 : result.error === "payment" ? 422 : result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("send", error);
  }
}
