import { failed, PRIVATE, ready, refuse } from "../../../../../lib/domain/stammtisch/http.ts";
import { stammtischEnter, stammtischWrite } from "../../../../../lib/domain/limits.ts";
import { joinByLink, leaveTable, poll } from "../../../../../lib/domain/stammtisch/service.ts";
import { isTableId } from "../../../../../lib/domain/stammtisch/table.ts";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

/**
 * GET `?v=<version>&after=<line>`: what changed at the table since the phone
 * last asked.
 *
 *   204          nothing (the cheap answer: one row read)
 *   200 `{ view }` the table as this person sees it, with the lines after `after`
 *   404 `gone`   no such table, an idle one, or one this person is not sitting at
 *
 * Not rate-limited: it is the poll, and it needs an account.
 */
export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, null, "stammtisch");
  if (ctx instanceof Response) return ctx;
  const query = new URL(request.url).searchParams;
  const v = query.has("v") ? Number(query.get("v")) : null;
  const after = Number(query.get("after") ?? 0);
  try {
    const out = await poll(ctx.deps, ctx.rules, id, ctx.who.actorId, { v: v !== null && Number.isInteger(v) ? v : null, after: Number.isInteger(after) && after > 0 ? after : 0 }, Date.now());
    if (out.kind === "gone") return refuse("gone", 404);
    if (out.kind === "same") return new Response(null, { status: 204, headers: PRIVATE });
    return Response.json({ view: out.view }, { headers: PRIVATE });
  } catch (error) {
    return failed("poll", error);
  }
}

/**
 * POST: sit down at this table. Its link is the key: how a table made for
 * friends is joined, and how somebody comes back after closing the tab.
 *
 *   200 `{ id }` · 403 `adult` | `suspended` · 404 `gone` · 409 `full`
 */
export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, stammtischEnter, "stammtisch-enter");
  if (ctx instanceof Response) return ctx;
  try {
    // A table a tutor opened seats only the tutor and the learners they accepted: its link alone opens nothing
    // (`exchange/tutors.ts`). Asked only where the exchange runs: its tables do not exist anywhere else.
    const [{ exchangeEnabled }, { mayJoinTable }] = await Promise.all([import("../../../../../lib/domain/exchange/enabled.ts"), import("../../../../../lib/domain/exchange/tutors.ts")]);
    if (exchangeEnabled() && !(await mayJoinTable(ctx.deps.run, id, ctx.who.actorId))) return refuse("gone", 404);
    const result = await joinByLink(ctx.deps, ctx.rules, ctx.who, id, Date.now());
    if (result.ok) return Response.json({ id: result.id }, { headers: PRIVATE });
    return refuse(result.error, result.error === "gone" ? 404 : result.error === "full" ? 409 : 403);
  } catch (error) {
    return failed("join", error);
  }
}

/** DELETE: get up. The others see the chair empty; the table stays for whoever is left. */
export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  if (!isTableId(id)) return refuse("gone", 404);
  const ctx = await ready(request, stammtischWrite, "stammtisch-write");
  if (ctx instanceof Response) return ctx;
  try {
    await leaveTable(ctx.deps, id, ctx.who.actorId, Date.now());
    return new Response(null, { status: 204, headers: PRIVATE });
  } catch (error) {
    return failed("leave", error);
  }
}
