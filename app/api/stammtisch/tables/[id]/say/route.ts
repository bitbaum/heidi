import { body, failed, PRIVATE, ready, refuse } from "../../../../../../lib/domain/stammtisch/http.ts";
import { stammtischSay } from "../../../../../../lib/domain/limits.ts";
import { say } from "../../../../../../lib/domain/stammtisch/service.ts";
import { isTableId } from "../../../../../../lib/domain/stammtisch/table.ts";
import { routeCourse } from "../../../../../../lib/course/route.ts";
import { noteActivity } from "../../../../../../lib/domain/metrics/activity.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ text, ticket? }`: say something at the table. What happens to it is
 * the rulebook's (`stammtisch/decide.ts`).
 *
 *   200 `{ kind: "sent", nudge, goal }`      delivered
 *   200 `{ kind: "suggest", zh, ticket }`    nothing delivered yet: the line in Zurich German,
 *                                            and the ticket that sends exactly that line
 *   400 `empty` | `too-long`
 *   404 `gone`
 *   409 `refused` `{ mutedMs }`  not Zurich German, under the cooldown rule
 *   429 `muted` `{ mutedMs }` · `spent` (the day's messages are used up) · too many
 *   503 `retry`   Heidi could not read it; it was not delivered and can be sent again
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, stammtischSay, "stammtisch-say");
  if (ctx instanceof Response) return ctx;
  const { text, ticket, asIs } = await body(request);
  noteActivity(ctx.who.actorId, "stammtisch", routeCourse(request).id);
  try {
    const result = await say(ctx.deps, ctx.rules, id, ctx.who.actorId, { text, ticket, asIs }, Date.now());
    if (result.ok) return Response.json(result.kind === "sent" ? { kind: "sent", nudge: result.nudge, goal: result.goal } : { kind: "suggest", zh: result.zh, ticket: result.ticket }, { headers: PRIVATE });
    const status = { gone: 404, empty: 400, "too-long": 400, spent: 403, retry: 503, muted: 409, refused: 409 }[result.error];
    return refuse(result.error, status, "mutedMs" in result ? { mutedMs: result.mutedMs } : {});
  } catch (error) {
    return failed("say", error);
  }
}
