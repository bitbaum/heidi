import { guestTurns } from "../domain/chat/guest.ts";
import { capsFor } from "./caps.ts";
import { MICRO_PER_FRANC, spendCapMicro } from "./spend.ts";

/**
 * EVERY AI ALLOWANCE IN ONE TABLE: what each kind of visitor may spend on
 * the features that call a model or a speech vendor, and the owner's daily
 * ceiling on what the free teasers may cost in total.
 *
 * WHY ONE TABLE. The numbers were in four places (`caps.ts` for free, Plus
 * and Max, `chat/guest.ts` for a guest's chat answers, `config/spend.ts` for
 * the franc caps, `limits.ts` for the per-address backstops), and a guest
 * had two chat answers but a hundred speaking checks a day. This file reads
 * all of them and adds what was missing, so the owner, the admin portal and
 * the gates read the same answer. Every number is an environment setting:
 * a price or a limit changes without a code change.
 *
 * THE AUDIENCES
 *
 *   guest     no account. A TEASER: a few uses of each feature, for the life
 *             of the `heidi_guest` cookie, then "make a free account".
 *   free      a free account. The daily counts in `caps.ts`, on the free
 *             model route (`chainFor("free")`), which bills Heidi nothing.
 *   plus/max  a paying person: the same counts, larger, and a franc cap
 *             (`config/spend.ts`) on whatever their calls cost Heidi.
 *   org       a member of an organisation: their own tier's numbers, and
 *             their calls also fit in the organisation's franc cap (`pools.ts`).
 *   own-key   somebody who brought their own key: their vendor bills them,
 *             so Heidi sets no count (their own dollar limit, `own-key.ts`).
 *
 * A teaser is what guest and free get. Both cost Heidi nothing in francs
 * while they run on free links, but the free links are a shared pool and a
 * vendor may start billing; the ceiling below is the owner's lever for the
 * day that happens, without funding to absorb it.
 */
type Env = Record<string, string | undefined>;

/** The features that spend: the franc meter's kinds (`spend/meter.ts`) and the ones outside it. */
export const AI_FEATURES = ["chat", "speaking", "reading", "dictation", "coach", "voice", "writing", "tone", "table", "video", "retell", "path", "scene"] as const;
export type AiFeature = (typeof AI_FEATURES)[number];

export type Audience = "guest" | "free" | "plus" | "max";

/**
 * GUEST TEASERS: how many uses a browser without an account gets, ever.
 * `HEIDI_GUEST_<FEATURE>` overrides each; 0 switches the feature off for
 * guests (they are asked to make a free account at once). Chat reads its
 * own older name, `HEIDI_GUEST_TURNS` (`chat/guest.ts`).
 *
 *   chat       2  two real answers show what Heidi is for
 *   speaking   2  two «Check it» judgements of a spoken line
 *   reading    1  one text written for them
 *   dictation  3  three clips through the server transcriber; measuring
 *                 speech on the device costs nothing and is never counted
 *   coach      1  one weekly review
 *   path       2  two learning paths drafted from what they need
 *   scene      1  one conversation written for their own work: the glimpse
 *                 of what the rest of such a path is
 *
 * Everything else asks for an account already (voice is a paid feature,
 * writing, tone and the Stammtisch table live behind an account, video questions need a
 * followed channel), so a guest's number for them is 0.
 */
export const GUEST_DEFAULTS: Record<AiFeature, number> = { chat: 2, speaking: 2, reading: 1, dictation: 3, coach: 1, voice: 0, writing: 0, tone: 0, table: 0, video: 0, retell: 0, path: 2, scene: 1 };

/**
 * Conversations written for one learner (`lib/domain/made/`) that a FREE
 * account gets in any thirty days. Enough to have a path made from their own
 * job and go through the start of it; the rest is what a plan is for. A plan
 * has no number of its own here: its franc meter and `limits.ts` hold it.
 */
export const FREE_SCENES = { uses: 3, days: 30 } as const;

function whole(raw: string | undefined): number | null {
  const value = raw?.trim();
  return value && /^\d{1,4}$/.test(value) ? Number(value) : null;
}

/** A guest's uses of one feature. A typo keeps the default: it must not remove a teaser's limit. */
export function guestAllowance(feature: AiFeature, env: Env = process.env): number {
  if (feature === "chat") return guestTurns(env);
  return whole(env[`HEIDI_GUEST_${feature.toUpperCase()}`]) ?? GUEST_DEFAULTS[feature];
}

/**
 * THE TEASER CEILING: the most the teasers (guest and free together) may
 * cost Heidi in one day, all features together, before they pause. Paying
 * people and own keys are never paused by it.
 *
 *   HEIDI_TEASER_DAILY_CEILING_CHF   francs a day. Default 1. Empty or "off":
 *                                    no ceiling. 0 pauses every teaser that
 *                                    could cost anything.
 *   HEIDI_TEASER_CEILING_BASIS       what is counted against it:
 *                                    `billed` (default) what Heidi is really
 *                                    billed: free links count 0, a dictation
 *                                    clip counts HEIDI_DICTATION_CHF_PER_CLIP.
 *                                    `list` what the same calls would cost at
 *                                    the vendors' list prices, as if the free
 *                                    tiers billed: the cautious setting for a
 *                                    deployment whose free keys have billing on.
 *
 * The day is the UTC day: one boundary for every server, whatever its zone.
 */
export const TEASER_CEILING_DEFAULT_CHF = 1;
export type CeilingBasis = "billed" | "list";
export type TeaserCeiling = { micro: number | null; basis: CeilingBasis };

export function teaserCeiling(env: Env = process.env): TeaserCeiling {
  const basis: CeilingBasis = env.HEIDI_TEASER_CEILING_BASIS?.trim() === "list" ? "list" : "billed";
  const raw = env.HEIDI_TEASER_DAILY_CEILING_CHF;
  if (raw !== undefined && /^\s*(?:off)?\s*$/i.test(raw)) return { micro: null, basis };
  const francs = Number(raw?.trim());
  // Not a number keeps the default: a typo must not lift the ceiling.
  const chf = raw !== undefined && Number.isFinite(francs) && francs >= 0 ? francs : TEASER_CEILING_DEFAULT_CHF;
  return { micro: Math.round(chf * MICRO_PER_FRANC), basis };
}

/** One audience's allowance of one feature, as the admin portal shows it. `null` count: not counted here. */
export type Allowance = { count: number | null; per: "ever" | "day" | "block" | null; francCapMicro: number | null };

/**
 * THE TABLE, read live from the environment: feature × audience. The counts
 * for free, Plus and Max are `caps.ts`'s (chat and speaking share one daily
 * count there; dictation is a day on free and a 30-day block on a plan; voice
 * is a plan's seconds per block). A plan's franc cap is the CEILING
 * (`spendCapMicro`); the real cap is the smaller of it and a share of what
 * that person paid (`spend/cap.ts`).
 */
export function allowanceTable(env: Env = process.env): Record<AiFeature, Record<Audience, Allowance>> {
  const tiers = { free: capsFor("free", env), plus: capsFor("plus", env), max: capsFor("max", env) };
  const freeDictation = whole(env.HEIDI_CAP_FREE_DICTATION_DAILY) ?? 10;
  const row = (feature: AiFeature): Record<Audience, Allowance> => {
    const guest: Allowance = { count: guestAllowance(feature, env), per: "ever", francCapMicro: 0 };
    const of = (tier: "free" | "plus" | "max"): Allowance => {
      const francCapMicro = tier === "free" ? 0 : spendCapMicro(tier);
      const t = tiers[tier];
      if (feature === "chat" || feature === "speaking" || feature === "reading") return { count: t.daily || null, per: t.daily ? "day" : null, francCapMicro };
      if (feature === "dictation") return tier === "free" ? { count: freeDictation, per: "day", francCapMicro } : { count: t.dictationBlock, per: "block", francCapMicro };
      if (feature === "voice") return { count: t.voiceSeconds, per: tier === "free" ? null : "block", francCapMicro };
      return { count: null, per: null, francCapMicro };
    };
    return { guest, free: of("free"), plus: of("plus"), max: of("max") };
  };
  return Object.fromEntries(AI_FEATURES.map((f) => [f, row(f)])) as Record<AiFeature, Record<Audience, Allowance>>;
}
