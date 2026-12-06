/**
 * How much memory this process holds, in whole megabytes: the gauge
 * `/api/health` answers with and the `[heidi/mem]` line the server logs.
 *
 * The box runs ~20 sites. Heidi's process was the one growing, and nothing
 * said by how much or since when: a restart cleared the evidence along with
 * the memory. This puts the number where the watchdog already reads (health)
 * and where the journal keeps it (one log line every few minutes), so a
 * climb shows up as a series instead of a guess.
 *
 * Figures only: no request, no address, nothing a reader typed.
 */

export type MemoryGauge = {
  /** Resident set: what the box actually gives this process. */
  rssMb: number;
  heapUsedMb: number;
  heapTotalMb: number;
  /** Buffers and native allocations outside the JS heap (sharp's pixels land here). */
  externalMb: number;
  arrayBuffersMb: number;
  /** Seconds since the process started, so a figure can be read against a deploy. */
  uptimeS: number;
};

const MB = 1024 * 1024;
const mb = (bytes: number) => Math.round(bytes / MB);

export function memoryGauge(
  usage: NodeJS.MemoryUsage = process.memoryUsage(),
  uptime: number = process.uptime(),
): MemoryGauge {
  return {
    rssMb: mb(usage.rss),
    heapUsedMb: mb(usage.heapUsed),
    heapTotalMb: mb(usage.heapTotal),
    externalMb: mb(usage.external),
    arrayBuffersMb: mb(usage.arrayBuffers),
    uptimeS: Math.round(uptime),
  };
}

/** One greppable line: `[heidi/mem] rss=… heap=…/… ext=… ab=… up=…s`. */
export function memoryLine(g: MemoryGauge = memoryGauge()): string {
  return `[heidi/mem] rss=${g.rssMb}MB heap=${g.heapUsedMb}/${g.heapTotalMb}MB ext=${g.externalMb}MB ab=${g.arrayBuffersMb}MB up=${g.uptimeS}s`;
}

/** Every five minutes: 288 lines a day, enough to see a slope. */
export const MEMORY_LOG_INTERVAL_MS = 5 * 60 * 1000;

let timer: ReturnType<typeof setInterval> | null = null;

/**
 * Logs the line once now and then on an interval. Idempotent (a second call
 * is a no-op), and the timer is unref'd so it never keeps a process alive.
 * Returns a stop function, for tests.
 */
export function startMemoryLog(
  log: (line: string) => void = (line) => console.log(line),
  intervalMs: number = MEMORY_LOG_INTERVAL_MS,
): () => void {
  if (timer) return stopMemoryLog;
  log(memoryLine());
  timer = setInterval(() => log(memoryLine()), intervalMs);
  timer.unref?.();
  return stopMemoryLog;
}

function stopMemoryLog() {
  if (timer) clearInterval(timer);
  timer = null;
}
