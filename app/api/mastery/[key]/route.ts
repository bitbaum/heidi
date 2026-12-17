import { planFor } from "@/lib/domain/mastery/subjects";
import { routeAccess, routeCourse } from "@/lib/course/route";
import { courseData } from "@/lib/course/data";

/**
 * A topic's mastery plan (`lib/domain/mastery/mastery.ts` `Plan`): which
 * questions are about which word, sentence and kind. Pack data only, the same
 * for everyone, so it is cached hard; the learner's own records never come
 * here, the browser applies them. For the surfaces whose plan is too large to
 * put in the page: Home reads the whole course (`all`) from here.
 */
export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const key = decodeURIComponent((await params).key);
  // A06: with several courses (the switch, or this device's preview pass) the
  // plan is the request's course's, so no shared cache may keep one course's for another.
  const access = routeAccess(request);
  const multi = access.multi;
  const plan = multi ? courseData(routeCourse(request, access).id).mastery.planFor(key) : planFor(key);
  if (!plan) return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
  const cache = multi ? "private, max-age=3600" : "public, max-age=3600, stale-while-revalidate=86400";
  return Response.json(plan, { headers: { "cache-control": cache, ...(multi ? { vary: "Cookie" } : {}) } });
}
