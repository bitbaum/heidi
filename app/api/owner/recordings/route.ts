import { run } from "../../../../lib/db/run.ts";
import { ACTIVE_COURSE } from "../../../../lib/course/registry.ts";
import { notFound, ownerActor } from "../../../../lib/domain/owner/session.ts";
import { allRecordings, decideRecording, readRecordingId } from "../../../../lib/domain/review/recordings.ts";
import { sceneById } from "../../../../lib/situations/display.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * GET /api/owner/recordings: what native speakers recorded, what waits first,
 * each beside the line as it reads NOW (a take of a wording corrected since
 * says another sentence and shows as such). Owner only, 404 for anybody else.
 */
export async function GET() {
  if (!(await ownerActor())) return notFound();
  try {
    const all = await allRecordings(run, ACTIVE_COURSE.id);
    return json({ ...all, recordings: all.recordings.map((r) => ({ ...r, now: sceneById(r.scene)?.phrases[r.line]?.target ?? null })) });
  } catch (error) {
    console.error("[owner] the recordings could not be read", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
}

/** POST /api/owner/recordings: `{ id, status: "approved" | "rejected" }` after listening. Owner only. */
export async function POST(request: Request) {
  const actor = await ownerActor();
  if (!actor) return notFound();
  let body: { id?: unknown; status?: unknown } | null;
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const id = readRecordingId(body?.id);
  if (!id || (body?.status !== "approved" && body?.status !== "rejected")) return json({ error: "invalid" }, 400);
  try {
    return (await decideRecording(run, ACTIVE_COURSE.id, id, body.status, actor, new Date())) ? json({ ok: true }) : json({ error: "unknown" }, 404);
  } catch (error) {
    console.error("[owner] a recording could not be decided", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
}
