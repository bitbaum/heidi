import type { DeclaredLevel, VarietyTag } from "../../variety/pack.ts";
import type { Phrase } from "../pack.ts";

/**
 * How a Swiss Standard German line is written down: the shared helpers of
 * the course's situation packs (`de-ch-*.ts`).
 *
 * WRITTEN FOR A LEARNER FROM ZERO (A09, owner 2026-12-16). Every line is
 * written for this course in Swiss Standard German, not reorganised from the
 * Zurich course's bridge: short A1 sentences in the first scenes, longer A2
 * and B1 ones later, the level on every line. The English is the meaning, for
 * a learner who has no German at all.
 *
 * THE SOURCE. The words are the written standard, which has a dictionary
 * spelling; what makes a line SWISS — no ß, «Velo», «Billett», «parkieren»,
 * «Abwart», «Pult», «Ferien», «innert», times as 14.30 Uhr, francs as
 * Fr. 15.40, letters that open «Sehr geehrte Frau …» and close «Freundliche
 * Grüsse» — follows the Federal Chancellery's Schreibweisungen and the
 * conventions the course already cites (`variety/packs/de-ch-conventions.ts`,
 * every one with its Randziffer). A test runs every line through those rules
 * at the strictest threshold, tips included.
 *
 * WHAT THE LINES DO NOT CLAIM. Names, prices, rents, dates and times belong to
 * the made-up people and places of each scene, not to any real office: no
 * line states a fee, a deadline or a rule of a real authority. Where a line
 * explains how something works (the deductible, A-Post), it says only what is
 * true everywhere in Switzerland, and the comment on the scene says so.
 *
 * NOT YET READ BY A NATIVE SPEAKER: `nativeReviewed: false` on every pack, and
 * the page prints it.
 */
export const DE_CH_TAG: VarietyTag = "de-CH";

/** The source every line names: an id in `lib/research/sources.ts`. */
export const DE_CH_SOURCE = "schreibweisungen";

type Extra = Pick<Phrase, "skill" | "register" | "acceptedAnswers">;

/** A line said TO the learner (or a letter they read). */
export function hear(target: string, bridge: string, level: DeclaredLevel, extra: Extra = {}): Phrase {
  return { target, bridge, direction: "hear", level, source: DE_CH_SOURCE, ...extra };
}

/** A line the learner says (or writes). */
export function say(target: string, bridge: string, level: DeclaredLevel, extra: Extra = {}): Phrase {
  return { target, bridge, direction: "say", level, source: DE_CH_SOURCE, ...extra };
}
