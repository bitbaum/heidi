/**
 * The process's memory, as numbers an operator can read.
 *
 * The freeze of 2026-12-05 17:12 was a memory problem nobody could see until
 * the box stopped answering: nothing logged RSS, and /api/health said "ok".
 * Most of the growth was native (sharp, below the JS heap), so the snapshot
 * reports RSS and `external` next to the heap — a heap that stays flat while
 * RSS climbs points at native code, not at a leak in JavaScript.
 *
 * `memorySnapshot()` goes into /api/health; `startMemoryLog()` writes one
 * `[heidi/mem]` line every five minutes to the journal, from a timer that
 * never keeps the process alive and is started once per process.
 */

export type MemorySnapshot = {
  rssMB: number;
  heapUsedMB: number;
  heapTotalMB: number;
  externalMB: number;
  arrayBuffersMB: number;
  uptimeMin: number;
};

const mb = (bytes: number) => Math.round((bytes / 1024 / 1024) * 10) / 10;

export function memorySnapshot(): MemorySnapshot {
  const m = process.memoryUsage();
  return {
    rssMB: mb(m.rss),
    heapUsedMB: mb(m.heapUsed),
    heapTotalMB: mb(m.heapTotal),
    externalMB: mb(m.external),
    arrayBuffersMB: mb(m.arrayBuffers),
    uptimeMin: Math.round((process.uptime() / 60) * 10) / 10,
  };
}

export function memoryLine(s: MemorySnapshot = memorySnapshot()): string {
  return `[heidi/mem] rss=${s.rssMB}MB heap=${s.heapUsedMB}/${s.heapTotalMB}MB external=${s.externalMB}MB buffers=${s.arrayBuffersMB}MB uptime=${s.uptimeMin}m`;
}

const KEY = Symbol.for("heidi.memory-log");
type Slot = { timer: ReturnType<typeof setInterval> | null };
const slot: Slot = ((globalThis as Record<symbol, Slot | undefined>)[KEY] ??= { timer: null });

/**
 * Starts the five-minute log line, once per process. Returns the timer
 * (the one already running when called again).
 */
export function startMemoryLog(intervalMs = 300_000, log: (line: string) => void = console.log): ReturnType<typeof setInterval> {
  if (slot.timer) return slot.timer;
  const timer = setInterval(() => {
    try {
      log(memoryLine());
    } catch {
      // A log line must never take the server down.
    }
  }, intervalMs);
  timer.unref();
  slot.timer = timer;
  return timer;
}

export function stopMemoryLog(): void {
  if (slot.timer) clearInterval(slot.timer);
  slot.timer = null;
}
