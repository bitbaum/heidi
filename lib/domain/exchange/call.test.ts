import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import type { Run } from "../../db/run.ts";
import { act, callsEnabled, cleanPayload, DEFAULT_STUN, iceServers, LOST_MS, maySignal, RING_MS, settle, type Call } from "./call.ts";
import { actOnCall, callIn, pollCall, signalCall, startCall } from "./calls.ts";
import { eraseExchange } from "./erase.ts";
import { VARIETY_LANG } from "./languages.ts";
import { EARLY_REPLIES, optIn, report, send, start } from "./service.ts";

const T0 = Date.UTC(2026, 11, 15, 12);
const ringing = (over: Partial<Call> = {}): Call => ({
  id: "CALLCALLCALLCALL",
  conversationId: "CONVCONVCONVCONV",
  callerId: "ann",
  calleeId: "ben",
  state: "ringing",
  endedReason: null,
  createdAt: T0,
  answeredAt: null,
  endedAt: null,
  callerSeen: T0,
  calleeSeen: T0,
  ...over,
});
const answered = () => {
  const step = act(ringing(), "ben", "answer", T0 + 1_000);
  assert.ok(step.ok);
  return step.call;
};

describe("the call's state machine (PRD T05)", () => {
  test("the callee answers or declines, the caller cancels; nobody else does anything", () => {
    assert.equal(answered().state, "active");
    assert.deepEqual(act(ringing(), "ann", "answer", T0), { ok: false, error: "role" }, "the caller cannot answer their own call");
    const declined = act(ringing(), "ben", "decline", T0);
    assert.ok(declined.ok && declined.call.state === "ended" && declined.call.endedReason === "declined");
    const cancelled = act(ringing(), "ann", "cancel", T0);
    assert.ok(cancelled.ok && cancelled.call.endedReason === "cancelled");
    assert.deepEqual(act(ringing(), "eve", "hangup", T0), { ok: false, error: "gone" });
    assert.deepEqual(act(ringing(), "ben", "explode", T0), { ok: false, error: "state" });
  });

  test("hanging up: either side, from a live call; while it rings it counts as cancel or decline; an ended call stays ended", () => {
    for (const who of ["ann", "ben"]) {
      const step = act(answered(), who, "hangup", T0 + 2_000);
      assert.ok(step.ok && step.call.endedReason === "hangup", who);
      assert.deepEqual(act(step.call, who, "answer", T0 + 3_000), { ok: false, error: "state" });
    }
    const byCaller = act(ringing(), "ann", "hangup", T0);
    assert.ok(byCaller.ok && byCaller.call.endedReason === "cancelled");
    const byCallee = act(ringing(), "ben", "hangup", T0);
    assert.ok(byCallee.ok && byCallee.call.endedReason === "declined");
    assert.deepEqual(act(answered(), "ben", "answer", T0 + 2_000), { ok: false, error: "state" }, "answering twice");
  });

  test("time: an unanswered call is missed, a call whose side went quiet is lost, a caller who left stops the ringing", () => {
    assert.equal(settle(ringing({ callerSeen: T0 + RING_MS - 2 }), T0 + RING_MS - 1).state, "ringing");
    assert.equal(settle(ringing({ callerSeen: T0 + RING_MS }), T0 + RING_MS + 1).endedReason, "missed");
    assert.equal(settle(ringing({ createdAt: T0 + 10_000 }), T0 + LOST_MS + 1).endedReason, "cancelled");
    const live = { ...answered(), callerSeen: T0 + 60_000, calleeSeen: T0 + 60_000 };
    assert.equal(settle(live, T0 + 60_000 + LOST_MS).state, "active");
    assert.equal(settle({ ...live, calleeSeen: T0 }, T0 + 60_000 + LOST_MS).endedReason, "lost");
    assert.deepEqual(act(ringing(), "ben", "answer", T0 + RING_MS + 1), { ok: false, error: "state" }, "too late to answer");
  });

  test("signals: the caller offers (also while it rings), the callee answers or asks for a restart in a live call, both send candidates and mute", () => {
    assert.ok(maySignal(ringing(), "ann", "offer", T0).ok);
    assert.ok(maySignal(ringing(), "ann", "ice", T0).ok);
    assert.deepEqual(maySignal(ringing(), "ben", "offer", T0), { ok: false, error: "role" });
    assert.deepEqual(maySignal(ringing(), "ben", "answer", T0), { ok: false, error: "state" }, "no answer before the call is taken");
    const live = answered();
    assert.ok(maySignal(live, "ben", "answer", T0 + 2_000).ok);
    assert.ok(maySignal(live, "ben", "restart", T0 + 2_000).ok);
    assert.deepEqual(maySignal(live, "ann", "restart", T0 + 2_000), { ok: false, error: "role" }, "the caller restarts by offering");
    assert.ok(maySignal(live, "ann", "offer", T0 + 2_000).ok, "an ICE restart");
    for (const who of ["ann", "ben"]) assert.ok(maySignal(live, who, "mute", T0 + 2_000).ok, who);
    assert.deepEqual(maySignal(live, "eve", "ice", T0), { ok: false, error: "gone" });
    assert.deepEqual(maySignal(live, "ann", "record", T0), { ok: false, error: "kind" }, "there is no such thing as a recording signal");
    const over = act(live, "ann", "hangup", T0 + 3_000);
    assert.ok(over.ok);
    assert.deepEqual(maySignal(over.call, "ann", "ice", T0 + 3_000), { ok: false, error: "state" });
  });

  test("payloads: a description of the right type, a candidate, a mute flag; anything else or anything huge is refused", () => {
    assert.deepEqual(cleanPayload("offer", { type: "offer", sdp: "v=0", extra: 1 }), { type: "offer", sdp: "v=0" });
    assert.equal(cleanPayload("offer", { type: "answer", sdp: "v=0" }), null);
    assert.equal(cleanPayload("answer", { type: "answer", sdp: "" }), null);
    assert.deepEqual(cleanPayload("ice", { candidate: "candidate:1 1 udp 1 1.2.3.4 5 typ host", sdpMid: "0", sdpMLineIndex: 0 }), { candidate: "candidate:1 1 udp 1 1.2.3.4 5 typ host", sdpMid: "0", sdpMLineIndex: 0 });
    assert.equal(cleanPayload("ice", { sdpMid: "0" }), null);
    assert.deepEqual(cleanPayload("mute", { muted: true }), { muted: true });
    assert.equal(cleanPayload("mute", { muted: "yes" }), null);
    assert.deepEqual(cleanPayload("restart", "anything"), {});
    assert.equal(cleanPayload("offer", { type: "offer", sdp: "x".repeat(20_000) }), null);
    assert.equal(cleanPayload("ice", ["candidate"]), null);
  });

  test("the switch is off by default and needs the exchange's too; STUN falls back to the public server, TURN needs its login", () => {
    assert.equal(callsEnabled({}), false);
    assert.equal(callsEnabled({ HEIDI_CALLS_ENABLED: "1" }), false, "not without the exchange");
    assert.equal(callsEnabled({ HEIDI_CALLS_ENABLED: "true", HEIDI_EXCHANGE_ENABLED: "1" }), true);
    assert.equal(callsEnabled({ HEIDI_CALLS_ENABLED: "yes", HEIDI_EXCHANGE_ENABLED: "1" }), false);
    assert.deepEqual(iceServers({}), [{ urls: [DEFAULT_STUN] }]);
    assert.deepEqual(iceServers({ HEIDI_STUN_URLS: "stun:a.example:3478, https://nope", HEIDI_TURN_URLS: "turn:b.example:3478" }), [{ urls: ["stun:a.example:3478"] }], "a TURN relay without its login is left out");
    assert.deepEqual(iceServers({ HEIDI_TURN_URLS: "turns:b.example:5349", HEIDI_TURN_USERNAME: "u", HEIDI_TURN_CREDENTIAL: "c" }), [
      { urls: [DEFAULT_STUN] },
      { urls: ["turns:b.example:5349"], username: "u", credential: "c" },
    ]);
  });

  test("nothing in the call's code can record", () => {
    for (const file of ["call.ts", "calls.ts", "../../../app/[locale]/_components/stammtisch/exchange/call-panel.tsx"]) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      assert.doesNotMatch(source, /new MediaRecorder|MediaRecorder\(|captureStream/, file);
    }
  });
});

describe("calls, in the database: only the two people of the conversation", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  let n = 0;
  async function person(speaks: string, learns: string) {
    const actorId = `caller-${++n}`;
    const made = await optIn(run, actorId, { born: "1990-05-01", adult: true, handle: `Call ${n}`, avatar: "🦊", speaks: [{ lang: speaks, level: "native" }], learns: [{ lang: learns, level: 2 }] }, T0);
    assert.ok(made.ok, JSON.stringify(made));
    return { actorId, publicId: made.profile.publicId };
  }
  async function pair(answers = EARLY_REPLIES) {
    const a = await person("en", VARIETY_LANG);
    const b = await person(VARIETY_LANG, "en");
    const opened = await start(run, a.actorId, b.publicId, T0);
    assert.ok(opened.ok);
    for (let i = 0; i < answers; i += 1) assert.ok((await send(run, b.actorId, opened.id, `Hoi ${i}`, T0)).ok);
    return { a, b, id: opened.id };
  }

  test("a call rings for the other one, connects, passes signals one way at a time, and its signals go when it ends", async () => {
    const { a, b, id } = await pair();
    const started = await startCall(run, a.actorId, id, T0);
    assert.ok(started.ok);
    assert.equal(started.call.role, "caller");
    const incoming = await callIn(run, b.actorId, id, T0 + 500);
    assert.ok(incoming && incoming !== "gone");
    assert.equal(incoming.role, "callee");
    assert.equal(incoming.state, "ringing");
    const again = await startCall(run, b.actorId, id, T0 + 600);
    assert.ok(again.ok && again.call.id === started.call.id, "one live call per conversation");

    assert.ok((await signalCall(run, a.actorId, started.call.id, "offer", { type: "offer", sdp: "v=0 offer" }, T0 + 700)).ok);
    assert.ok((await actOnCall(run, b.actorId, started.call.id, "answer", T0 + 1_000)).ok);
    const got = await pollCall(run, b.actorId, started.call.id, 0, T0 + 1_100);
    assert.deepEqual(got?.signals.map((s) => [s.kind, s.payload]), [["offer", { type: "offer", sdp: "v=0 offer" }]]);
    assert.deepEqual((await pollCall(run, a.actorId, started.call.id, 0, T0 + 1_100))?.signals, [], "nobody receives their own signals");
    assert.ok((await signalCall(run, b.actorId, started.call.id, "answer", { type: "answer", sdp: "v=0 answer" }, T0 + 1_200)).ok);
    const forCaller = await pollCall(run, a.actorId, started.call.id, 0, T0 + 1_300);
    assert.equal(forCaller?.call.state, "active");
    assert.deepEqual(forCaller?.signals.map((s) => s.kind), ["answer"]);

    assert.ok((await actOnCall(run, b.actorId, started.call.id, "hangup", T0 + 5_000)).ok);
    assert.equal((await pollCall(run, a.actorId, started.call.id, 0, T0 + 5_100))?.call.endedReason, "hangup");
    const left = await run(`SELECT count(*)::int AS c FROM exchange_call_signals WHERE call_id = $1`, [started.call.id]);
    assert.equal(left[0]!.c, 0, "what the browsers said is deleted with the end of the call");
  });

  test("a stranger can neither start, see, poll, act on nor signal into somebody else's call", async () => {
    const { a, id } = await pair();
    const started = await startCall(run, a.actorId, id, T0);
    assert.ok(started.ok);
    const eve = await person("en", VARIETY_LANG);
    assert.deepEqual(await startCall(run, eve.actorId, id, T0), { ok: false, error: "gone" });
    assert.equal(await callIn(run, eve.actorId, id, T0), "gone");
    assert.equal(await pollCall(run, eve.actorId, started.call.id, 0, T0), null);
    assert.deepEqual(await actOnCall(run, eve.actorId, started.call.id, "answer", T0), { ok: false, error: "gone" });
    assert.deepEqual(await signalCall(run, eve.actorId, started.call.id, "ice", { candidate: "" }, T0), { ok: false, error: "gone" });
    assert.equal(await pollCall(run, a.actorId, "not-a-call-id", 0, T0), null);
  });

  test("not before the other person has answered in writing; a block ends a call for both at once", async () => {
    const early = await pair(EARLY_REPLIES - 1);
    assert.deepEqual(await startCall(run, early.a.actorId, early.id, T0), { ok: false, error: "early" });

    const { a, b, id } = await pair();
    const started = await startCall(run, a.actorId, id, T0);
    assert.ok(started.ok);
    assert.ok((await actOnCall(run, b.actorId, started.call.id, "answer", T0 + 1_000)).ok);
    assert.ok((await report(run, b.actorId, { conversation: id, profile: a.publicId, block: true }, T0 + 2_000)).ok);
    assert.equal(await pollCall(run, a.actorId, started.call.id, 0, T0 + 2_100), null);
    const [row] = await run(`SELECT state FROM exchange_calls WHERE id = $1`, [started.call.id]);
    assert.equal(row!.state, "ended");
    assert.deepEqual(await startCall(run, a.actorId, id, T0 + 3_000), { ok: false, error: "gone" });
  });

  test("deleting an account takes every call it was in, with its signals", async () => {
    const { a, b, id } = await pair();
    const started = await startCall(run, a.actorId, id, T0);
    assert.ok(started.ok);
    assert.ok((await signalCall(run, a.actorId, started.call.id, "offer", { type: "offer", sdp: "v=0" }, T0)).ok);
    await eraseExchange(drizzle(db) as never, b.actorId);
    const calls = await run(`SELECT count(*)::int AS c FROM exchange_calls WHERE caller_id = $1 OR callee_id = $1`, [b.actorId]);
    const signals = await run(`SELECT count(*)::int AS c FROM exchange_call_signals WHERE call_id = $1`, [started.call.id]);
    assert.equal(calls[0]!.c, 0);
    assert.equal(signals[0]!.c, 0);
  });
});
