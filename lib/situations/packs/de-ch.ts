import type { Phrase, Situation, SituationPack } from "../pack.ts";
import { CARE } from "./gsw-zh-care.ts";
import { EVERYDAY } from "./gsw-zh-everyday.ts";
import { HOSPITAL } from "./gsw-zh-hospital.ts";
import { MOVING } from "./gsw-zh-moving.ts";
import { SCHOOL } from "./gsw-zh-school.ts";
import { WORK } from "./gsw-zh-work.ts";
import { GLOSSES } from "../../variety/packs/glosses/gsw-zh.en.ts";

/**
 * Swiss Standard German situations (A09 scaffold), REORGANISED, NOT WRITTEN.
 *
 * Every Zurich line carries its meaning in Swiss Standard German (`bridge`),
 * written with the line and under the same source. Here that Standard German
 * sentence becomes the line to learn, and its English meaning is the one the
 * repository already has for it (`glosses/gsw-zh.en.ts`, keyed by that same
 * sentence: a machine draft, unreviewed, which its provenance says). Nothing
 * is translated here and nothing is added.
 *
 * WHAT IS LEFT BEHIND: what was a fact about the ZURICH line. Its grammar
 * topic (a Zurich topic id), its convention, its level. The direction (heard
 * or said), who speaks to whom, the register and which line answers which
 * describe the moment, not the language, and stay.
 *
 * A GLOSS MISSING IS A SCENE MISSING. A scene is kept only when every line
 * has its English meaning, so line numbers, beats and answers still point at
 * the same lines; a scene with a gap is listed in `DE_CH_MISSING_GLOSSES`
 * rather than served with an empty meaning.
 *
 * EVERY LINE IS UNREVIEWED (`reviewed: false`, `nativeReviewed: false`):
 * written as a meaning, it has not been read as a line to learn.
 */
export const DE_CH_TAG = "de-CH";

const ZURICH_PACKS: readonly SituationPack[] = [EVERYDAY, CARE, HOSPITAL, WORK, SCHOOL, MOVING];

export type MissingGloss = { domain: string; scene: string; line: number; target: string };

function sourceOf(phrase: Phrase, scene: string, index: number): string {
  return `Standard German meaning of Zurich line ${scene}:${index} (${phrase.source})`;
}

function lineOf(phrase: Phrase, scene: string, index: number, gloss: string): Phrase {
  return {
    target: phrase.bridge,
    bridge: gloss,
    direction: phrase.direction,
    source: sourceOf(phrase, scene, index),
    ...(phrase.speaker ? { speaker: phrase.speaker } : {}),
    ...(phrase.addressee ? { addressee: phrase.addressee } : {}),
    ...(phrase.register ? { register: phrase.register } : {}),
    ...(phrase.answers !== undefined ? { answers: phrase.answers } : {}),
    reviewed: false,
  };
}

function reorganise(glosses: Readonly<Record<string, string>>): { packs: SituationPack[]; missing: MissingGloss[] } {
  const missing: MissingGloss[] = [];
  const packs = ZURICH_PACKS.map((pack): SituationPack => {
    const situations = pack.situations.flatMap((scene): Situation[] => {
      const gaps = scene.phrases.flatMap((phrase, line) =>
        glosses[phrase.bridge]?.trim() ? [] : [{ domain: pack.id, scene: scene.id, line, target: phrase.bridge }],
      );
      if (gaps.length > 0) {
        missing.push(...gaps);
        return [];
      }
      return [
        {
          id: scene.id,
          reasons: scene.reasons,
          ...(scene.safety ? { safety: scene.safety } : {}),
          ...(scene.beats ? { beats: scene.beats } : {}),
          phrases: scene.phrases.map((phrase, index) => lineOf(phrase, scene.id, index, glosses[phrase.bridge]!)),
        },
      ];
    });
    return { id: pack.id, variety: DE_CH_TAG, provenance: { nativeReviewed: false }, derivedFrom: pack.variety, situations };
  });
  return { packs: packs.filter((p) => p.situations.length > 0), missing };
}

const BUILT = reorganise(GLOSSES.phrases);

/** The Swiss Standard German situation packs, by the Zurich domains they come from. */
export const DE_CH_SITUATIONS: readonly SituationPack[] = BUILT.packs;

/** Lines whose English meaning the repository does not have: their scenes are not served until it does. */
export const DE_CH_MISSING_GLOSSES: readonly MissingGloss[] = BUILT.missing;

/** For the test: the same reorganisation over any glossary. */
export const reorganiseForTest = reorganise;
