"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HOST_HEADER, PLAYER_HEADER, POLL_MS } from "@/lib/domain/play/room";
import type { RoomView } from "@/lib/domain/play/view";

export type RoomState = {
  view: RoomView | null;
  /** When the open question's clock runs out, by this device's clock (set from the server's remaining time). */
  deadline: number | null;
  /** The host's live count of answers to the open question. */
  answered: number | null;
  gone: boolean;
  /** Set when the last poll could not reach the server; the next one tries again. */
  offline: boolean;
};

/**
 * A room, kept up to date by asking about once a second.
 *
 * SHORT POLLING, on purpose. One small box, no websocket server to run, and a
 * poll that is up to date costs the server one primary-key read and answers
 * 204 with no body (`/api/play/rooms/[code]`). The phone sends the version it
 * has; only when the room moved does a full view come back.
 *
 * The clock on screen counts down from the time left as the SERVER said it,
 * so a phone whose own clock is wrong still shows the right seconds.
 */
export function useRoom(code: string | null, secret: { host?: string; token?: string }) {
  const [state, setState] = useState<RoomState>({ view: null, deadline: null, answered: null, gone: false, offline: false });
  const version = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inFlight = useRef(false);
  const { host, token } = secret;

  const poll = useCallback(async () => {
    if (!code || inFlight.current) return;
    inFlight.current = true;
    try {
      const headers: Record<string, string> = {};
      if (host) headers[HOST_HEADER] = host;
      if (token) headers[PLAYER_HEADER] = token;
      const query = version.current === null ? "" : `?v=${version.current}`;
      const response = await fetch(`/api/play/rooms/${code}${query}`, { headers, cache: "no-store" });
      if (response.status === 404) {
        setState((s) => ({ ...s, gone: true, offline: false }));
        return;
      }
      if (response.status === 204) {
        setState((s) => (s.offline ? { ...s, offline: false } : s));
        return;
      }
      if (!response.ok) {
        setState((s) => ({ ...s, offline: true }));
        return;
      }
      const body = (await response.json()) as { view?: RoomView; answered?: number };
      if (body.view) {
        const view = body.view;
        version.current = view.v;
        setState({
          view,
          deadline: view.phase === "question" ? Date.now() + view.remainingMs : null,
          answered: view.answered ?? null,
          gone: false,
          offline: false,
        });
      } else if (typeof body.answered === "number") {
        setState((s) => ({ ...s, answered: body.answered!, offline: false }));
      }
    } catch {
      setState((s) => ({ ...s, offline: true }));
    } finally {
      inFlight.current = false;
    }
  }, [code, host, token]);

  useEffect(() => {
    if (!code) return;
    let stopped = false;
    const loop = async () => {
      await poll();
      if (!stopped) timer.current = setTimeout(loop, POLL_MS);
    };
    void loop();
    return () => {
      stopped = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [code, poll]);

  /** Ask now, after this phone changed something (a host's button, an answer). */
  const refresh = useCallback(() => void poll(), [poll]);
  return { ...state, refresh };
}

/** Seconds left on a deadline, re-rendered by the caller's own tick. */
export function secondsLeft(deadline: number | null, now: number): number {
  return deadline === null ? 0 : Math.max(0, Math.ceil((deadline - now) / 1000));
}

/** A tick every quarter second while `on`, for the countdown. */
export function useTick(on: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [on]);
  return now;
}
