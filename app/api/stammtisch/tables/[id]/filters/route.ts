import { body, failed, PRIVATE, ready, refuse } from "../../../../../../lib/domain/stammtisch/http.ts";
import { stammtischWrite } from "../../../../../../lib/domain/limits.ts";
import { setFilters } from "../../../../../../lib/domain/stammtisch/service.ts";
import { isTableId } from "../../../../../../lib/domain/stammtisch/table.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ mouth?, ears? }`: this person's two filters at this table.
 * `mouth`: Heidi helps what I send into Zurich German. `ears`: Heidi screens
 * what I receive.
 *
 *   200 `{ ok }` · 400 `bad` · 403 `locked` (the rulebook does not allow the ears off)
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, stammtischWrite, "stammtisch-write");
  if (ctx instanceof Response) return ctx;
  const { mouth, ears } = await body(request);
  try {
    const result = await setFilters(ctx.deps, ctx.rules, id, ctx.who.actorId, { mouth, ears }, Date.now());
    return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "locked" ? 403 : 400);
  } catch (error) {
    return failed("filters", error);
  }
}
