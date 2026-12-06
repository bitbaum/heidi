import { exchangeRead, stammtischSay } from "../../../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../../../lib/domain/exchange/http.ts";
import { isConversationId } from "../../../../../../lib/domain/exchange/store.ts";

export const dynamic = "force-dynamic";

/**
 * GET `?after=n`: the lines after line n. 404 `gone` for somebody not in the
 * conversation, and for both once either blocked the other.
 * POST `{ text, pick?, edited? }`: send a line. Every line is read by the
 * tone gate first (`exchange/tone.ts`), and one send at a time per person and
 * conversation (`inflight.ts`):
 *   200 `{ status: "sent", seq, flags, nicer }`  stored and delivered
 *   200 `{ status: "nicer", original, options }` rude as written, NOT stored:
 *       the writer picks an option (sent back as `text` with its `ticket` as
 *       `pick`) or changes the line (`edited: true`)
 *   409 `held` `{ code: "cap" }` · 503 `held` `{ code: "unchecked" }`  not
 *       stored: a meter is spent, or the line could not be read
 *   409 `busy`  another send of this person in this conversation is running
 * Then the contact filter, on the line that is stored: 422 `payment` always
 * for a payment request; 422 `contact` with `kinds` for a phone number,
 * address or link while the conversation is early for the sender.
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
  const { text, pick, edited } = await body(request);
  const { enter } = await import("../../../../../../lib/domain/exchange/inflight.ts");
  // A second tap while the first is still being read is refused, not queued: nothing overtakes the gate.
  const leave = enter(`${me.actorId}:${id}`);
  if (!leave) return refuse("busy", 409);
  try {
    const [{ run }, { send }, { toneRewriter }] = await Promise.all([
      import("../../../../../../lib/db/run.ts"),
      import("../../../../../../lib/domain/exchange/service.ts"),
      import("../../../../../../lib/domain/exchange/wired.ts"),
    ]);
    // The one model call a private message meets without a tap: the tone gate (`exchange/tone.ts`).
    const result = await send(run, me.actorId, id, text, Date.now(), { rewrite: toneRewriter(request.signal), pick, edited: edited === true });
    if (result.ok) return Response.json({ status: "sent", ...result }, { headers: PRIVATE });
    if (result.error === "nicer") return Response.json({ status: "nicer", original: result.original, options: result.options }, { headers: PRIVATE });
    if (result.error === "held") return refuse("held", result.code === "cap" ? 409 : 503, { code: result.code });
    if (result.error === "contact") return refuse("contact", 422, { kinds: result.kinds });
    return refuse(result.error, result.error === "gone" ? 404 : result.error === "payment" ? 422 : result.error === "suspended" ? 403 : 400);
  } catch (error) {
    return failed("send", error);
  } finally {
    leave();
  }
}
