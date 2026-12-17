import { exchangeRead, stammtischSay } from "../../../../lib/domain/limits.ts";
import { body, exchangeGate, failed, PRIVATE, refuse, who } from "../../../../lib/domain/exchange/http.ts";

export const dynamic = "force-dynamic";

/**
 * POST `{ mode: "fix", draft }` or `{ mode: "reply", conversation | table }`:
 * the two writing buttons, and the ONLY way a model reads anything of a
 * private conversation: when its author taps. Free models only, one unit of
 * the person's daily `writing-assists` meter per tap (`exchange/assist.ts`).
 *   200 `{ text, left }` · 400 `empty` | `too-long` | `bad` · 404 `context` · 409 `spent` | `own-last` · 503 `unchecked`
 * `own-last`: the last line is the asker's own, so there is nothing to reply to yet. No model call, no unit.
 */
/**
 * GET: the writing-help meter, shown under the box without a tap:
 * `{ left, cap, resetsAt, upgrade }`. Reads the count; asks no model and
 * takes no unit (`exchange/assist.ts`, `writingMeter`).
 */
export async function GET(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, exchangeRead, "exchange-read");
  if (me instanceof Response) return me;
  try {
    const [{ writingCap, writingMeter }, { run }, { tierOf }, { servedTier }] = await Promise.all([
      import("../../../../lib/domain/exchange/assist.ts"),
      import("../../../../lib/db/run.ts"),
      import("../../../../lib/pay/tier.ts"),
      import("../../../../lib/domain/spend/gate.ts"),
    ]);
    // A plan's extra taps count against its franc meter, not on top of it: once that is spent, the count is Free's.
    const tier = await servedTier({ actorId: me.actorId, tier: await tierOf(me.actorId) });
    return Response.json(await writingMeter(run, me.actorId, writingCap(process.env, tier), tier, Date.now()), { headers: PRIVATE });
  } catch (error) {
    return failed("assist-meter", error);
  }
}

export async function POST(request: Request) {
  const off = await exchangeGate();
  if (off) return off;
  const me = await who(request, stammtischSay, "stammtisch-assist");
  if (me instanceof Response) return me;
  const given = await body(request);
  try {
    const { assist, isAssistMode, tableContext } = await import("../../../../lib/domain/exchange/assist.ts");
    if (!isAssistMode(given.mode)) return refuse("bad", 400);
    const [{ assistDeps }, { tierOf }, { meteredOn, servedTier }, { routeCourse }, { courseData }] = await Promise.all([
      import("../../../../lib/domain/exchange/wired.ts"),
      import("../../../../lib/pay/tier.ts"),
      import("../../../../lib/domain/spend/gate.ts"),
      import("../../../../lib/course/route.ts"),
      import("../../../../lib/course/data.ts"),
    ]);
    // In the request's course: «fix my …» rewrites in the language the learner is learning there (A06).
    const course = routeCourse(request);
    // More taps a day with a plan (`writingCap`), while its franc meter has room (`servedTier`); the models are the same free ones.
    const deps = assistDeps(courseData(course.id).pack, request.signal, process.env, await servedTier({ actorId: me.actorId, tier: await tierOf(me.actorId) }));
    const now = Date.now();
    let context: { mine: boolean; text: string }[] | undefined;
    if (given.mode === "reply") {
      if (typeof given.conversation === "string") {
        const { contextFor } = await import("../../../../lib/domain/exchange/service.ts");
        context = (await contextFor(deps.run, me.actorId, given.conversation, now)) ?? undefined;
      } else if (typeof given.table === "string") {
        const [{ isTableId, idleMs }, { currentRules }] = await Promise.all([import("../../../../lib/domain/stammtisch/table.ts"), import("../../../../lib/domain/stammtisch/wired.ts")]);
        if (isTableId(given.table)) context = (await tableContext(deps.run, given.table, me.actorId, now, idleMs(await currentRules(course.id)))) ?? undefined;
      }
      if (!context) return refuse("context", 404);
    }
    // The franc meter's kind `writing`: one ledger with the chat and the tone gate (`spend/gate.ts`).
    const ask = { mode: given.mode, draft: given.draft, context };
    const result = await meteredOn(me.actorId, "writing", deps.chain.chain, () => assist(deps, me.actorId, ask, now));
    if (result.ok) return Response.json({ text: result.text, left: result.left, cap: deps.cap }, { headers: PRIVATE });
    return refuse(result.error, result.error === "spent" || result.error === "own-last" ? 409 : result.error === "unchecked" ? 503 : result.error === "context" ? 404 : 400);
  } catch (error) {
    return failed("assist", error);
  }
}
