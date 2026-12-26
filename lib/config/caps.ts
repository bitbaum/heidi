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
 *                                   Default: the free number times
 *                                   `PASS_CHAT_MULTIPLIER` (300 with the
 *                                   default 100), because the pass route
 *                                   is still the free chain until
 *                                   `HEIDI_PASS_MODELS` is set; lower it to
 *                                   what a paid route can carry then. Never
 *                                   below the free number (`caps`). `0`
 *                                   switches the count off.
 *   HEIDI_CAP_PASS_VOICE_SECONDS    seconds of server voice (Gemini TTS) per
 *                                   30-day block of a pass. Default 1200.
 *                                   Only NEW audio counts: a line served from
 *                                   the cache is free. A 365-day pass gets
 *                                   the same number in each 30-day block, which
 *                                   is the same allowance pro rata. Free
 *                                   users have no server voice at all; they
 *                                   read aloud with the browser's own.
 *   HEIDI_CAP_PASS_DICTATION        dictation clips (Groq Whisper) per 30-day
 *                                   block of a pass. Default 900: three times
 *                                   what free gets in the same 30 days.
 *                                   Three free allowances cost about CHF 0.35
 *                                   at Groq's list price for clips of 15
 *                                   seconds, of the CHF 9 a month costs.
 *   HEIDI_CAP_FREE_DICTATION_DAILY  dictation clips a day without a pass.
 *                                   Default 10.
 *
 * HEIDI MAX has "more of everything" (the owner, 2026-12-03): about three
 * times what Plus has. Each number is its own setting, and an unset one is
 * `MAX_MULTIPLIER` times Plus's number as it is set now, so raising Plus
 * raises Max, and `0` (no count, or none at all) stays `0`:
 *
 *   HEIDI_CAP_MAX_DAILY             questions a day with Max
 *   HEIDI_CAP_MAX_VOICE_SECONDS     server voice seconds per 30-day block
 *   HEIDI_CAP_MAX_DICTATION         dictation clips per 30-day block
 *
 * "Pass" in the names above is Plus: a subscription to Plus, a one-time pass
 * and a pass from a code all give the same (`lib/pay/tier.ts`).
 *
 * A value that is not a whole number is ignored and the default stands:
 * a typo must not remove a ceiling.
 */
type Env = Record<string, string | undefined>;

export const CAP_DEFAULTS = {
  freeDaily: 100,
  passVoiceSeconds: 1200,
  passDictation: 900,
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
  /** 0: no daily count. */
  maxDaily: number;
  /** 0: no server voice for Max. */
  maxVoiceSeconds: number;
  /** 0: no dictation for Max. */
  maxDictation: number;
};

/** Max against Plus, for every number Max has not been given one of its own. */
export const MAX_MULTIPLIER = 3;

/** The days in one pass block (`passBlock`): what the voice and dictation allowances are per. */
const BLOCK_DAYS = 30;

/**
 * A daily count where 0 means "no count": never fewer than the tier below.
 * Below has no count, so this has none; this has none, so it keeps none.
 */
function dailyAtLeast(own: number, below: number): number {
  if (below === 0 || own === 0) return 0;
  return Math.max(own, below);
}

/**
 * THE NUMBERS EACH TIER GETS, AND ONLY EVER MORE AS SOMEBODY PAYS MORE:
 * every paid allowance is at least the one of the tier below it, whatever
 * the environment says (a Plus buyer was once given 60 questions a day
 * against free's 100). Every reader of a cap reads it from here.
 */
export function caps(env: Env = process.env): Caps {
  const legacy = whole(env.HEIDI_FREE_TURNS_PER_DAY);
  const freeDaily = whole(env.HEIDI_CAP_FREE_DAILY) ?? legacy ?? CAP_DEFAULTS.freeDaily;
  // Unset: three times free (what a pass has always meant), while the pass route is still the free chain.
  const passDaily = dailyAtLeast(whole(env.HEIDI_CAP_PASS_DAILY) ?? freeDaily * PASS_CHAT_MULTIPLIER, freeDaily);
  const passVoiceSeconds = whole(env.HEIDI_CAP_PASS_VOICE_SECONDS) ?? CAP_DEFAULTS.passVoiceSeconds;
  const freeDictationDaily = whole(env.HEIDI_CAP_FREE_DICTATION_DAILY) ?? CAP_DEFAULTS.freeDictationDaily;
  const ownDictation = whole(env.HEIDI_CAP_PASS_DICTATION) ?? CAP_DEFAULTS.passDictation;
  // Free counts dictation a day, Plus per 30-day block: never fewer than free gets in the same 30 days.
  const passDictation = Math.max(ownDictation, freeDictationDaily * BLOCK_DAYS);
  return {
    freeDaily,
    passDaily,
    passVoiceSeconds,
    passDictation,
    freeDictationDaily,
    maxDaily: dailyAtLeast(whole(env.HEIDI_CAP_MAX_DAILY) ?? passDaily * MAX_MULTIPLIER, passDaily),
    maxVoiceSeconds: Math.max(whole(env.HEIDI_CAP_MAX_VOICE_SECONDS) ?? passVoiceSeconds * MAX_MULTIPLIER, passVoiceSeconds),
    maxDictation: Math.max(whole(env.HEIDI_CAP_MAX_DICTATION) ?? ownDictation * MAX_MULTIPLIER, passDictation),
  };
}

/** One tier's allowances. `voiceSeconds` and `dictationBlock` are per 30-day block; free has no block. */
export type TierCaps = {
  /** Questions a day; 0: no daily count. */
  daily: number;
  /** Server voice seconds per block; 0: none. */
  voiceSeconds: number;
  /** Dictation clips per block (Plus, Max), or null where they are counted a day (free). */
  dictationBlock: number | null;
};

/**
 * THE TABLE: what each tier may use, read from `caps` above. Every cap that
 * differs by tier reads this, with the tier from `lib/pay/tier.ts`.
 */
export function capsFor(tier: "free" | "plus" | "max", env: Env = process.env): TierCaps {
  const c = caps(env);
  switch (tier) {
    case "free":
      return { daily: c.freeDaily, voiceSeconds: 0, dictationBlock: null };
    case "plus":
      return { daily: c.passDaily, voiceSeconds: c.passVoiceSeconds, dictationBlock: c.passDictation };
    case "max":
      return { daily: c.maxDaily, voiceSeconds: c.maxVoiceSeconds, dictationBlock: c.maxDictation };
  }
}

/** The length of one pass block: what the voice and dictation allowances are per. */
export const PASS_BLOCK_MS = BLOCK_DAYS * 24 * 60 * 60_000;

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
