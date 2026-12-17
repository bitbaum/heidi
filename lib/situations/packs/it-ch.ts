import type { SituationPack } from "../pack.ts";
import { IT_CH_EVERYDAY } from "./it-ch-everyday.ts";
import { IT_CH_RELOCATION, IT_CH_SCHOOLS, IT_CH_WORK } from "./it-ch-home-work.ts";
import { IT_CH_DOMAIN_WORDS, IT_CH_SCENE_WORDS } from "./it-ch-titles.ts";

/**
 * The Swiss Italian situation packs (`it-CH`), in the order the index shows
 * them: everyday life first, because it applies to everybody.
 */
export const IT_CH_TAG = "it-CH";

/**
 * Each pack with its own titles where the shared ones were written for
 * Zurich (`it-ch-titles.ts`): the domain's, and its scenes' unless a scene
 * carries its own already.
 */
function titled(pack: SituationPack): SituationPack {
  return {
    ...pack,
    ...(IT_CH_DOMAIN_WORDS[pack.id] ? { words: IT_CH_DOMAIN_WORDS[pack.id] } : {}),
    situations: pack.situations.map((scene) => (scene.words || !IT_CH_SCENE_WORDS[scene.id] ? scene : { ...scene, words: IT_CH_SCENE_WORDS[scene.id] })),
  };
}

export const IT_CH_SITUATIONS: readonly SituationPack[] = [IT_CH_EVERYDAY, IT_CH_RELOCATION, IT_CH_WORK, IT_CH_SCHOOLS].map(titled);
