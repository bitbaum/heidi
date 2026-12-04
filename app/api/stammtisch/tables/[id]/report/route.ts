import { body, failed, PRIVATE, ready, refuse } from "../../../../../../lib/domain/stammtisch/http.ts";
import { stammtischWrite } from "../../../../../../lib/domain/limits.ts";
import { reportSeat } from "../../../../../../lib/domain/stammtisch/service.ts";
import { isTableId } from "../../../../../../lib/domain/stammtisch/table.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ seat, reason?, block? }`: report the person on that seat, block
 * them, or both. A report keeps their last lines for whoever runs the
 * product; a block keeps the two apart at every later table.
 *
 *   200 `{ ok }` · 400 `bad` · 404 `gone`
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, stammtischWrite, "stammtisch-write");
  if (ctx instanceof Response) return ctx;
  const { seat, reason, block } = await body(request);
  try {
    const result = await reportSeat(ctx.deps, id, ctx.who.actorId, { seat, reason, block }, Date.now());
    return result.ok ? Response.json({ ok: true }, { headers: PRIVATE }) : refuse(result.error, result.error === "gone" ? 404 : 400);
  } catch (error) {
    return failed("report", error);
  }
}
