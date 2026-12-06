/**
 * ONE SEND AT A TIME, per person and conversation.
 *
 * A private message is read by the tone gate before it is stored
 * (`tone.ts`), and that takes a moment. A second tap in that moment must not
 * start a second send: `enter` answers null while the first is still running,
 * and the route refuses with `busy`. The screen disables Send for the same
 * moment; this is the server's half, for a client that does not.
 *
 * Kept in this process's memory, on `globalThis` so a reloaded module shares
 * it. The app runs as one process; a second one would only mean two sends can
 * be READ at once, and each is still held or stored by the gate on its own:
 * this is a guard against a double tap, the gate is the guard against a rude
 * line.
 *
 * A key is dropped after `STALE_MS` even if nobody left: a request that died
 * without its `finally` cannot lock a conversation for good.
 */
const KEY = Symbol.for("exchange/inflight");
const STALE_MS = 60_000;

const running: Map<string, number> = ((globalThis as Record<symbol, Map<string, number> | undefined>)[KEY] ??= new Map());

/** Take the place for `key`. Null: somebody has it. Otherwise the function that gives it back. */
export function enter(key: string, now: number = Date.now()): (() => void) | null {
  const since = running.get(key);
  if (since !== undefined && now - since < STALE_MS) return null;
  running.set(key, now);
  return () => {
    if (running.get(key) === now) running.delete(key);
  };
}
