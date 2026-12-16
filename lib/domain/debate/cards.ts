import type { Interest } from "../../listening/interests.ts";

/**
 * DEBATE CARDS (I03): one statement, two sides, a short answer, Heidi from
 * the other side, one phrase to keep.
 *
 * WHAT A CARD IS. An opinion, so it needs no source; but its own wording
 * never takes a side: «Hünd söttet i jedem Tram erlaubt si» is a claim to
 * argue about, «Hünd störed im Tram natürli» is not. Every line is written in
 * the COURSE'S language and lives in the course pack (`PackContent.debates`,
 * `variety/content.ts`), never here: this module only says what a card holds
 * and picks one. A course with no deck has no cards, and the page says so.
 *
 * WHY HEIDI'S ANSWER IS WRITTEN, NOT GENERATED. The reply from the other side
 * is the card's own reason for that side, in the course's language with its
 * meaning: no model call, no token spent, and the line can be reviewed like
 * every other line of the pack. A generated reply was asked for only where a
 * model is needed; here it is not, so none is made.
 *
 * Pure, and safe in the browser: the page hands the client the cards it shows.
 */

/** A line in the course's language and what it means (in the course's explanation language, as the pack's glosses are). */
export type DebateLine = { said: string; meaning: string };

export type DebateSide = "for" | "against";

export type DebateCard = {
  /** Stable, for links and tests: `tram-dogs`. */
  id: string;
  /** Which interest it belongs to (`listening/interests.ts`). */
  topic: Interest;
  /** The claim, neutral in its own wording. */
  statement: DebateLine;
  /** One reason for each side: what a learner can tap to say, and what Heidi answers with from the other side. */
  sides: Record<DebateSide, DebateLine>;
  /** The phrase to keep at the end of the round: a piece of the card's own lines. */
  keep: DebateLine;
};

export type DebateDeck = {
  /** How an answer opens, for each side, as whole sentences: tapped instead of typed («Ich bi defür.»). */
  openers: Record<DebateSide, readonly DebateLine[]>;
  cards: readonly DebateCard[];
};

export const EMPTY_DECK: DebateDeck = { openers: { for: [], against: [] }, cards: [] };

export const otherSide = (side: DebateSide): DebateSide => (side === "for" ? "against" : "for");

/** The topics a deck has cards on, in the order the profile offers interests. */
export function deckTopics(deck: DebateDeck, order: readonly Interest[]): Interest[] {
  return order.filter((topic) => deck.cards.some((card) => card.topic === topic));
}

/** The cards on one topic, or all of them. */
export function cardsOn(deck: DebateDeck, topic: Interest | null): DebateCard[] {
  return deck.cards.filter((card) => topic === null || card.topic === topic);
}

/**
 * The next card after `current` among `cards`, going round: the same order
 * for everybody, so «another card» never repeats the one just played while
 * others are left.
 */
export function nextCard(cards: readonly DebateCard[], current: string | null): DebateCard | undefined {
  if (cards.length === 0) return undefined;
  const at = cards.findIndex((card) => card.id === current);
  return cards[(at + 1) % cards.length];
}

/**
 * The answer a tap builds: an opener, then the reason, as the one or two
 * sentences the round asks for. Openers are whole sentences («Ich bi
 * defür.»), so nothing is glued into another sentence's word order.
 */
export function composeAnswer(opener: string | null, reason: string | null): string {
  return [opener, reason].filter((part): part is string => Boolean(part && part.trim())).join(" ");
}

/**
 * One statement per topic for today: what a Stammtisch table by topic (I02)
 * shows as its prompt card. The same for everybody on a day, a different card
 * the next, going round the topic's cards.
 */
export type DebatePrompt = DebateLine & { /** The card it is the statement of, so «with Heidi» opens that card. */ card: string };

export function promptsOfDay(deck: DebateDeck, order: readonly Interest[], day: number): Partial<Record<Interest, DebatePrompt>> {
  const out: Partial<Record<Interest, DebatePrompt>> = {};
  for (const topic of order) {
    const cards = cardsOn(deck, topic);
    const card = cards[((day % cards.length) + cards.length) % cards.length];
    if (card) out[topic] = { ...card.statement, card: card.id };
  }
  return out;
}
