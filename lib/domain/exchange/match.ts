import type { Avatar, Lang, Learned, Spoken } from "./languages.ts";

/**
 * «You speak what I learn, and I speak what you learn»: the language-exchange
 * match, the way `stammtisch/match.ts` matches interests. Every rule about
 * who suits whom is here; the store only hands in rows that may be shown at
 * all (adult, opted in, visible, not blocked, not hidden, not suspended, not
 * held for review).
 *
 * A MUTUAL match first: each speaks something the other learns. Then the
 * people who speak what I learn (I get help, they may still enjoy it), then
 * the people who learn what I speak. Somebody with nothing either way is not
 * a partner and is not listed.
 *
 * WHAT IS SHOWN of a person: the handle, the emoji, a city if they gave one,
 * and their languages. Never an account id; `publicId` is random.
 *
 * Pure and deterministic: equal scores are ordered by `publicId`.
 */
export type ExchangeSide = { speaks: readonly Spoken[]; learns: readonly Learned[] };

export type ExchangeCandidate = ExchangeSide & { publicId: string; handle: string; avatar: Avatar; city: string | null };

export type Partner = {
  publicId: string;
  handle: string;
  avatar: Avatar;
  city: string | null;
  speaks: Spoken[];
  learns: Learned[];
  /** What they speak that I learn. */
  gives: Lang[];
  /** What I speak that they learn. */
  gets: Lang[];
  mutual: boolean;
};

export const PARTNERS_SHOWN = 30;

/** What two profiles have for each other. */
export function exchangeOf(me: ExchangeSide, them: ExchangeSide): { gives: Lang[]; gets: Lang[]; mutual: boolean } {
  const gives = them.speaks.map((s) => s.lang).filter((lang) => me.learns.some((l) => l.lang === lang));
  const gets = me.speaks.map((s) => s.lang).filter((lang) => them.learns.some((l) => l.lang === lang));
  return { gives, gets, mutual: gives.length > 0 && gets.length > 0 };
}

const rank = (p: Partner) => (p.mutual ? 0 : p.gives.length > 0 ? 1 : 2);

/** The partners to list for me, best first. */
export function partnersFor(me: ExchangeSide, candidates: readonly ExchangeCandidate[], limit = PARTNERS_SHOWN): Partner[] {
  return candidates
    .map((c): Partner => ({
      publicId: c.publicId,
      handle: c.handle,
      avatar: c.avatar,
      city: c.city,
      speaks: [...c.speaks],
      learns: [...c.learns],
      ...exchangeOf(me, c),
    }))
    .filter((p) => p.gives.length > 0 || p.gets.length > 0)
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        b.gives.length + b.gets.length - (a.gives.length + a.gets.length) ||
        (a.publicId < b.publicId ? -1 : a.publicId > b.publicId ? 1 : 0),
    )
    .slice(0, limit);
}
