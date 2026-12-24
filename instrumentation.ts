import type { Instrumentation } from "next";

/**
 * Runs once when the server process starts. Node runtime only: sharp and
 * `process.memoryUsage()` do not exist on the edge.
 *
 * - `limitNativeMemory()`: sharp's operation cache off, one libvips thread
 *   (`lib/server/native-memory.ts`). The box's image optimiser was the
 *   native growth behind the freeze of 2026-12-05.
 * - `startMemoryLog()`: one `[heidi/mem]` line every five minutes in the
 *   journal (`lib/server/memory.ts`), so the next climb is seen before it
 *   freezes the box.
 * - `startWarming()`: each course's pages are asked for once, so no visitor
 *   waits for a course to be built (`lib/server/warm-courses.ts`).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { limitNativeMemory } = await import("./lib/server/native-memory.ts");
  const { startMemoryLog } = await import("./lib/server/memory.ts");
  const { startWarming } = await import("./lib/server/warm-courses.ts");
  await limitNativeMemory();
  startMemoryLog();
  startWarming();
}

/**
 * Next's hook for an error that reached the server's boundary: thrown while
 * rendering a page, or out of a route handler, and not caught by anybody.
 *
 * It hands the error to the one sink (`lib/domain/errors/sink.ts`) with the
 * route's FILE path (`context.routePath`, e.g. `/[locale]/practice`), not
 * the address that was requested: the address can carry what a person typed.
 * The request's headers are not read at all.
 *
 * Imported inside the function: this file is also evaluated in runtimes
 * that have no database driver, and at build time.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { reportServerError } = await import("./lib/domain/errors/report.ts");
  await reportServerError(context.routePath, error);
};
