import { PASS_CHAT_MULTIPLIER } from "./payments.ts";

/**
 * HOW MUCH ONE PERSON MAY USE, read from the environment and nowhere else.
 *
 * These ceilings stand between a person and Heidi's real costs (the free
 * pool every learner shares, Gemini's voice, Groq's Whisper), and they must
 * exist BEFORE anything is sold: a pass that buys unlimited usage of a thing
 * that bills per call is a loss on every sale. They are counted per signed-in
 * person on the server, in Postgres, so a restart or a deploy does not hand
 * anybody a fresh allowance. Free and pass alike are capped; the difference
 * is only the number.
 *
 *   HEIDI_CAP_FREE_DAILY            questions a day without a pass, chat and
 *                                   speaking judgements counted together.
 *                                   Default 100. `0` switches the daily
 *                                   count off for free users.
 *                                   (Old name, still read: HEIDI_FREE_TURNS_PER_DAY.)
 *   HEIDI_CAP_PASS_DAILY            the same for somebody holding a pass.
 *                                   Default 60: a pass holder is answered on
 *                                   their own route (`HEIDI_PASS_CHAIN`),
 *                                   which is meant to become paid, so the
 *                                   default is what that route can carry, not
 *                                   what the free pool allows. While the pass
 *                                   route is still the free chain, set 300
 *                                   (three times the free 100, what a pass
 *                                   used to mean). `0` switches it off.
 *                                   Not set but HEIDI_FREE_TURNS_PER_DAY is:
 *                                   that value times `PASS_CHAT_MULTIPLIER`.
 *   HEIDI_CAP_PASS_VOICE_SECONDS    seconds of server voice (Gemini TTS) per
 *                                   30-day block of a pass. Default 1200.
 *                                   Only NEW audio counts: a line served from
 *                                   the cache is free. A 365-day pass gets
 *                                   the same number in each 30-day block, which
 *                                   is the same allowance pro rata. Free
 *                                   users have no server voice at all; they
 *                                   read aloud with the browser's own.
 *   HEIDI_CAP_PASS_DICTATION        dictation clips (Groq Whisper) per 30-day
 *                                   block of a pass. Default 200.
 *   HEIDI_CAP_FREE_DICTATION_DAILY  dictation clips a day without a pass.
 *                                   Default 10.
 *
 * A value that is not a whole number is ignored and the default stands:
 * a typo must not remove a ceiling.
 */
type Env = Record<string, string | undefined>;

export const CAP_DEFAULTS = {
  freeDaily: 100,
  passDaily: 60,
  passVoiceSeconds: 1200,
  passDictation: 200,
  freeDictationDaily: 10,
} as const;

function whole(raw: string | undefined): number | null {
  const value = raw?.trim();
  return value && /^\d{1,7}$/.test(value) ? Number(value) : null;
}

export type Caps = {
  /** 0: no daily count. */
  freeDaily: number;
  /** 0: no daily count. */
  passDaily: number;
  /** 0: no server voice for pass holders. */
  passVoiceSeconds: number;
  /** 0: no dictation for pass holders. */
  passDictation: number;
  /** 0: no server dictation for free users. */
  freeDictationDaily: number;
};

export function caps(env: Env = process.env): Caps {
  const legacy = whole(env.HEIDI_FREE_TURNS_PER_DAY);
  const freeDaily = whole(env.HEIDI_CAP_FREE_DAILY) ?? legacy ?? CAP_DEFAULTS.freeDaily;
  const passDaily =
    whole(env.HEIDI_CAP_PASS_DAILY) ?? (legacy !== null ? legacy * PASS_CHAT_MULTIPLIER : CAP_DEFAULTS.passDaily);
  return {
    freeDaily,
    passDaily,
    passVoiceSeconds: whole(env.HEIDI_CAP_PASS_VOICE_SECONDS) ?? CAP_DEFAULTS.passVoiceSeconds,
    passDictation: whole(env.HEIDI_CAP_PASS_DICTATION) ?? CAP_DEFAULTS.passDictation,
    freeDictationDaily: whole(env.HEIDI_CAP_FREE_DICTATION_DAILY) ?? CAP_DEFAULTS.freeDictationDaily,
  };
}

/** The length of one pass block: what the voice and dictation allowances are per. */
export const PASS_BLOCK_MS = 30 * 24 * 60 * 60_000;

/**
 * The block of the pass that `now` falls in, named by the moment it ends, or
 * null when the pass has run out.
 *
 * Blocks are counted back from the pass's end, so a pass paid again before it
 * runs out (the days are added at the end) keeps the block it is in, and a
 * pass that lapsed and was bought afresh starts new ones. A person cannot
 * reset a block by anything but a new payment.
 */
export function passBlock(expiresAt: Date, now: Date = new Date()): string | null {
  const remaining = expiresAt.getTime() - now.getTime();
  if (remaining <= 0) return null;
  const blocks = Math.ceil(remaining / PASS_BLOCK_MS);
  return new Date(expiresAt.getTime() - (blocks - 1) * PASS_BLOCK_MS).toISOString();
}
