"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LineOut, TableView } from "@/lib/domain/stammtisch/service";
import { POLL_MS } from "@/lib/domain/stammtisch/table";

export type TableState = {
  view: TableView | null;
  /** Every line this phone has been given, in order. */
  lines: LineOut[];
  /** `gone`: no such table, or no seat at it. */
  gone: boolean;
  offline: boolean;
};

/**
 * A table, kept up to date by asking every second and a half
 * (`/api/stammtisch/tables/[id]`): the phone sends the version it has and the
 * last line it holds, and is answered 204 while nothing moved.
 *
 * Short polling for the reason the live rounds use it (`play/use-room.ts`):
 * one small box, no socket server, and an idle poll is one row read.
 *
 * `reset` forgets the lines: what a reader sees of a line depends on their
 * own filter, so after a switch the table is read again from its start.
 */
export function useTable(id: string) {
  const [state, setState] = useState<TableState>({ view: null, lines: [], gone: false, offline: false });
  const version = useRef<number | null>(null);
  const after = useRef(0);
  const inFlight = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const poll = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const query = new URLSearchParams({ after: String(after.current) });
      if (version.current !== null) query.set("v", String(version.current));
      const response = await fetch(`/api/stammtisch/tables/${id}?${query}`, { cache: "no-store" });
      if (response.status === 404 || response.status === 401) {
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
      const { view } = (await response.json()) as { view: TableView };
      const from = after.current;
      version.current = view.v;
      after.current = Math.max(from, ...view.lines.map((l) => l.seq));
      setState((s) => ({
        view,
        lines: from === 0 ? view.lines : [...s.lines, ...view.lines.filter((l) => l.seq > from)],
        gone: false,
        offline: false,
      }));
    } catch {
      setState((s) => ({ ...s, offline: true }));
    } finally {
      inFlight.current = false;
    }
  }, [id]);

  useEffect(() => {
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
  }, [poll]);

  const refresh = useCallback(() => void poll(), [poll]);
  const reset = useCallback(() => {
    version.current = null;
    after.current = 0;
    setState((s) => ({ ...s, gone: false }));
    void poll();
  }, [poll]);
  return { ...state, refresh, reset };
}
