import { after } from "next/server";
import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { lastRunAt, summarise } from "../../../../lib/domain/bench/bench.ts";
import { benchHistory, benchNow } from "../../../../lib/domain/bench/live.ts";
import { callerIsOwner, notFound } from "../../../../lib/domain/owner/session.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** GET: the recent runs, in full. POST: run one now, in the background. Owner only, 404 for anybody else. */
export async function GET() {
  if (!(await callerIsOwner())) return notFound();
  const runs = await benchHistory();
  return json({ runs: runs.map((r) => ({ ...summarise(r), results: r.results })) });
}

/** At most one in ten minutes: each run spends about fifteen free-tier calls. */
const MIN_GAP_MS = 10 * 60 * 1000;

export async function POST() {
  if (!(await callerIsOwner())) return notFound();
  if (!dbConfigured()) return json({ error: "No database" }, 503);
  const last = await lastRunAt(run);
  if (last && Date.now() - last.getTime() < MIN_GAP_MS) return json({ started: false, reason: "a run finished less than ten minutes ago" }, 429);
  after(async () => {
    try {
      await benchNow();
    } catch (error) {
      console.warn("[bench] a run asked for by the owner failed", error instanceof Error ? error.name : "unknown");
    }
  });
  return json({ started: true, note: "About two minutes. Then GET this address, or open /models." }, 202);
}
