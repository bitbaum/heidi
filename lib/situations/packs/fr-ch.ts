import type { Situation, SituationPack } from "../pack.ts";
import { FR_CH_TAG } from "../../variety/packs/fr-ch.ts";
import { FR_CH_EVERYDAY_SCENES } from "./fr-ch-everyday.ts";
import { FR_CH_RELOCATION_SCENES } from "./fr-ch-relocation.ts";
import { FR_CH_WORK_SCENES } from "./fr-ch-work.ts";
import { FR_CH_SCHOOL_SCENES } from "./fr-ch-school.ts";
import { FR_CH_DOMAIN_WORDS, FR_CH_SCENE_WORDS } from "./fr-ch-titles.ts";

/**
 * The Swiss French situation packs.
 *
 * The scenes are WRITTEN by theme (everyday and health, the commune and
 * housing, work, school: one file each) and SERVED by domain. A scene id
 * names a moment, not a language (`course/readiness.ts`): `bakery`,
 * `municipality`, `team-meeting` are the same moments the Zurich course
 * has, so they sit in the same domain as there, the seven dictionaries'
 * titles for them already exist, and the readiness count compares like with
 * like. Moving a scene to another theme file changes nothing a learner sees.
 */
const DOMAIN_OF: Readonly<Record<string, string>> = {
  "apartment-viewing": "relocation",
  "health-insurance": "relocation",
  "apartment-handover": "relocation",
  "office-phone": "employers",
  "sick-call": "schools",
  "team-meeting": "employers",
  "coffee-break": "employers",
};

/** In the order the index shows them: everyday life first, it applies to everybody. */
const DOMAINS = ["everyday", "relocation", "employers", "schools"] as const;

const ALL_SCENES: readonly Situation[] = [...FR_CH_EVERYDAY_SCENES, ...FR_CH_RELOCATION_SCENES, ...FR_CH_WORK_SCENES, ...FR_CH_SCHOOL_SCENES];

export function domainOf(sceneId: string): string {
  return DOMAIN_OF[sceneId] ?? "everyday";
}

/** A scene with its own titles where the shared ones were written for Zurich (`fr-ch-titles.ts`). */
const titled = (scene: Situation): Situation => (scene.words || !FR_CH_SCENE_WORDS[scene.id] ? scene : { ...scene, words: FR_CH_SCENE_WORDS[scene.id] });

export const FR_CH_SITUATIONS: readonly SituationPack[] = DOMAINS.map((id) => ({
  id,
  ...(FR_CH_DOMAIN_WORDS[id] ? { words: FR_CH_DOMAIN_WORDS[id] } : {}),
  variety: FR_CH_TAG,
  provenance: { nativeReviewed: false },
  situations: ALL_SCENES.filter((s) => domainOf(s.id) === id).map(titled),
}));
