import { exchangeCall } from "../../../../../../lib/domain/limits.ts";
import { body, callsGate, failed, PRIVATE, refuse, who } from "../../../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * One call, for its two people only (`exchange/calls.ts`):
 *
 * GET `?after=<signal id>`: where the call is, and what the other side sent
 *   since. Each browser asks every POLL_MS; a side that stops asking ends the
 *   call (`call.ts`, LOST_MS).   200 `{ call, signals }` · 404 `gone`
 * POST `{ action }`: `answer` | `decline` | `cancel` | `hangup`.
 * POST `{ signal: { kind, payload } }`: `offer` | `answer` | `ice` | `restart` | `mute`.
 *   200 `{ call }` · 400 `bad` | `kind` · 403 `role` · 409 `state` · 404 `gone`
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const off = await callsGate();
  if (off) return off;
  const me = await who(request, exchangeCall, "exchange-call");
  if (me instanceof Response) return me;
  const { id } = await params;
  const after = Number(new URL(request.url).searchParams.get("after") ?? 0);
  try {
    const [{ run }, { pollCall }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/calls.ts")]);
    const got = await pollCall(run, me.actorId, id, after, Date.now());
    return got ? Response.json(got, { headers: PRIVATE }) : refuse("gone", 404);
  } catch (error) {
    return failed("call-poll", error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const off = await callsGate();
  if (off) return off;
  const me = await who(request, exchangeCall, "exchange-call");
  if (me instanceof Response) return me;
  const { id } = await params;
  const { action, signal } = await body(request);
  try {
    const [{ run }, { actOnCall, signalCall }] = await Promise.all([import("../../../../../../lib/db/run.ts"), import("../../../../../../lib/domain/exchange/calls.ts")]);
    const now = Date.now();
    const s = signal && typeof signal === "object" ? (signal as { kind?: unknown; payload?: unknown }) : null;
    const result = s ? await signalCall(run, me.actorId, id, s.kind, s.payload, now) : await actOnCall(run, me.actorId, id, action, now);
    if (result.ok) return Response.json({ call: result.call }, { headers: PRIVATE });
    return refuse(result.error, { gone: 404, state: 409, role: 403, kind: 400, bad: 400 }[result.error]);
  } catch (error) {
    return failed("call-act", error);
  }
}
