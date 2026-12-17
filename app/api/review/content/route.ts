import { dbConfigured } from "../../../../lib/db/index.ts";
import { run } from "../../../../lib/db/run.ts";
import { allow, lineReview } from "../../../../lib/domain/limits.ts";
import { readReader } from "../../../../lib/domain/review/lines.ts";
import { readContentReview, saveContentReview } from "../../../../lib/domain/review/content.ts";
import { namedCourse } from "../../../../lib/course/route.ts";
import { courseData } from "../../../../lib/course/data.ts";

export const dynamic = "force-dynamic";

const json = (body: unknown, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/**
 * POST /api/review/content: what anybody says about a course word or a
 * dialect form (`content_reviews`). Same contract as
 * `/api/review`: only a sentence that exists can be judged, and the wording
 * stored is the server's own. In the request's course, or the course the
 * screen names (`course`: a challenge question disagreed with where the
 * challenge was made in another course than the reader's pages).
 */
export async function POST(request: Request) {
  if (!dbConfigured()) return json({ error: "unavailable" }, 503);
  if (!(await allow(lineReview, request, "content-review")).allowed) return json({ error: "slow-down" }, 429);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const given = body as { reader?: unknown; course?: unknown } | null;
  const course = namedCourse(request, given?.course);
  const reader = readReader(given?.reader);
  const review = readContentReview(body, courseData(course.id));
  if (!reader || !review) return json({ error: "invalid" }, 400);
  try {
    await saveContentReview(run, reader, review, new Date(), course.id);
  } catch (error) {
    console.error("[review/content] a verdict could not be written", error instanceof Error ? error.name : "unknown");
    return json({ error: "unavailable" }, 503);
  }
  return json({ ok: true }, 200);
}
