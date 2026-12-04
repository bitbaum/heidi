import { body, failed, PRIVATE, ready, refuse } from "../../../../lib/domain/stammtisch/http.ts";
import { stammtischEnter } from "../../../../lib/domain/limits.ts";
import { enter } from "../../../../lib/domain/stammtisch/service.ts";
import { isKind } from "../../../../lib/domain/stammtisch/table.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ kind, topic, private, learned }`: ask for a table.
 *
 *   kind     `pair` | `group`
 *   topic    null (any), `{ kind: "scene", id }` or `{ kind: "own", text }`
 *   private  true: a table of one's own, shared by its link, where no stranger is seated
 *   learned  as for the lobby
 *
 *   200 `{ id, with }`: the table, and whether somebody was already there
 *   400 `kind` | `topic` · 403 `adult` | `suspended` | `locked` · 503 `unchecked` (Heidi could not read an own topic)
 */
export async function POST(request: Request) {
  const ctx = await ready(request, stammtischEnter, "stammtisch-enter");
  if (ctx instanceof Response) return ctx;
  const { kind, topic, private: byLink, learned } = await body(request);
  if (!isKind(kind)) return refuse("kind", 400);
  try {
    const result = await enter(
      ctx.deps,
      ctx.rules,
      ctx.who,
      { kind, topic: topic ?? null, private: byLink === true, learned: Array.isArray(learned) ? learned.slice(0, 500) : [] },
      Date.now(),
    );
    if (result.ok) return Response.json({ id: result.id, with: result.with }, { headers: PRIVATE });
    return refuse(result.error, result.error === "topic" ? 400 : result.error === "unchecked" ? 503 : 403);
  } catch (error) {
    return failed("enter", error);
  }
}
