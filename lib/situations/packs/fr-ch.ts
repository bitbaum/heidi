import type { SituationPack } from "../pack.ts";
import { FR_CH_EVERYDAY } from "./fr-ch-everyday.ts";
import { FR_CH_RELOCATION } from "./fr-ch-relocation.ts";
import { FR_CH_WORK } from "./fr-ch-work.ts";
import { FR_CH_SCHOOL } from "./fr-ch-school.ts";

/**
 * The Swiss French situation packs, in the order the index shows them:
 * everyday life first (it applies to everybody), then the first weeks,
 * work, and school.
 *
 * Domain and scene ids are the Zurich course's where the moment is the same
 * (`bakery`, `municipality`, `team-meeting` …), so the seven dictionaries'
 * titles for those moments already exist; what they say about the moment
 * was written for Zurich and is the engine's to choose per course.
 */
export const FR_CH_SITUATIONS: readonly SituationPack[] = [FR_CH_EVERYDAY, FR_CH_RELOCATION, FR_CH_WORK, FR_CH_SCHOOL];
