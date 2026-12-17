import { dbConfigured } from "../../../lib/db/index.ts";
import { run } from "../../../lib/db/run.ts";
import { allow, usage as usageLimit } from "../../../lib/domain/limits.ts";
import { SECTORS } from "../../../lib/config/sectors.ts";
import { routeCourse } from "../../../lib/course/route.ts";
import { courseData, type CourseData } from "../../../lib/course/data.ts";
import { countUsage } from "../../../lib/domain/usage/count.ts";
import { usageKey, type Known } from "../../../lib/domain/usage/keys.ts";

export const dynamic = "force-dynamic";

/**
 * What a course has, so a key can only name something real: its run scenes
 * and its questions (another course's question ids carry its prefix, so
 * their totals stay apart), and the sector pages. Built once per course.
 */
const known = new WeakMap<CourseData, Known>();
function knownOf(data: CourseData): Known {
  let made = known.get(data);
  if (!made) {
    made = {
      scenes: new Map(data.runScenes.map((scene) => [scene.id, scene.parts.length])),
      items: new Set(data.bank.items.map((item) => item.id)),
      sectors: new Set(SECTORS.map((sector) => sector.id)),
    };
    known.set(data, made);
  }
  return made;
}

/**
 * POST /api/usage: raise one anonymous total by one (`usage/keys.ts`).
 *
 * ALWAYS 204, whatever happened: a key that was refused, a spent rate limit,
 * no database. The page that sent it does nothing with the answer, and a
 * status that distinguished them would only tell a script which keys exist.
 * Nothing about the caller is read except what the rate limit needs, and
 * that is not stored with the count. A key is checked against the request's
 * course (`routeCourse`, A06).
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!dbConfigured()) return done;
  if (!(await allow(usageLimit, request, "usage")).allowed) return done;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return done;
  }
  const key = usageKey((body as { key?: unknown } | null)?.key, knownOf(courseData(routeCourse(request).id)));
  if (!key) return done;
  try {
    await countUsage(run, key, new Date());
  } catch {
    // A total that could not be written is a total that is one short.
  }
  return done;
}
