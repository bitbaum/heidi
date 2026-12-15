import { exchangeRead, stammtischSay } from "../../../../../lib/domain/limits.ts";
import { body, callsGate, failed, PRIVATE, refuse, who } from "../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * Private partner calls, behind `HEIDI_CALLS_ENABLED` (off: 404 for all of
 * it). Audio only, peer to peer, never recorded (`exchange/call.ts`).
 *
 * GET `?conversation=<id>`: the call that conversation has now, or none, and
 *   the STUN/TURN servers to connect with. What the open messenger asks.
 *   200 `{ call, ice }` · 404 `gone`
 * POST `{ conversation }`: call the other person.
 *   200 `{ call, ice }` · 404 `gone` · 409 `early` (the other person has not answered yet)
 */
export async function GET(request: Request) {
  const off = await callsGate();
  if (off) return off;
  const me = await who(request, exchangeRead, "exchange-read");
  if (me instanceof Response) return me;
  try {
    const [{ run }, { callIn }, { iceServers }] = await Promise.all([
      import("../../../../../lib/db/run.ts"),
      import("../../../../../lib/domain/exchange/calls.ts"),
      import("../../../../../lib/domain/exchange/call.ts"),
    ]);
    const call = await callIn(run, me.actorId, new URL(request.url).searchParams.get("conversation"), Date.now());
    return call === "gone" ? refuse("gone", 404) : Response.json({ call, ice: iceServers() }, { headers: PRIVATE });
  } catch (error) {
    return failed("call-read", error);
  }
}

export async function POST(request: Request) {
  const off = await callsGate();
  if (off) return off;
  const me = await who(request, stammtischSay, "stammtisch-say");
  if (me instanceof Response) return me;
  const { conversation } = await body(request);
  try {
    const [{ run }, { startCall }, { iceServers }] = await Promise.all([
      import("../../../../../lib/db/run.ts"),
      import("../../../../../lib/domain/exchange/calls.ts"),
      import("../../../../../lib/domain/exchange/call.ts"),
    ]);
    const result = await startCall(run, me.actorId, conversation, Date.now());
    return result.ok ? Response.json({ call: result.call, ice: iceServers() }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : 409);
  } catch (error) {
    return failed("call-start", error);
  }
}
