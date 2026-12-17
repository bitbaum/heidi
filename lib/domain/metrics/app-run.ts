import type { Run } from "../../db/run.ts";

/**
 * The app's statement runner, or null on a deployment without a database
 * (the product counts nothing there). Imported lazily, so a test that hands
 * its own `Run` never opens the pool.
 */
export async function appRun(): Promise<Run | null> {
  const { dbConfigured } = await import("../../db/index.ts");
  if (!dbConfigured()) return null;
  return (await import("../../db/run.ts")).run;
}
