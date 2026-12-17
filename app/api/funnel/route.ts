import { dbConfigured } from "../../../lib/db/index.ts";
import { allow, funnel as funnelLimit, signedIn } from "../../../lib/domain/limits.ts";
import { routeCourse } from "../../../lib/course/route.ts";
import { audienceOf, browserStep, countFunnel } from "../../../lib/domain/metrics/funnel.ts";
import { tierOf } from "../../../lib/pay/tier.ts";

// Relative `.ts` imports, not the `@/*` alias: node's test runner exercises
// this handler directly, and the alias only resolves inside Next's build.

export const dynamic = "force-dynamic";

/**
 * POST `{ step }`: one funnel step a browser reached (`metrics/funnel.ts`).
 *
 * ALWAYS 204, as `/api/usage` answers: a step that is not on the browser's
 * list, a spent rate limit and no database all look the same, so the answer
 * tells a script nothing. The course is the request's own (`routeCourse`),
 * the audience is read from the session (a guest, or the account's tier);
 * neither the account nor the address is written with the count.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  if (!dbConfigured()) return done;
  if (!(await allow(funnelLimit, request, "funnel")).allowed) return done;
  const raw = await request.text().catch(() => "");
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    return done;
  }
  const step = browserStep((body as { step?: unknown } | null)?.step);
  if (!step) return done;
  const course = routeCourse(request).id;
  const actorId = await signedIn(request);
  const tier = actorId ? await tierOf(actorId, new Date(), course).catch(() => "free" as const) : "free";
  await countFunnel(step, course, audienceOf(actorId, tier));
  return done;
}
