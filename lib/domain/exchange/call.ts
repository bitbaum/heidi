/**
 * A PRIVATE PARTNER CALL between the two people of an exchange conversation
 * (PRD T05): the signalling state machine, pure, so it is tested without a
 * database or a browser. `calls.ts` stores it and asks who may take part;
 * `call-panel.tsx` is the browser's half (WebRTC, audio only).
 *
 * WHAT GOES THROUGH OUR SERVER: only the setting-up of the connection (an
 * offer, an answer, network candidates), polled, and deleted when the call
 * ends. The voices go directly between the two devices, or through the TURN
 * relay named in the environment, which forwards and keeps nothing. NO CALL
 * IS RECORDED: there is no code here or in the browser that could.
 *
 *   ringing ──answer (callee)──▶ active ──hangup (either)──▶ ended
 *      │                           │
 *      ├─decline (callee)──▶ ended ├─lost (a side stopped asking)──▶ ended
 *      ├─cancel (caller)───▶ ended
 *      └─missed (RING_MS)──▶ ended
 *
 * Signals: the caller makes every offer (the first, and again after a
 * dropped connection, with an ICE restart), the callee answers each one;
 * either side sends network candidates, says it muted, or asks the caller
 * for a fresh offer (`restart`) when its side of the connection failed.
 */
import { exchangeEnabled } from "./enabled.ts";

export const CALL_STATES = ["ringing", "active", "ended"] as const;
export type CallState = (typeof CALL_STATES)[number];
export const END_REASONS = ["declined", "cancelled", "missed", "hangup", "lost"] as const;
export type EndReason = (typeof END_REASONS)[number];
export const CALL_ACTIONS = ["answer", "decline", "cancel", "hangup"] as const;
export type CallAction = (typeof CALL_ACTIONS)[number];
export const SIGNAL_KINDS = ["offer", "answer", "ice", "restart", "mute"] as const;
export type SignalKind = (typeof SIGNAL_KINDS)[number];

/** How long a call rings before it is missed. */
export const RING_MS = 45_000;
/** A side that has not asked for this long has gone (closed the tab, lost the network for good). */
export const LOST_MS = 30_000;
/** A session description or a candidate is a few kilobytes; nothing a browser sends is larger. */
export const SIGNAL_MAX_CHARS = 16_000;
/** How often each side asks, in the browser. */
export const POLL_MS = 1_500;

export type Call = {
  id: string;
  conversationId: string;
  callerId: string;
  calleeId: string;
  state: CallState;
  endedReason: EndReason | null;
  createdAt: number;
  answeredAt: number | null;
  endedAt: number | null;
  callerSeen: number;
  calleeSeen: number;
};

export type Role = "caller" | "callee";

export const roleOf = (call: Call, actorId: string): Role | null => (actorId === call.callerId ? "caller" : actorId === call.calleeId ? "callee" : null);

const end = (call: Call, reason: EndReason, now: number): Call => ({ ...call, state: "ended", endedReason: reason, endedAt: now });

/** What time alone does to a call: a ringing one is missed, an active one whose other side went quiet is lost. */
export function settle(call: Call, now: number): Call {
  if (call.state === "ringing" && now - call.createdAt > RING_MS) return end(call, "missed", now);
  if (call.state === "ringing" && now - call.callerSeen > LOST_MS) return end(call, "cancelled", now);
  if (call.state === "active" && (now - call.callerSeen > LOST_MS || now - call.calleeSeen > LOST_MS)) return end(call, "lost", now);
  return call;
}

/** One side asked: it is still there. */
export function seen(call: Call, actorId: string, now: number): Call {
  const role = roleOf(call, actorId);
  return role === "caller" ? { ...call, callerSeen: now } : role === "callee" ? { ...call, calleeSeen: now } : call;
}

export type Step = { ok: true; call: Call } | { ok: false; error: "gone" | "state" | "role" };

/** An action of one side. Anybody who is not one of the two gets `gone`, as for a call that does not exist. */
export function act(call: Call, actorId: string, action: unknown, now: number): Step {
  const role = roleOf(call, actorId);
  if (!role) return { ok: false, error: "gone" };
  const live = settle(call, now);
  if (live.state === "ended") return { ok: false, error: "state" };
  switch (action) {
    case "answer":
      if (role !== "callee") return { ok: false, error: "role" };
      if (live.state !== "ringing") return { ok: false, error: "state" };
      return { ok: true, call: { ...live, state: "active", answeredAt: now, calleeSeen: now } };
    case "decline":
      if (role !== "callee") return { ok: false, error: "role" };
      if (live.state !== "ringing") return { ok: false, error: "state" };
      return { ok: true, call: end(live, "declined", now) };
    case "cancel":
      if (role !== "caller") return { ok: false, error: "role" };
      if (live.state !== "ringing") return { ok: false, error: "state" };
      return { ok: true, call: end(live, "cancelled", now) };
    case "hangup":
      // Either side, at any live moment: hanging up while it still rings is the caller cancelling or the callee declining.
      return { ok: true, call: end(live, live.state === "ringing" ? (role === "caller" ? "cancelled" : "declined") : "hangup", now) };
    default:
      return { ok: false, error: "state" };
  }
}

/**
 * Whether one side may send this signal now. The caller offers (while it
 * rings, so the callee can answer at once, and again in a live call to
 * restart it); the callee answers, and only in a live call; either sends
 * candidates and says it muted; `restart` is the callee asking for an offer.
 */
export function maySignal(call: Call, actorId: string, kind: unknown, now: number): { ok: true; kind: SignalKind } | { ok: false; error: "gone" | "state" | "role" | "kind" } {
  const role = roleOf(call, actorId);
  if (!role) return { ok: false, error: "gone" };
  if (!(SIGNAL_KINDS as readonly unknown[]).includes(kind)) return { ok: false, error: "kind" };
  const live = settle(call, now);
  if (live.state === "ended") return { ok: false, error: "state" };
  const k = kind as SignalKind;
  if (k === "offer" && role !== "caller") return { ok: false, error: "role" };
  if ((k === "answer" || k === "restart") && role !== "callee") return { ok: false, error: "role" };
  if ((k === "answer" || k === "restart" || k === "mute") && live.state !== "active") return { ok: false, error: "state" };
  return { ok: true, kind: k };
}

/**
 * The payload of a signal, checked for shape and size: a session description
 * `{ type, sdp }`, a candidate `{ candidate, sdpMid?, sdpMLineIndex? }`, a
 * mute `{ muted }`, nothing for `restart`. Anything else is refused.
 */
export function cleanPayload(kind: SignalKind, raw: unknown): Record<string, unknown> | null {
  if (kind === "restart") return {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  if (JSON.stringify(raw).length > SIGNAL_MAX_CHARS) return null;
  const r = raw as Record<string, unknown>;
  if (kind === "mute") return typeof r.muted === "boolean" ? { muted: r.muted } : null;
  if (kind === "offer" || kind === "answer") return r.type === kind && typeof r.sdp === "string" && r.sdp.length > 0 ? { type: r.type, sdp: r.sdp } : null;
  // ice: an empty candidate is the end of the candidates, which a browser also sends.
  if (typeof r.candidate !== "string") return null;
  return {
    candidate: r.candidate,
    ...(typeof r.sdpMid === "string" || r.sdpMid === null ? { sdpMid: r.sdpMid } : {}),
    ...(Number.isInteger(r.sdpMLineIndex) ? { sdpMLineIndex: r.sdpMLineIndex } : {}),
  };
}

/** One STUN or TURN server, as `RTCPeerConnection` takes it. */
export type IceServer = { urls: string[]; username?: string; credential?: string };

/** Public STUN, used when the environment names none: enough for two devices that can reach each other. */
export const DEFAULT_STUN = "stun:stun.l.google.com:19302";

const list = (raw: string | undefined) => (raw ?? "").split(",").map((u) => u.trim()).filter((u) => /^(stun|stuns|turn|turns):/.test(u));

/**
 * The STUN and TURN servers, from the environment:
 *
 *   HEIDI_STUN_URLS        comma-separated `stun:` URLs; unset → DEFAULT_STUN
 *   HEIDI_TURN_URLS        comma-separated `turn:`/`turns:` URLs; unset → no relay
 *   HEIDI_TURN_USERNAME    with HEIDI_TURN_CREDENTIAL, the relay's login
 *   HEIDI_TURN_CREDENTIAL
 *
 * Without TURN, two devices behind strict networks may not connect: the call
 * then says so and ends, nothing falls back to our server.
 */
export function iceServers(env: Record<string, string | undefined> = process.env): IceServer[] {
  const stun = list(env.HEIDI_STUN_URLS);
  const turn = list(env.HEIDI_TURN_URLS);
  const servers: IceServer[] = [{ urls: stun.length ? stun : [DEFAULT_STUN] }];
  if (turn.length && env.HEIDI_TURN_USERNAME && env.HEIDI_TURN_CREDENTIAL) servers.push({ urls: turn, username: env.HEIDI_TURN_USERNAME, credential: env.HEIDI_TURN_CREDENTIAL });
  return servers;
}

/** Calls are on only where the exchange is, and only when HEIDI_CALLS_ENABLED says so. Off by default. */
export function callsEnabled(env: Record<string, string | undefined> = process.env): boolean {
  const value = (env.HEIDI_CALLS_ENABLED ?? "").trim().toLowerCase();
  return (value === "1" || value === "true") && exchangeEnabled(env);
}
