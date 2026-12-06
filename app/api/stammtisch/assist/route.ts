import { stammtischSay } from "../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ mode: "fix", draft }` or `{ mode: "reply", conversation | table }`:
 * the two writing buttons, and the ONLY way a model reads anything of a
 * private conversation: when its author taps. Free models only, one unit of
 * the person's daily `writing-assists` meter per tap (`exchange/assist.ts`).
 *   200 `{ text, left }` · 400 `empty` | `too-long` | `bad` · 404 `context` · 409 `spent` · 503 `unchecked`
 */
export async function POST(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischSay, "stammtisch-assist");
  if (me instanceof Response) return me;
  const given = await body(request);
  try {
    const { assist, isAssistMode, tableContext } = await import("../../../../lib/domain/exchange/assist.ts");
    if (!isAssistMode(given.mode)) return refuse("bad", 400);
    const { assistDeps } = await import("../../../../lib/domain/exchange/wired.ts");
    const deps = assistDeps(request.signal);
    const now = Date.now();
    let context: { mine: boolean; text: string }[] | undefined;
    if (given.mode === "reply") {
      if (typeof given.conversation === "string") {
        const { contextFor } = await import("../../../../lib/domain/exchange/service.ts");
        context = (await contextFor(deps.run, me.actorId, given.conversation, now)) ?? undefined;
      } else if (typeof given.table === "string") {
        const [{ isTableId, idleMs }, { currentRules }] = await Promise.all([import("../../../../lib/domain/stammtisch/table.ts"), import("../../../../lib/domain/stammtisch/wired.ts")]);
        if (isTableId(given.table)) context = (await tableContext(deps.run, given.table, me.actorId, now, idleMs(await currentRules()))) ?? undefined;
      }
      if (!context) return refuse("context", 404);
    }
    const result = await assist(deps, me.actorId, { mode: given.mode, draft: given.draft, context }, now);
    if (result.ok) return Response.json({ text: result.text, left: result.left }, { headers: PRIVATE });
    return refuse(result.error, result.error === "spent" ? 409 : result.error === "unchecked" ? 503 : result.error === "context" ? 404 : 400);
  } catch (error) {
    return failed("assist", error);
  }
}
