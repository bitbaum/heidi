/**
 * Keeps sharp's NATIVE memory small. `next/image`'s optimiser runs on the box
 * (prod has no NEXT_PUBLIC_MEDIA_BASE), and its memory is not on the JS heap.
 *
 * Measured on the live process before the freeze of 2026-12-05 17:12 (cgroup
 * 847M against MemoryHigh 768M; the unit stayed "active", so nothing
 * restarted it): the heap grew ~15 MB/h and a 50-minute heap profile kept
 * 17 MB, while RSS went 217 -> 345 MB in five minutes with the heap flat, in
 * a window of `/_next/image` requests at 1920 and 3840 px.
 *
 * - `cache(false)`: libvips' operation cache keeps decoded images and results
 *   for reuse. A 3840 px photograph is tens of MB decoded; a site with a few
 *   dozen photographs never hits that cache usefully (Next caches the encoded
 *   result on disk), so it only holds memory.
 * - `concurrency(1)`: libvips threads per image, each with its own buffers.
 *   Next's own loader lowers it only when it is above 1 and touches the cache
 *   only when told to (`imgOptOperationCache`), so both settings survive it.
 *
 * Called once from `instrumentation.ts`. Never throws: sharp missing (a dev
 * box without it, the edge runtime) is a no-op, and so is a sharp that
 * refuses a setting. The sharp module is injectable for the test.
 */

type SharpLike = { cache: (options: boolean) => unknown; concurrency: (n?: number) => number };

const KEY = Symbol.for("heidi.native-memory");
type Slot = { applied: boolean };
const slot: Slot = ((globalThis as Record<symbol, Slot | undefined>)[KEY] ??= { applied: false });

async function loadSharp(): Promise<SharpLike | null> {
  try {
    const mod = (await import("sharp")) as unknown as { default?: SharpLike } & Partial<SharpLike>;
    return (mod.default ?? (mod as SharpLike)) || null;
  } catch {
    return null;
  }
}

/** Whether the limits were applied (now or by an earlier call in this process). */
export async function limitNativeMemory(load: () => Promise<SharpLike | null> = loadSharp): Promise<boolean> {
  if (slot.applied) return true;
  const sharp = await load().catch(() => null);
  if (!sharp) return false;
  try {
    sharp.cache(false);
    sharp.concurrency(1);
    slot.applied = true;
  } catch {
    // A sharp that refuses a setting still serves images; leave it as it is.
  }
  return slot.applied;
}

/** Test seam: forget that the limits were applied. */
export function resetNativeMemoryForTest(): void {
  slot.applied = false;
}
