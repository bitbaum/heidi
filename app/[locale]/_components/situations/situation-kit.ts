import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import type { CourseData } from "@/lib/course/data";
import { courseDictionary } from "@/lib/course/words";
import type { SceneOutline } from "@/lib/domain/situations/scene";
import { sceneLookup } from "@/lib/domain/warmup/run";
import { WARMUP_ITEMS } from "../../warmup/items";

/**
 * What a screen needs to say where a learner stands across the situations,
 * gathered on the server: the outlines progress is counted against, every
 * title, and the one small map the warm-up's portrait is read with. The packs
 * themselves do not travel to the browser.
 */
export type SituationKit = {
  locale: Locale;
  outlines: readonly SceneOutline[];
  titles: Readonly<Record<string, string>>;
  /** The domains in the packs' order, with their scenes' ids. */
  domains: readonly { id: string; title: string; scenes: readonly string[]; reviewed: boolean }[];
  /** Which scene each warm-up line comes from. */
  warmupScenes: Readonly<Record<string, string>>;
  t: Dictionary["situationRun"];
};

export function situationKit(locale: Locale, data: CourseData): SituationKit {
  const { outlines: OUTLINES, scenes: SCENES, domains: DOMAINS } = data;
  const dict = courseDictionary(locale, data.course, data.situations);
  const words = dict.situations;
  const sceneOf = sceneLookup(WARMUP_ITEMS);
  return {
    locale,
    outlines: OUTLINES,
    titles: Object.fromEntries(SCENES.map((s) => [s.id, words.scenes[s.id as keyof typeof words.scenes]?.title ?? s.id])),
    domains: DOMAINS.map((domain) => ({
      id: domain.id,
      title: words.domains[domain.id as keyof typeof words.domains]?.title ?? domain.id,
      scenes: domain.scenes.map((scene) => scene.id),
      reviewed: domain.nativeReviewed,
    })),
    warmupScenes: Object.fromEntries(WARMUP_ITEMS.flatMap((item) => (sceneOf(item.id) ? [[item.id, sceneOf(item.id)!]] : []))),
    t: dict.situationRun,
  };
}
