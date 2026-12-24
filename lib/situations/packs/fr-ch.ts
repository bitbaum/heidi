import type { Situation, SituationPack } from "../pack.ts";
import { FR_CH_TAG } from "../../variety/packs/fr-ch.ts";
import { FR_CH_EVERYDAY_SCENES } from "./fr-ch-everyday.ts";
import { FR_CH_RELOCATION_SCENES } from "./fr-ch-relocation.ts";
import { FR_CH_WORK_SCENES } from "./fr-ch-work.ts";
import { FR_CH_SCHOOL_SCENES } from "./fr-ch-school.ts";
import { FR_CH_CARE_SCENES } from "./fr-ch-care.ts";
import { FR_CH_HOSPITAL_SCENES } from "./fr-ch-hospital.ts";
import { EMPLOYERS_DOMAIN_WORDS, EMPLOYERS_SCENE_WORDS } from "./employers-titles.ts";
import { RELOCATION_DOMAIN_WORDS, RELOCATION_SCENE_WORDS } from "./relocation-titles.ts";
import { SCHOOL_DOMAIN_WORDS, SCHOOL_SCENE_WORDS } from "./school-titles.ts";
import { HOSPITAL_DOMAIN_WORDS, HOSPITAL_SCENE_WORDS } from "./hospital-titles.ts";
import { CARE_DOMAIN_WORDS, CARE_SCENE_WORDS } from "./care-titles.ts";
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
  repair: "relocation",
  "new-doctor": "relocation",
  "office-phone": "employers",
  "sick-call": "schools",
  "kindergarten-pickup": "schools",
  "parents-evening": "schools",
  playground: "schools",
  "team-meeting": "employers",
  "coffee-break": "employers",
  "review-talk": "employers",
  ...Object.fromEntries(FR_CH_CARE_SCENES.map((scene) => [scene.id, "care"])),
  ...Object.fromEntries(FR_CH_HOSPITAL_SCENES.map((scene) => [scene.id, "hospitals"])),
};

/** In the order the index shows them: everyday life first, it applies to everybody. */
const DOMAINS = ["everyday", "relocation", "employers", "schools", "care", "hospitals"] as const;

const ALL_SCENES: readonly Situation[] = [...FR_CH_EVERYDAY_SCENES, ...FR_CH_RELOCATION_SCENES, ...FR_CH_WORK_SCENES, ...FR_CH_SCHOOL_SCENES, ...FR_CH_CARE_SCENES, ...FR_CH_HOSPITAL_SCENES];

const DOMAIN_WORDS = { ...FR_CH_DOMAIN_WORDS, employers: EMPLOYERS_DOMAIN_WORDS, relocation: RELOCATION_DOMAIN_WORDS, schools: SCHOOL_DOMAIN_WORDS, care: CARE_DOMAIN_WORDS, hospitals: HOSPITAL_DOMAIN_WORDS };
const SCENE_WORDS = { ...FR_CH_SCENE_WORDS, ...EMPLOYERS_SCENE_WORDS, ...RELOCATION_SCENE_WORDS, ...SCHOOL_SCENE_WORDS, ...CARE_SCENE_WORDS, ...HOSPITAL_SCENE_WORDS };

export function domainOf(sceneId: string): string {
  return DOMAIN_OF[sceneId] ?? "everyday";
}

/** A scene with its own titles where the shared ones were written for Zurich (`fr-ch-titles.ts`). */
const titled = (scene: Situation): Situation => (scene.words || !SCENE_WORDS[scene.id] ? scene : { ...scene, words: SCENE_WORDS[scene.id] });

export const FR_CH_SITUATIONS: readonly SituationPack[] = DOMAINS.map((id) => ({
  id,
  ...(DOMAIN_WORDS[id as keyof typeof DOMAIN_WORDS] ? { words: DOMAIN_WORDS[id as keyof typeof DOMAIN_WORDS] } : {}),
  variety: FR_CH_TAG,
  provenance: { nativeReviewed: false },
  situations: ALL_SCENES.filter((s) => domainOf(s.id) === id).map(titled),
}));
