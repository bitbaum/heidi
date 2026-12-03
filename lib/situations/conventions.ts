import type { Direction } from "./pack.ts";

/**
 * Conventions — what a line DOES, beyond what its words say.
 *
 * A line's bridge translates its words, on purpose (see `indirect-no` in the
 * everyday pack): «Chasch das bis morn aaluege?» is «Kannst du das bis morgen
 * anschauen?», and that is all the sentence says. What a reader of German
 * still lacks is the habit behind it: asked by the person who hands out the
 * work, that question is the assignment. A learner who answers the words
 * («ja, kann ich») and not the habit has understood the sentence and missed
 * the moment.
 *
 * So a line may name ONE convention, by id. The sentence a reader sees is in
 * the seven dictionaries (`situations.conventions.items`), for the reason
 * every other piece of prose is: a pair of forms is the same in seven
 * languages and a sentence about manners is not.
 *
 * A CONVENTION IS A CLAIM ABOUT PEOPLE, AND IT IS HELD TO A SOURCE.
 *
 * This is the easiest content in the product to invent. "The Swiss never say
 * no" is the kind of sentence that writes itself, sounds right, and is what a
 * learner cannot check — §2's lemons problem with manners in place of vowels.
 * So the registry has the same bar as a dialect form:
 *
 *   - every convention names at least one source in `lib/research/sources.ts`,
 *     each opened and read for THIS claim, and the page links it;
 *   - a convention says which way it applies: `hear` is about what somebody
 *     means when they say it to you, `say` about how you put it yourself. A
 *     line may only carry one of its own direction, and a test refuses the
 *     other;
 *   - a convention no line carries is refused too, so the list cannot grow
 *     into an essay about Switzerland with nothing said in it.
 *
 * WHAT IS DELIBERATELY NOT HERE (2026-12-03). The convention this product is
 * most often asked for — that «mer luegt dänn» is usually a no — has no entry.
 * The scene `indirect-no` teaches it in its own words and its questions ask
 * it, softened to "usually". Three sources were opened looking for one that
 * says it of refusals (Ackermann 2021 is about requests; the two press pieces
 * are about orders and complaints) and none does. It gets an entry on the day
 * a source or a named Zurich speaker vouches for it, not before.
 */
export type Convention = {
  /** Which lines it can stand on: what you hear, or what you say. */
  direction: Direction;
  /** Ids from `lib/research/sources.ts`. At least one. */
  sources: readonly string[];
};

export const CONVENTIONS = {
  /**
   * «Die höfliche Bitte ersetzt in der Schweiz die Anweisung, ist aber
   * gleichwertig» — the leader of a course for German employees of a Bernese
   * utility, quoted in `kuenzle-2011`. `ackermann-2021` is the measured half:
   * conventional indirectness and hedging in requests rise from the north of
   * the German-speaking area to the south, and Alemannic behaves alike on
   * both sides of the border. Put only on lines said by somebody who hands out
   * the work or sets the deadline.
   */
  "request-is-instruction": { direction: "hear", sources: ["kuenzle-2011", "ackermann-2021"] },
  /**
   * «Ich krieg ein Brötchen» is named in `kuenzle-2011` as normal in Germany
   * and out of place at a counter in German-speaking Switzerland; the canton
   * of Zurich's integration office printed «Sag doch statt ‹Ich krieg dann
   * mal!› lieber ‹Bitte könnte ich vielleicht?›» on a poster for German
   * newcomers (`benini-2023`, which also records the linguist's objection
   * that the German form is not rude to German ears — the sentence in the
   * dictionaries keeps both halves).
   */
  "order-as-a-wish": { direction: "say", sources: ["kuenzle-2011", "benini-2023"] },
} as const satisfies Record<string, Convention>;

export type ConventionId = keyof typeof CONVENTIONS;

export const CONVENTION_IDS = Object.keys(CONVENTIONS) as ConventionId[];

export function isConvention(id: string): id is ConventionId {
  return Object.hasOwn(CONVENTIONS, id);
}

/** A convention by the id a line carries, or undefined for an id that names none. */
export function conventionOf(id: string | undefined): (Convention & { id: ConventionId }) | undefined {
  return id !== undefined && isConvention(id) ? { id, ...CONVENTIONS[id] } : undefined;
}

/** Every source a convention cites, for the registry's orphan check. */
export function conventionSources(): string[] {
  return [...new Set(Object.values(CONVENTIONS).flatMap((c) => [...c.sources]))];
}
