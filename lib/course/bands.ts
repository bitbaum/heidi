import { checkForms, type CheckForms } from "../domain/check/forms.ts";
import type { PracticeItem } from "../domain/practice/types.ts";
import { subjectOf } from "../domain/practice/subject.ts";

/**
 * LEVEL BANDS (L10): a course in stretches a learner can finish, each with a
 * placement form at its start and an exit form at its end, per skill.
 *
 * CAPABILITY, NOT CEFR. A band says what a learner can DO in the place the
 * course is about (`can`), in words a learner and a teacher both check. It
 * is never written as A1 or B2: the PRD allows such a claim only for a band
 * with defined content AND independently assessed outcomes, and no band has
 * been assessed with learners yet. A test refuses a CEFR label in any band.
 *
 * THE FORMS are `checkForms` (`lib/domain/check/forms.ts`), the same engine
 * as a sector's before-and-after check: two parallel forms, matched kind by
 * kind, one line one question, laid out the same for everybody, tap only and
 * marked by the key. Form A is the band's placement, form B its exit. One
 * pair per skill, from the kinds that skill has:
 *
 *   listening   «what is meant?» and the clock: a heard line, understood
 *   reading     «find the German word» in a written Zurich line
 *   production  «which reply fits?»: choosing what to say back. Still a tap,
 *               so it is recognising a reply, not producing one freely; it is
 *               the closest the existing kinds allow, and it is called that.
 *
 * A skill whose kinds the band's scenes cannot fill twice has no form (null),
 * and says so rather than borrowing another band's scenes.
 *
 * INDEPENDENCE. A form is `independent` only when practice never asks any of
 * its questions: then a right answer cannot be a remembered one. Reading forms
 * are (practice asks few «find the German word»); listening forms are not yet,
 * because every «what is meant?» is also a practice question. Reported, not
 * hidden.
 */

export type Bilingual = { de: string; en: string };

export type CourseBand = {
  /** Stable, lowercase, hyphenated. */
  id: string;
  /** What a learner can do at the end of the band, as capability statements. */
  can: readonly Bilingual[];
  /** The scenes the band is made of, in the order they are met. */
  scenes: readonly string[];
};

export const BAND_SKILLS = ["listening", "reading", "production"] as const;
export type BandSkill = (typeof BAND_SKILLS)[number];

/** The question kinds of each skill, with how many pairs of each one form may hold. */
export const SKILL_CAPS: Readonly<Record<BandSkill, Readonly<Record<string, number>>>> = {
  listening: { gist: 3, clock: 2 },
  reading: { spot: 4 },
  production: { reply: 1 },
};

/** Questions per form: short on purpose, a band's exit is a few minutes, not an exam. */
export const SKILL_SIZE: Readonly<Record<BandSkill, number>> = { listening: 4, reading: 4, production: 1 };

const DRAW_ORDER: readonly BandSkill[] = ["production", "listening", "reading"];

export type SkillForms = { forms: CheckForms; independent: boolean };

export type BandForms = {
  band: CourseBand;
  skills: Record<BandSkill, SkillForms | null>;
};

/**
 * Each band's placement and exit forms, per skill.
 *
 * `bank` is what the forms may ask (questions that meet the standard alone);
 * `practised` the ids practice asks; `held` ids another check already holds,
 * which a band never takes.
 */
export function bandForms(
  bands: readonly CourseBand[],
  bank: readonly PracticeItem[],
  { practised = new Set<string>(), held = new Set<string>() }: { practised?: ReadonlySet<string>; held?: ReadonlySet<string> } = {},
): BandForms[] {
  const free = bank.filter((item) => !held.has(item.id));
  // One line, one question across every form of every band, as within one check.
  const asked = new Set<string>();
  return bands.map((band) => {
    const scenes = new Set(band.scenes);
    // The scarcest kinds draw first: eleven «which reply fits?» in the whole
    // course, against hundreds of «find the German word».
    const skills = Object.fromEntries(
      DRAW_ORDER.map((skill) => {
        const open = free.filter((item) => !asked.has(subjectOf(item)));
        const forms = checkForms(open, scenes, { size: SKILL_SIZE[skill], caps: SKILL_CAPS[skill], practised });
        if (!forms) return [skill, null];
        for (const item of [...forms.before, ...forms.after]) asked.add(subjectOf(item));
        const independent = [...forms.before, ...forms.after].every((item) => !practised.has(item.id));
        return [skill, { forms, independent }];
      }),
    ) as Record<BandSkill, SkillForms | null>;
    return { band, skills };
  });
}

/** A band is complete when it has capability statements and an exit form in at least listening and reading. */
export function bandComplete(b: BandForms): boolean {
  return b.band.can.length > 0 && b.band.scenes.length > 0 && b.skills.listening !== null && b.skills.reading !== null;
}
