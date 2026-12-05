import { planFor } from "@/lib/domain/mastery/subjects";

/**
 * A topic's mastery plan (`lib/domain/mastery/mastery.ts` `Plan`): which
 * questions are about which word, sentence and kind. Pack data only, the same
 * for everyone, so it is cached hard; the learner's own records never come
 * here, the browser applies them. For the surfaces whose plan is too large to
 * put in the page: Home reads the whole course (`all`) from here.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const plan = planFor(decodeURIComponent((await params).key));
  if (!plan) return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
  return Response.json(plan, { headers: { "cache-control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
