import type { Situation, SituationPack } from "../pack.ts";
import { EN_EVERYDAY_SCENES } from "./en-everyday.ts";
import { EN_DOMAIN_WORDS, EN_SCENE_WORDS } from "./en-titles.ts";
import { EN_WORK_SCENES } from "./en-work.ts";

/** The English situation packs: work first, then the way and other people. */
const pack = (id: string, scenes: readonly Situation[]): SituationPack => ({
  id,
  words: EN_DOMAIN_WORDS[id],
  variety: "en",
  provenance: { nativeReviewed: false },
  situations: scenes.map((scene) => ({ ...scene, words: EN_SCENE_WORDS[scene.id] })),
});

export const EN_SITUATIONS: readonly SituationPack[] = [pack("employers", EN_WORK_SCENES), pack("everyday", EN_EVERYDAY_SCENES)];
