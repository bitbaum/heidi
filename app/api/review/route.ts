import { dbConfigured } from "../../../lib/db/index.ts";
import { run } from "../../../lib/db/run.ts";
import { allow, lineReview } from "../../../lib/domain/limits.ts";
import { readReader, readReview, saveReview } from "../../../lib/domain/review/lines.ts";
import { sceneById } from "../../../lib/situations/display.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/review: what a native speaker says about one line of a scene
 * (`line_reviews` in the schema for why, and why there is no account).
 *
 * Unlike the anonymous totals this one answers honestly: the reader pressed
 * a button about a sentence and is owed "noted" or "that did not get
 * through". Only a line that exists can be reviewed, and the wording stored
 * beside the verdict is the server's own, never the client's.
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(lineReview, request, "line-review")).allowed) return json({ error: "slow-down" }, 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const reader = readReader((body as { reader?: unknown } | null)?.reader);
  const review = readReview(body, (scene, line) => sceneById(scene)?.phrases[line]?.target);
  if (!reader || !review) return json({ error: "invalid" }, 400);
  try {
    await saveReview(run, reader, review, new Date());
  } catch (error) {
    console.error("[review] a verdict could not be written", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 200);
}
