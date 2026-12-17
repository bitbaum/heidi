import { capsFor, passBlock } from "../config/caps.ts";
import { run as appRun, type Run } from "../db/run.ts";
import { add, used } from "../domain/usage-meter.ts";
import { callerPassHolder, type PassHolder } from "../pay/service.ts";
import { holdUnits, settleUnits, unitRateMicro } from "../domain/spend/units.ts";
import { recordUsage } from "../domain/spend/usage.ts";
import type { SpendMeter } from "../domain/spend/meter.ts";

/**
 * Who may be read to by the server voice, and how much.
 *
 * EVERY SECOND OF IT IS A BILLED GEMINI CALL, so it is not for everybody:
 * somebody without a pass reads aloud with their browser's own voice, which
 * is free and never leaves the device. A pass holder has
 * `HEIDI_CAP_PASS_VOICE_SECONDS` (Max: `HEIDI_CAP_MAX_VOICE_SECONDS`) of NEW audio per 30-day block of the pass
 * (`lib/config/caps.ts`); a line served from the cache costs them nothing.
 *
 * The check comes before the synthesis and the charge after it, because the
 * length of the audio is only known once it exists. A clip that crosses the
 * line is delivered and the next request is refused: a person is never cut
 * off in the middle of an answer they were already waiting for.
 */

export type VoiceAccess =
  | { ok: true; holder: PassHolder; block: string; leftSeconds: number; /** The franc meter's hold for this clip, when one was taken (`spend/units.ts`). */ hold?: string | null }
  | { ok: false; reason: "no-pass" | "spent" | "unavailable" };

/** The longest clip one request can make, in minutes: what the franc meter holds before the voice is asked. */
const HOLD_MINUTES = 3;

type Deps = {
  run?: Run;
  env?: Record<string, string | undefined>;
  now?: Date;
  /** NEW audio is about to be made: hold its cost on the franc meter too (`HEIDI_VOICE_CHF_PER_MINUTE`). */
  reserve?: boolean;
  meter?: SpendMeter;
};

/** The pass-holder side of one request: may it have server voice at all, ignoring the cache. */
export async function voiceAccess(request: Request, deps: Deps = {}): Promise<VoiceAccess> {
  const holder = await callerPassHolder(request).catch(() => null);
  if (!holder) return { ok: false, reason: "no-pass" };
  const block = passBlock(holder.expiresAt, deps.now);
  if (!block) return { ok: false, reason: "no-pass" };
  try {
    const cap = capsFor(holder.tier, deps.env).voiceSeconds;
    const spent = await used(deps.run ?? appRun, holder.actorId, "voice-seconds", block);
    const leftSeconds = Math.max(0, cap - spent);
    if (leftSeconds <= 0) return { ok: false, reason: "spent" };
    if (!deps.reserve) return { ok: true, holder, block, leftSeconds };
    const held = await holdUnits(holder, "voice", Math.min(HOLD_MINUTES, leftSeconds / 60), deps);
    return held.ok ? { ok: true, holder, block, leftSeconds, hold: held.id } : { ok: false, reason: "spent" };
  } catch (error) {
    // A paid call is never made on a count nobody could read.
    console.error("[voice-cap] the meter could not be read", { error: (error as Error).name });
    return { ok: false, reason: "unavailable" };
  }
}

/** Seconds of audio in a WAV file, rounded up: the unit the allowance is in. */
export function wavSeconds(wav: Uint8Array): number {
  if (wav.length <= 44) return 0;
  const view = new DataView(wav.buffer, wav.byteOffset, wav.byteLength);
  const byteRate = view.getUint32(28, true) || 48_000;
  return Math.max(1, Math.ceil((wav.length - 44) / byteRate));
}

/** Charge a clip that was just synthesised for this holder. Never throws: the audio is already made. */
export async function chargeVoice(access: Extract<VoiceAccess, { ok: true }>, wav: Uint8Array, run: Run = appRun, deps: Pick<Deps, "meter" | "env" | "now"> = {}): Promise<void> {
  // The franc hold becomes what the clip's length costs; without a clip (`releaseVoice`) it is given back.
  await settleUnits(access.hold ?? null, "voice", wavSeconds(wav) / 60, deps);
  // Per person and feature for the admin side (`spend/usage.ts`): the seconds, and their price where one is set.
  const price = Math.ceil((unitRateMicro("voice", deps.env) * wavSeconds(wav)) / 60);
  await recordUsage({ kind: "account", id: access.holder.actorId, tier: access.holder.tier }, "voice", { uses: 1, units: wavSeconds(wav), billed: price, list: price }, deps);
  try {
    await add(run, access.holder.actorId, "voice-seconds", access.block, wavSeconds(wav));
  } catch (error) {
    console.error("[voice-cap] a clip could not be charged", { error: (error as Error).name });
  }
}

/** No voice answered: the franc hold taken for the clip is given back. */
export async function releaseVoice(access: VoiceAccess, deps: Pick<Deps, "meter" | "env" | "now"> = {}): Promise<void> {
  if (access.ok) await settleUnits(access.hold ?? null, "voice", 0, deps);
}
