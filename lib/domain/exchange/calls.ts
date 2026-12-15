import { randomBytes } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { act, cleanPayload, maySignal, roleOf, seen, settle, type Call, type CallState, type EndReason, type Role, type SignalKind } from "./call.ts";
import { both, EARLY_REPLIES, sides } from "./service.ts";
import * as store from "./store.ts";

/**
 * Private partner calls, stored (`call.ts` is the state machine and says
 * what goes through our server: the setting-up only, never the voices).
 * Every request asks again who may take part, as a message does
 * (`service.ts`): the asker is one of the two people of the conversation,
 * both are adults in good standing, neither blocked or reported the other,
 * and, to start one, the other person has written EARLY_REPLIES lines.
 */
const iso = (ms: number) => new Date(ms).toISOString();
const ms = (v: unknown) => (v instanceof Date ? v.getTime() : new Date(String(v)).getTime());
export const callId = () => randomBytes(12).toString("base64url");
export const isCallId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{16}$/.test(value);

const callOfRow = (row: Record<string, unknown>): Call => ({
  id: String(row.id),
  conversationId: String(row.conversation_id),
  callerId: String(row.caller_id),
  calleeId: String(row.callee_id),
  state: String(row.state) as CallState,
  endedReason: row.ended_reason == null ? null : (String(row.ended_reason) as EndReason),
  createdAt: ms(row.created_at),
  answeredAt: row.answered_at == null ? null : ms(row.answered_at),
  endedAt: row.ended_at == null ? null : ms(row.ended_at),
  callerSeen: ms(row.caller_seen),
  calleeSeen: ms(row.callee_seen),
});

/** Where the call is now. An ended call is never brought back, whatever a slower request thought. */
async function save(run: Run, call: Call): Promise<void> {
  await run(`UPDATE exchange_calls SET state = $2, ended_reason = $3, answered_at = $4, ended_at = $5 WHERE id = $1 AND state <> 'ended'`, [
    call.id,
    call.state,
    call.endedReason,
    call.answeredAt === null ? null : iso(call.answeredAt),
    call.endedAt === null ? null : iso(call.endedAt),
  ]);
  // What the browsers told each other is of no use once it is over, and it names their networks.
  if (call.state === "ended") await run(`DELETE FROM exchange_call_signals WHERE call_id = $1`, [call.id]);
}

/** What a side of a call is shown: no account ids, only which side it is on. */
export type CallView = { id: string; conversationId: string; role: Role; state: CallState; endedReason: EndReason | null; createdAt: number; answeredAt: number | null };
const viewOf = (call: Call, actorId: string): CallView => ({
  id: call.id,
  conversationId: call.conversationId,
  role: roleOf(call, actorId)!,
  state: call.state,
  endedReason: call.endedReason,
  createdAt: call.createdAt,
  answeredAt: call.answeredAt,
});

/** The two people of the conversation as they stand now, or null for anybody else. */
async function allowed(run: Run, actorId: string, conversationId: unknown, now: number) {
  const s = await sides(run, conversationId, actorId);
  if (!s) return null;
  const { mine, theirs, apart } = await both(run, actorId, s.otherId, now);
  if (!store.inGoodStanding(mine) || !store.inGoodStanding(theirs) || apart) return null;
  return s;
}

/** The live call of a conversation, settled by the clock (a missed or lost one is ended and saved as such). */
async function liveIn(run: Run, conversationId: string, now: number): Promise<Call | null> {
  const rows = await run(`SELECT * FROM exchange_calls WHERE conversation_id = $1 AND state <> 'ended' ORDER BY created_at DESC`, [conversationId]);
  let live: Call | null = null;
  for (const row of rows) {
    const call = settle(callOfRow(row), now);
    if (call.state === "ended") await save(run, call);
    else live ??= call;
  }
  return live;
}

export type StartResult = { ok: true; call: CallView } | { ok: false; error: "gone" | "early" | "busy" };

/**
 * Call the other person of a conversation. One live call per conversation:
 * asking again while one rings or runs gives that one back to whoever is in
 * it. Ended calls of the conversation are deleted here (no timer).
 */
export async function startCall(run: Run, actorId: string, conversationId: unknown, now: number): Promise<StartResult> {
  const s = await allowed(run, actorId, conversationId, now);
  if (!s) return { ok: false, error: "gone" };
  await run(`DELETE FROM exchange_calls WHERE conversation_id = $1 AND state = 'ended'`, [s.c.id]);
  const live = await liveIn(run, s.c.id, now);
  if (live) return { ok: true, call: viewOf(live, actorId) };
  if ((await store.linesBy(run, s.c.id, s.otherId, EARLY_REPLIES)) < EARLY_REPLIES) return { ok: false, error: "early" };
  const id = callId();
  await run(`INSERT INTO exchange_calls (id, conversation_id, caller_id, callee_id, state, created_at, caller_seen, callee_seen) VALUES ($1, $2, $3, $4, 'ringing', $5, $5, $5)`, [
    id,
    s.c.id,
    actorId,
    s.otherId,
    iso(now),
  ]);
  const [row] = await run(`SELECT * FROM exchange_calls WHERE id = $1`, [id]);
  return { ok: true, call: viewOf(callOfRow(row!), actorId) };
}

/** The call a conversation has now, for one of its two people (what the messenger asks while it is open): null when none. */
export async function callIn(run: Run, actorId: string, conversationId: unknown, now: number): Promise<CallView | null | "gone"> {
  const s = await allowed(run, actorId, conversationId, now);
  if (!s) return "gone";
  const live = await liveIn(run, s.c.id, now);
  return live ? viewOf(live, actorId) : null;
}

/** A call by id, for one of its two people only, still allowed to talk to each other; settled and marked as seen by the asker. */
async function load(run: Run, actorId: string, id: unknown, now: number): Promise<Call | null> {
  if (!isCallId(id)) return null;
  const [row] = await run(`SELECT * FROM exchange_calls WHERE id = $1`, [id]);
  if (!row) return null;
  const call = callOfRow(row);
  if (!roleOf(call, actorId)) return null;
  if (!(await allowed(run, actorId, call.conversationId, now))) {
    // Cut off from each other (a block, a report, a removal): the call ends for both, now.
    if (call.state !== "ended") await save(run, { ...call, state: "ended", endedReason: "hangup", endedAt: now });
    return null;
  }
  const settled = settle(call, now);
  if (settled.state === "ended") {
    await save(run, settled);
    return settled;
  }
  // Only the asker's own column: the two sides poll at once, and neither may write the other's.
  await run(`UPDATE exchange_calls SET ${roleOf(call, actorId) === "caller" ? "caller_seen" : "callee_seen"} = $2 WHERE id = $1`, [call.id, iso(now)]);
  return seen(settled, actorId, now);
}

export type Signal = { id: number; kind: SignalKind; payload: Record<string, unknown> };

/** Where the call is, and what the other side sent after signal `after`: the poll of each browser. */
export async function pollCall(run: Run, actorId: string, id: unknown, after: number, now: number): Promise<{ call: CallView; signals: Signal[] } | null> {
  const call = await load(run, actorId, id, now);
  if (!call) return null;
  const rows =
    call.state === "ended"
      ? []
      : await run(`SELECT id, kind, payload FROM exchange_call_signals WHERE call_id = $1 AND from_id <> $2 AND id > $3 ORDER BY id LIMIT 200`, [
          call.id,
          actorId,
          Number.isSafeInteger(after) && after > 0 ? after : 0,
        ]);
  return { call: viewOf(call, actorId), signals: rows.map((r) => ({ id: Number(r.id), kind: String(r.kind) as SignalKind, payload: r.payload as Record<string, unknown> })) };
}

export type ActResult = { ok: true; call: CallView } | { ok: false; error: "gone" | "state" | "role" | "kind" | "bad" };

/** Answer, decline, cancel or hang up (`call.ts`, `act`). */
export async function actOnCall(run: Run, actorId: string, id: unknown, action: unknown, now: number): Promise<ActResult> {
  const call = await load(run, actorId, id, now);
  if (!call) return { ok: false, error: "gone" };
  const step = act(call, actorId, action, now);
  if (!step.ok) return step;
  await save(run, step.call);
  return { ok: true, call: viewOf(step.call, actorId) };
}

/** Pass one signal to the other side (`call.ts`, `maySignal`, `cleanPayload`). */
export async function signalCall(run: Run, actorId: string, id: unknown, kind: unknown, payload: unknown, now: number): Promise<ActResult> {
  const call = await load(run, actorId, id, now);
  if (!call) return { ok: false, error: "gone" };
  const may = maySignal(call, actorId, kind, now);
  if (!may.ok) return may;
  const clean = cleanPayload(may.kind, payload);
  if (!clean) return { ok: false, error: "bad" };
  await run(`INSERT INTO exchange_call_signals (call_id, from_id, kind, payload, created_at) VALUES ($1, $2, $3, $4::jsonb, $5)`, [call.id, actorId, may.kind, JSON.stringify(clean), iso(now)]);
  return { ok: true, call: viewOf(call, actorId) };
}
