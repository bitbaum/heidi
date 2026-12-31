import type { Course } from "../../course/registry.ts";
import { courseDictionary } from "../../course/words.ts";
import type { Locale } from "../../i18n/locales.ts";
import type { SituationPack } from "../../situations/pack.ts";
import type { DraftScene } from "../paths/draft.ts";
import type { SceneWords } from "./prepare.ts";

/** What this needs of a course (`course/data.ts`). */
type CourseScenes = { course: Course; situations: readonly SituationPack[]; outlines: readonly { id: string; level?: 1 | 2 | 3 }[] };

/**
 * What each scene of a course is about, in words a learner might write: its
 * title and description in their language, and in German, which many write in
 * anyway. Built on the server from the course's own words; only these travel
 * to the browser, where the match runs (`matchScenes`).
 *
 * IN THE COURSE THEY ARE IN. It read the default course's scenes and titles,
 * so somebody preparing an interview in English was offered a Zurich German
 * list (found 2026-12-31).
 */
export function sceneWordsFor(locale: Locale, data: Pick<CourseScenes, "course" | "situations">): SceneWords[] {
  const own = courseDictionary(locale, data.course, data.situations).situations.scenes as Readonly<Record<string, { title?: string; scene?: string }>>;
  const german = courseDictionary("de", data.course, data.situations).situations.scenes as Readonly<Record<string, { title?: string; scene?: string }>>;
  return data.situations.flatMap((pack) => pack.situations).map((s) => ({
    id: s.id,
    words: [own[s.id]?.title, own[s.id]?.scene, ...(locale === "de" ? [] : [german[s.id]?.title, german[s.id]?.scene])].filter(Boolean).join(" "),
  }));
}

/** The same scenes as a path is drafted from: named, described, with their level (`paths/draft.ts`). */
export function draftScenesFor(locale: Locale, data: CourseScenes): (DraftScene & { domain: string })[] {
  const own = courseDictionary(locale, data.course, data.situations).situations.scenes as Readonly<Record<string, { title?: string; scene?: string }>>;
  const words = new Map(sceneWordsFor(locale, data).map((s) => [s.id, s.words]));
  const levels = new Map(data.outlines.map((o) => [o.id, o.level]));
  return data.situations.flatMap((pack) => pack.situations.map((s) => ({
    id: s.id,
    domain: pack.id,
    title: own[s.id]?.title ?? s.id,
    about: own[s.id]?.scene ?? "",
    words: words.get(s.id) ?? "",
    ...(levels.get(s.id) ? { level: levels.get(s.id)! } : {}),
  })));
}
