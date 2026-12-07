import { capsFor, passBlock } from "../config/caps.ts";
import { run as appRun, type Run } from "../db/run.ts";
import { callerPassHolder } from "../pay/service.ts";
import { allow, dictationDaily } from "./limits.ts";
import { add, take } from "./usage-meter.ts";
import { holdUnits, settleUnits } from "./spend/units.ts";
import type { SpendMeter } from "./spend/meter.ts";

/**
 * The ceiling on dictation clips that go to Groq's Whisper, for both routes
 * that send audio there (`/api/transcribe`, `/api/speaking/transcribe`).
 * Every clip is a billed call once the free tier is spent.
 *
 *   without a pass   `HEIDI_CAP_FREE_DICTATION_DAILY` a day (by account, by
 *                    address for somebody not signed in)
 *   with a pass      `HEIDI_CAP_PASS_DICTATION` (Max: `HEIDI_CAP_MAX_DICTATION`) per 30-day block of the pass,
 *                    counted in Postgres
 *
 * Returns null when the clip may go on, or the 429 to answer. The body names
 * the limit, so the page can tell "used up" from "give it a moment".
 */

export const DICTATION_LIMIT_HEADER = "x-heidi-limit";

function refused(pass: boolean): Response {
  return Response.json(
    {
      error: pass ? "This pass period's dictation is used up." : "Today's dictation is used up.",
      limit: "dictation",
      pass,
      operator: false,
    },
    { status: 429, headers: { [DICTATION_LIMIT_HEADER]: "dictation" } },
  );
}

export async function dictationGate(
  request: Request,
  deps: { run?: Run; env?: Record<string, string | undefined>; now?: Date; meter?: SpendMeter } = {},
): Promise<Response | null> {
  const holder = await callerPassHolder(request).catch(() => null);
  const block = holder ? passBlock(holder.expiresAt, deps.now) : null;
  if (holder && block) {
    try {
      const cap = capsFor(holder.tier, deps.env).dictationBlock ?? 0;
      const taken = await take(deps.run ?? appRun, holder.actorId, "dictation-clips", block, 1, cap);
      if (!taken.ok) return refused(true);
      // The clip in francs, on the plan's franc meter, where the owner has set what one costs (`spend/units.ts`).
      const held = await holdUnits(holder, "dictation", 1, deps);
      if (!held.ok) {
        await add(deps.run ?? appRun, holder.actorId, "dictation-clips", block, -1).catch(() => undefined);
        return refused(true);
      }
      await settleUnits(held.id, "dictation", 1, deps);
      return null;
    } catch (error) {
      // The meter is unreadable: count the clip against the daily allowance instead, never against nothing.
      console.error("[dictation-cap] the meter could not be read; using the daily allowance", { error: (error as Error).name });
    }
  }
  if (!dictationDaily) return refused(false);
  const day = await allow(dictationDaily, request, "dictation-day", holder?.actorId);
  return day.allowed ? null : refused(false);
}
