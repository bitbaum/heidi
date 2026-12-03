/**
 * What `/culture` gathers, by id. The page states nothing of its own: these
 * point at material that already carries its sources.
 *
 * `CULTURE_SCENES` — the situations where the words are easy and what is
 * meant is not: the polite no, the neighbour who keeps the house rules, the
 * laundry room, the stairwell, the apéro, small talk. Scene ids; their titles
 * and one sentence each are the dictionaries'.
 *
 * `CULTURE_WORDS` — rows of the dialect comparison (`gsw-zh-register.ts`)
 * where the WORD differs from place to place, not only its sound: the ones a
 * reader means by "they say it differently there". Item ids; each form is a
 * cell read from the atlas, and an area whose map could not be read safely
 * shows «not attested».
 *
 * A test holds both lists to things that exist, and each word to a row that
 * really shows more than one form.
 */
export const CULTURE_SCENES = ["indirect-no", "buenzli", "laundry-room", "neighbours", "apero", "small-talk"] as const;

export const CULTURE_WORDS = ["butter", "kartoffel", "etwas"] as const;
