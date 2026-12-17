import { run } from "../../../../lib/db/run.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";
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
export async function GET(request: Request) {
  const course = routeCourse(request);
  const data = courseData(course.id);
  if (!(await callerIsOwner())) return notFound();
  try {
    const { readers, lines } = await allReviews(run, course.id);
    const body = {
      readers,
      lines: lines.map((entry) => ({ ...entry, now: sceneById(entry.scene, data.scenes)?.phrases[entry.line]?.target ?? null })),
    };
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("[owner] the reviews could not be read", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "unavailable" }, { status: 503, headers: { "cache-control": "no-store" } });
  }
}
