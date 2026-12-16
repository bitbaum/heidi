import type { SituationPack } from "../pack.ts";
import { IT_CH_EVERYDAY } from "./it-ch-everyday.ts";
import { IT_CH_RELOCATION, IT_CH_SCHOOLS, IT_CH_WORK } from "./it-ch-home-work.ts";

/**
 * The Swiss Italian situation packs (`it-CH`), in the order the index shows
 * them: everyday life first, because it applies to everybody.
 */
export const IT_CH_TAG = "it-CH";

export const IT_CH_SITUATIONS: readonly SituationPack[] = [IT_CH_EVERYDAY, IT_CH_RELOCATION, IT_CH_WORK, IT_CH_SCHOOLS];
