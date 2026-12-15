import { MICRO_PER_FRANC } from "../../config/spend.ts";
import type { Tier } from "../../pay/tier.ts";
import { capFor, type CapOf } from "./cap.ts";
import { spendMeter, type SpendMeter } from "./meter.ts";
import { poolsForHold, type PoolsOf } from "./pools.ts";

/**
 * VOICE AND DICTATION IN THE FRANC METER.
 *
 * Both are billed by their vendor by the unit (a minute of synthesised
 * speech, a clip transcribed), not by the token, so no price list here knows
 * them. Each already has a unit cap per 30-day block (`config/caps.ts`:
 * voice seconds, dictation clips), which stops a runaway. What a unit costs
 * in francs is the owner's number:
 *
 *   HEIDI_VOICE_CHF_PER_MINUTE     francs for one minute of NEW server voice
 *   HEIDI_DICTATION_CHF_PER_CLIP   francs for one dictation clip
 *
 * SET, a paying person's voice and dictation are held against the same
 * ledger as their chat (`spend_ledger`, kinds `voice` and `dictation`)
 * before the vendor is called, and refused when the thirty days have no room.
 * UNSET (or 0), they are counted by their unit caps only and not in francs:
 * the meter does not invent a price for them.
 */
type Env = Record<string, string | undefined>;

export type UnitKind = "voice" | "dictation";

const RATE_ENV: Record<UnitKind, string> = { voice: "HEIDI_VOICE_CHF_PER_MINUTE", dictation: "HEIDI_DICTATION_CHF_PER_CLIP" };

/** Millionths of a franc for one unit (a minute, a clip); 0 when the owner has set no rate. */
export function unitRateMicro(kind: UnitKind, env: Env = process.env): number {
  const value = Number(env[RATE_ENV[kind]]?.trim());
  return Number.isFinite(value) && value > 0 ? Math.ceil(value * MICRO_PER_FRANC) : 0;
}

export type UnitHold = { ok: true; id: string | null } | { ok: false };

/** Hold `units` of this kind for a paying person. `id` null: nothing to count (no rate set). */
export async function holdUnits(
  who: { actorId: string; tier: Tier },
  kind: UnitKind,
  units: number,
  deps: { meter?: SpendMeter; env?: Env; now?: Date; capOf?: CapOf; poolsOf?: PoolsOf } = {},
): Promise<UnitHold> {
  const rate = unitRateMicro(kind, deps.env);
  if (rate === 0 || who.tier === "free") return { ok: true, id: null };
  // A meter or a cap that cannot be read refuses: a billed call is never made on a count nobody could read.
  const cap = await (deps.capOf ?? capFor)(who.actorId, who.tier, deps.now).catch(() => null);
  const pools = await poolsForHold(who.actorId, deps);
  if (cap === null || pools === null) return { ok: false };
  const held = await (deps.meter ?? spendMeter).reserve(who.actorId, kind, Math.ceil(rate * units), cap, deps.now, { tier: who.tier, pools }).catch(() => null);
  return held?.ok ? { ok: true, id: held.id } : { ok: false };
}

/** Settle a hold to the units that were used; 0 releases it. */
export async function settleUnits(id: string | null, kind: UnitKind, units: number, deps: { meter?: SpendMeter; env?: Env; now?: Date } = {}): Promise<void> {
  if (!id) return;
  await (deps.meter ?? spendMeter).settle(id, Math.ceil(unitRateMicro(kind, deps.env) * Math.max(0, units)), deps.now).catch(() => undefined);
}
