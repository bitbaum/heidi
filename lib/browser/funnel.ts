import type { FunnelStep } from "../domain/metrics/funnel.ts";

/**
 * Tell the server a visitor reached a funnel step (`domain/metrics/funnel.ts`):
 * one count, nothing about who.
 *
 * AT MOST ONCE PER STEP PER TAB SESSION. A reload, a second warm-up or the
 * plans page opened twice is the same visitor at the same step; counting
 * each would make every step look better than it is. The tab remembers
 * which steps it sent under `SENT_KEY` in `sessionStorage`, which is gone
 * when the tab closes. Without storage (a private window that refuses it)
 * the step is still sent, once per page.
 *
 * Fire and forget: `sendBeacon`, so a step reached as the page is left still
 * arrives, else `fetch` with `keepalive`. Nothing is read back and a failure
 * is silent.
 */
export const SENT_KEY = "heidi.funnel.v1";

/** The steps already sent, from what the tab holds; anything unreadable is none. */
export function sentSteps(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch {
    return [];
  }
}

const sentInPage = new Set<string>();

export function funnelStep(step: FunnelStep): void {
  if (typeof window === "undefined" || sentInPage.has(step)) return;
  sentInPage.add(step);
  try {
    const sent = sentSteps(window.sessionStorage.getItem(SENT_KEY));
    if (sent.includes(step)) return;
    window.sessionStorage.setItem(SENT_KEY, JSON.stringify([...sent, step]));
  } catch {
    // No storage: sent once for this page.
  }
  const body = JSON.stringify({ step });
  try {
    if (navigator.sendBeacon?.("/api/funnel", new Blob([body], { type: "application/json" }))) return;
    void fetch("/api/funnel", { method: "POST", headers: { "content-type": "application/json" }, body, keepalive: true }).catch(() => undefined);
  } catch {
    // No network, no count.
  }
}
