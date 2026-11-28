/**
 * Tell the server that something happened: one anonymous total, raised by
 * one (`lib/domain/usage/keys.ts` for what may be said, and why nothing in
 * it is about a person).
 *
 * Fire and forget. No answer is read, nothing is retried, and a failure is
 * silent: a count that did not arrive must never be felt by the learner.
 * `keepalive`, so the last answer of a run still leaves a page being closed.
 */
export function count(key: string): void {
  if (typeof window === "undefined") return;
  try {
    void fetch("/api/usage", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // No network, no count.
  }
}
