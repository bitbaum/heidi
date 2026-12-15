import { getDictionary } from "../../i18n/index.ts";
import type { Locale } from "../../i18n/locales.ts";
import { SCENES } from "../../situations/display.ts";
import type { SceneWords } from "./prepare.ts";

/**
 * What each scene is about, in words a learner might write: its title and
 * description in their language, and in German, which many write in anyway.
 * Built on the server from the dictionaries; only these words travel to the
 * browser, where the match runs (`matchScenes`).
 */
export function sceneWordsFor(locale: Locale): SceneWords[] {
  const own = getDictionary(locale).situations.scenes as Readonly<Record<string, { title?: string; scene?: string }>>;
  const german = getDictionary("de").situations.scenes as Readonly<Record<string, { title?: string; scene?: string }>>;
  return SCENES.map((s) => ({
    id: s.id,
    words: [own[s.id]?.title, own[s.id]?.scene, ...(locale === "de" ? [] : [german[s.id]?.title, german[s.id]?.scene])].filter(Boolean).join(" "),
  }));
}
