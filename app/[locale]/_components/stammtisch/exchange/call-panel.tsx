"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/fill";
import { POLL_MS, type IceServer, type Role, type SignalKind } from "@/lib/domain/exchange/call";
import { ModalSheet } from "../../shared/modal-sheet";

type T = Dictionary["stammtisch"]["exchange"]["call"];
type Phase = "idle" | "starting" | "ringing-out" | "ringing-in" | "connecting" | "active" | "reconnecting" | "ended";
type Wire = { call: { id: string; role: Role; state: "ringing" | "active" | "ended"; endedReason: keyof T["ended"] | null } | null; ice?: IceServer[] };

const BASE = "/api/stammtisch/exchange/calls";
/** While no call is on, the open conversation asks this often whether somebody is calling. */
const IDLE_MS = 3_000;
const ICON = "ck-icon-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control";
const PRIMARY = "inline-flex min-h-12 items-center justify-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";
const QUIET = "inline-flex min-h-11 items-center justify-center rounded-control border border-border-strong px-4 font-medium text-fg-primary hover:bg-surface-raised disabled:opacity-50";
const DANGER = "inline-flex min-h-12 items-center justify-center rounded-control bg-danger px-6 font-medium text-on-action hover:opacity-90 disabled:opacity-50";

const Phone = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
  </svg>
);

/** The status, never the server's words (`api-error.test.ts`): 409 on starting a call is «not yet» (`calls.ts`). 0 when offline. */
async function post(url: string, body: unknown): Promise<{ ok: boolean; status: number; json?: Wire }> {
  const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (!response) return { ok: false, status: 0 };
  if (!response.ok) return { ok: false, status: response.status };
  const json = (await response.json().catch(() => null)) as Wire | null;
  return { ok: true, status: response.status, json: json ?? undefined };
}

/**
 * A private partner call in an open exchange conversation (PRD T05): the
 * phone button in the top bar, and the sheet that rings, connects, mutes,
 * reconnects and hangs up. Audio only, WebRTC between the two browsers; the
 * server only passes the setting-up along (`exchange/call.ts`), and nothing
 * here records: no MediaRecorder, no copy of the stream, the sheet says so.
 *
 * The caller makes every offer, also the one that restarts a dropped
 * connection; the callee answers, or asks for a fresh offer when its side
 * failed. Candidates that come before the description they belong to wait.
 */
export function CallPanel({ t, conversation, name }: { t: T; conversation: string; name: string }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [muted, setMuted] = useState(false);
  const [partnerMuted, setPartnerMuted] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const pc = useRef<RTCPeerConnection | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const callId = useRef<string | null>(null);
  const role = useRef<Role | null>(null);
  const ice = useRef<IceServer[]>([]);
  const after = useRef(0);
  const waiting = useRef<RTCIceCandidateInit[]>([]);
  const audio = useRef<HTMLAudioElement | null>(null);
  const phaseRef = useRef<Phase>("idle");
  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const signal = useCallback(async (kind: SignalKind, payload: unknown) => {
    if (callId.current) await post(`${BASE}/${callId.current}`, { signal: { kind, payload } });
  }, []);

  /** Everything the browser gave us, given back: the microphone light goes out. */
  const release = useCallback(() => {
    pc.current?.close();
    pc.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    waiting.current = [];
    if (audio.current) audio.current.srcObject = null;
  }, []);

  const finish = useCallback(
    (reason: keyof T["ended"] | null) => {
      release();
      callId.current = null;
      role.current = null;
      after.current = 0;
      setMuted(false);
      setPartnerMuted(false);
      setNote(reason ? t.ended[reason] : null);
      go(reason ? "ended" : "idle");
    },
    [release, go, t],
  );

  const offer = useCallback(
    async (restart: boolean) => {
      const peer = pc.current;
      if (!peer) return;
      const made = await peer.createOffer(restart ? { iceRestart: true } : undefined);
      await peer.setLocalDescription(made);
      await signal("offer", { type: made.type, sdp: made.sdp });
    },
    [signal],
  );

  /** The connection, with the microphone on it. Throws when the microphone is refused. */
  const connect = useCallback(async () => {
    const media = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true }, video: false });
    stream.current = media;
    const peer = new RTCPeerConnection({ iceServers: ice.current });
    pc.current = peer;
    media.getTracks().forEach((track) => peer.addTrack(track, media));
    peer.onicecandidate = (event) => {
      if (event.candidate) void signal("ice", event.candidate.toJSON());
    };
    peer.ontrack = (event) => {
      if (audio.current) audio.current.srcObject = event.streams[0] ?? new MediaStream([event.track]);
    };
    peer.onconnectionstatechange = () => {
      const state = peer.connectionState;
      if (state === "connected") go("active");
      if ((state === "disconnected" || state === "failed") && phaseRef.current !== "ended") {
        go("reconnecting");
        if (role.current === "caller") void offer(true);
        else void signal("restart", null);
      }
    };
    return peer;
  }, [go, offer, signal]);

  const take = useCallback(
    async (kind: SignalKind, payload: Record<string, unknown>) => {
      const peer = pc.current;
      if (kind === "mute") return setPartnerMuted(payload.muted === true);
      if (!peer) return;
      if (kind === "restart" && role.current === "caller") return offer(true);
      if (kind === "offer" && role.current === "callee") {
        await peer.setRemoteDescription(payload as unknown as RTCSessionDescriptionInit);
        const made = await peer.createAnswer();
        await peer.setLocalDescription(made);
        await signal("answer", { type: made.type, sdp: made.sdp });
      }
      if (kind === "answer" && role.current === "caller") await peer.setRemoteDescription(payload as unknown as RTCSessionDescriptionInit);
      if (kind === "ice") {
        if (!peer.remoteDescription) waiting.current.push(payload as RTCIceCandidateInit);
        else await peer.addIceCandidate(payload as RTCIceCandidateInit).catch(() => undefined);
      }
      if ((kind === "offer" || kind === "answer") && peer.remoteDescription) {
        for (const candidate of waiting.current.splice(0)) await peer.addIceCandidate(candidate).catch(() => undefined);
      }
    },
    [offer, signal],
  );

  // While a call is on: where it is, and what the other side sent.
  useEffect(() => {
    if (phase === "idle" || phase === "ended" || phase === "ringing-in" || phase === "starting") return;
    let busy = false;
    const timer = setInterval(async () => {
      if (busy || !callId.current) return;
      busy = true;
      try {
        const response = await fetch(`${BASE}/${callId.current}?after=${after.current}`, { cache: "no-store" }).catch(() => null);
        if (!response || response.status === 404) {
          if (response) finish("hangup");
          return;
        }
        const got = (await response.json().catch(() => null)) as { call: NonNullable<Wire["call"]>; signals: { id: number; kind: SignalKind; payload: Record<string, unknown> }[] } | null;
        if (!got) return;
        if (got.call.state === "ended") return finish(got.call.endedReason ?? "hangup");
        if (got.call.state === "active" && phaseRef.current === "ringing-out") go("connecting");
        for (const s of got.signals) {
          after.current = Math.max(after.current, s.id);
          await take(s.kind, s.payload).catch(() => undefined);
        }
      } finally {
        busy = false;
      }
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [phase, finish, go, take]);

  // While no call is on: is somebody calling?
  useEffect(() => {
    if (phase !== "idle" && phase !== "ended") return;
    const timer = setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      const response = await fetch(`${BASE}?conversation=${encodeURIComponent(conversation)}`, { cache: "no-store" }).catch(() => null);
      const got = response?.ok ? ((await response.json().catch(() => null)) as Wire | null) : null;
      if (got?.call && got.call.state === "ringing" && got.call.role === "callee") {
        callId.current = got.call.id;
        role.current = "callee";
        ice.current = got.ice ?? [];
        setNote(null);
        go("ringing-in");
      }
    }, IDLE_MS);
    return () => clearInterval(timer);
  }, [phase, conversation, go]);

  // Leaving the conversation hangs up and turns the microphone off.
  useEffect(
    () => () => {
      if (callId.current) void fetch(`${BASE}/${callId.current}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "hangup" }), keepalive: true }).catch(() => undefined);
      release();
    },
    [release],
  );

  const supported = typeof window !== "undefined" && typeof RTCPeerConnection !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

  async function start() {
    setNote(null);
    go("starting");
    const got = await post(BASE, { conversation });
    if (!got.ok || !got.json?.call) {
      setNote(got.status === 409 ? t.early : t.failed);
      return go("ended");
    }
    callId.current = got.json.call.id;
    role.current = got.json.call.role;
    ice.current = got.json.ice ?? [];
    try {
      await connect();
      go("ringing-out");
      await offer(false);
    } catch {
      await post(`${BASE}/${callId.current}`, { action: "hangup" });
      finish(null);
      setNote(t.denied);
      go("ended");
    }
  }

  async function answer() {
    go("connecting");
    const got = await post(`${BASE}/${callId.current}`, { action: "answer" });
    if (!got.ok) return finish("cancelled");
    try {
      await connect();
    } catch {
      await post(`${BASE}/${callId.current}`, { action: "hangup" });
      finish(null);
      setNote(t.denied);
      go("ended");
    }
  }

  async function hangUp() {
    const id = callId.current;
    const action = phaseRef.current === "ringing-in" ? "decline" : phaseRef.current === "ringing-out" ? "cancel" : "hangup";
    if (id) await post(`${BASE}/${id}`, { action });
    finish(action === "decline" ? "declined" : action === "cancel" ? "cancelled" : "hangup");
  }

  function mute() {
    const next = !muted;
    stream.current?.getAudioTracks().forEach((track) => (track.enabled = !next));
    setMuted(next);
    void signal("mute", { muted: next });
  }

  const status =
    phase === "starting" || phase === "ringing-out"
      ? fill(t.calling, { name })
      : phase === "ringing-in"
        ? fill(t.incoming, { name })
        : phase === "connecting"
          ? t.connecting
          : phase === "reconnecting"
            ? t.reconnecting
            : phase === "active"
              ? fill(t.active, { name })
              : (note ?? "");

  if (!supported) return null;
  return (
    <>
      <button type="button" className={ICON} aria-label={fill(t.start, { name })} title={fill(t.start, { name })} disabled={phase !== "idle" && phase !== "ended"} onClick={() => void start()} data-exchange-call-start>
        <Phone />
      </button>
      {/* The other voice. Never recorded: it plays and is gone. */}
      <audio ref={audio} autoPlay className="hidden" />
      {phase !== "idle" && (
        <ModalSheet title={fill(t.title, { name })} closeLabel={phase === "ended" ? t.close : t.hangUp} onClose={() => (phase === "ended" ? finish(null) : void hangUp())}>
          <div className="flex min-w-0 flex-col gap-4" data-exchange-call data-call-phase={phase}>
            <p role="status" className="mb-0 text-lg font-medium text-fg-primary wrap-anywhere">{status}</p>
            {partnerMuted && phase === "active" && <p className="mb-0 text-sm text-fg-secondary">{fill(t.partnerMuted, { name })}</p>}
            <div className="flex flex-wrap gap-2">
              {phase === "ringing-in" && (
                <button type="button" className={PRIMARY} onClick={() => void answer()} data-exchange-call-answer>
                  {t.answer}
                </button>
              )}
              {(phase === "active" || phase === "reconnecting" || phase === "connecting") && (
                <button type="button" className={QUIET} aria-pressed={muted} onClick={mute} data-exchange-call-mute>
                  {muted ? t.unmute : t.mute}
                </button>
              )}
              {phase !== "ended" ? (
                <button type="button" className={DANGER} onClick={() => void hangUp()} data-exchange-call-hangup>
                  {phase === "ringing-in" ? t.decline : phase === "ringing-out" || phase === "starting" ? t.cancel : t.hangUp}
                </button>
              ) : (
                <button type="button" className={QUIET} onClick={() => finish(null)}>
                  {t.close}
                </button>
              )}
            </div>
            <p className="mb-0 text-sm leading-relaxed text-fg-muted">{t.private}</p>
          </div>
        </ModalSheet>
      )}
    </>
  );
}
