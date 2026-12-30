import { dbConfigured } from "../../../../lib/db/index.ts";
import { allow, funnel as activityLimit, signedIn } from "../../../../lib/domain/limits.ts";
import { routeCourse } from "../../../../lib/course/route.ts";
import { browserSurface, recordActivity } from "../../../../lib/domain/metrics/activity.ts";

// Relative `.ts` imports so node's test runner can exercise this handler directly.

export const dynamic = "force-dynamic";

const MAX_BYTES = 1024;

/**
 * POST `{ surface }`: records one privacy-preserving daily study-surface row
 * (`activity_days`) for a SIGNED-IN learner only.
 *
 * Guests are ignored immediately (always 204, no-store). Never records URLs,
 * queries, content, timestamps within the day, or device identifiers.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!dbConfigured()) return done;
  if (!(await allow(activityLimit, request, "activity")).allowed) return done;
  const actorId = await signedIn(request);
  if (!actorId) return done;
  const raw = (await request.text().catch(() => "")).slice(0, MAX_BYTES);
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    return done;
  }
  const surface = browserSurface((body as { surface?: unknown } | null)?.surface);
  if (!surface) return done;
  await recordActivity(actorId, surface, routeCourse(request).id);
  return done;
}
