/**
 * Register ladders — how ONE thing is said at different levels of politeness.
 *
 * WHY THIS EXISTS. A learner who knows only «pinkeln» can say the right thing
 * to a friend and the wrong thing to a nurse. Every language has the same
 * shape — a blunt word, a neutral one, a polite one, a clinical one, a word
 * for children — and the mistake that costs people is not an unknown word but
 * a known word in the wrong room. A vocabulary list cannot teach that: it puts
 * «pinkeln» and «Wasser lassen» on separate rows with equal weight. A ladder
 * puts them on one concept, in order, and says who each is for.
 *
 * LANGUAGE-NEUTRAL ON PURPOSE (owner, 2026-12-10: "Heidi will become more than
 * just Swiss German"). Nothing in this file is German. A `Ladder` is keyed by a
 * stable CONCEPT id («urinate»), shared by every language's pack, and each pack
 * fills the concept in its own variety (`LadderPack.variety`, the same tag the
 * variety and situation packs use). Adding French is one new file, not an edit
 * here. The learner's own language never appears in the data as a hard-coded
 * pair: glosses are keyed by site locale, so a Russian speaker learning German
 * and a German speaker learning Zurich German read the same ladder.
 *
 * WHAT KEEPS IT HONEST, as in the situation packs: every entry cites a source
 * that was opened; an entry whose only source is the owner's own text is
 * marked `checked: false` and listed by the test as work to do, never presented
 * as verified; and a pack says whether a native speaker has read it.
 */

import type { Locale } from "../i18n/locales.ts";
import type { VarietyTag } from "../variety/pack.ts";

/**
 * Who a form is for, from blunt to clinical.
 *
 *   coarse     «derb» in the dictionary: not an insult, but blunt enough that
 *              nobody says it to a doctor («kacken», «kotzen»)
 *   casual     fine among friends and family, too blunt for strangers
 *   child      what adults say to or about small children (and sometimes
 *              playfully); marked so it is not mistaken for neutral
 *   neutral    unmarked, safe nearly everywhere
 *   euphemism  everyday indirect phrasing: «ich muss mal»
 *   polite     deliberately courteous or careful
 *   medical    the clinical term, as a doctor or a form would say it
 */
export const STYLES = ["coarse", "casual", "child", "neutral", "euphemism", "polite", "medical"] as const;
export type Style = (typeof STYLES)[number];

export type Gloss = Partial<Record<Locale, string>>;

export type Entry = {
  /** The form as said, in the pack's variety. */
  form: string;
  style: Style;
  /**
   * What the form means, per site locale. English is required on every entry
   * (it is the shared fallback); other locales are added as they are written.
   */
  gloss: Gloss & { en: string };
  /** Words that are the SAME thing in another style but not interchangeable in grammar, e.g. a phrase vs a verb. */
  kind?: "verb" | "noun" | "phrase";
  /**
   * A sentence the form lives in, written for this product.
   * Optional: a ladder entry teaches style first and sentences second.
   */
  example?: { target: string; gloss: Gloss & { en: string } };
  /** A source id from `lib/research/sources.ts`. */
  source: string;
  /** Where in the source: a headword, a section. */
  locator?: string;
  /**
   * Whether the SOURCE was opened and states this form and its register.
   * `false` means the form comes from the owner's own text and is queued for
   * checking — the page marks it, and a test counts it.
   */
  checked: boolean;
  /** A custom reminder worth showing beside this form (a grammar trap, a regional caution). */
  note?: Gloss;
};

/** A mistake learners make with this concept, shown as wrong → right. */
export type Trap = {
  wrong: string;
  right: string;
  why: Gloss & { en: string };
  source: string;
  checked: boolean;
};

export const AREAS = ["body-functions", "symptoms", "conditions", "toilet", "end-of-life", "everyday-courtesy"] as const;
export type Area = (typeof AREAS)[number];

export type Ladder = {
  /** Stable concept id, shared across languages: a URL segment and a key. Permanent. */
  id: string;
  area: Area;
  /** What the concept is, per locale (a heading, not a translation of a form). */
  title: Gloss & { en: string };
  entries: readonly Entry[];
  traps?: readonly Trap[];
};

export type LadderPack = {
  id: string;
  /** The variety the forms are in. */
  variety: VarietyTag;
  /** Date the sources were opened (ISO). */
  accessed: string;
  provenance: { nativeReviewed: boolean; by?: string };
  ladders: readonly Ladder[];
};

/** The styles a ladder spans, in ladder order (blunt first). */
export function stylesOf(ladder: Ladder): Style[] {
  const present = new Set(ladder.entries.map((e) => e.style));
  return STYLES.filter((s) => present.has(s));
}

/** The entries of one style, in the order written. */
export function entriesOfStyle(ladder: Ladder, style: Style): Entry[] {
  return ladder.entries.filter((e) => e.style === style);
}

/**
 * The safest form for a stranger: polite, then euphemism, then neutral.
 * Undefined when a ladder has none of them, which a test refuses.
 */
export function safeFormFor(ladder: Ladder): Entry | undefined {
  for (const style of ["polite", "euphemism", "neutral", "medical"] as const) {
    const hit = ladder.entries.find((e) => e.style === style);
    if (hit) return hit;
  }
  return undefined;
}

/** A concept's ladder in one pack, or undefined. */
export function ladderFor(pack: LadderPack, id: string): Ladder | undefined {
  return pack.ladders.find((l) => l.id === id);
}

/** Entries across a pack still waiting to be checked against a source. */
export function unchecked(pack: LadderPack): { ladder: string; form: string }[] {
  const out: { ladder: string; form: string }[] = [];
  for (const ladder of pack.ladders) {
    for (const entry of ladder.entries) if (!entry.checked) out.push({ ladder: ladder.id, form: entry.form });
    for (const trap of ladder.traps ?? []) if (!trap.checked) out.push({ ladder: ladder.id, form: trap.right });
  }
  return out;
}
