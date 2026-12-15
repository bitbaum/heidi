import { run } from "../../../../lib/db/run.ts";
import { ACTIVE_COURSE } from "../../../../lib/course/registry.ts";
import { callerIsOwner, notFound } from "../../../../lib/domain/owner/session.ts";
import { allReviews } from "../../../../lib/domain/review/lines.ts";
import { sceneById } from "../../../../lib/situations/display.ts";

export const dynamic = "force-dynamic";

/**
 * GET /api/owner/reviews: what native speakers said about the lines of the
 * situations, disputed lines first, each beside the line as it reads NOW —
 * so a verdict on a wording that has since been corrected shows as such.
 *
 * Owner only, 404 for anybody else, JSON like `/api/owner/numbers`.
 */
export async function GET() {
  if (!(await callerIsOwner())) return notFound();
  try {
    const { readers, lines } = await allReviews(run, ACTIVE_COURSE.id);
    const body = {
      readers,
      lines: lines.map((entry) => ({ ...entry, now: sceneById(entry.scene)?.phrases[entry.line]?.target ?? null })),
    };
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[owner] the reviews could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
