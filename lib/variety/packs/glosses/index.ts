import type { CourseId } from "../../../course/registry.ts";
import type { GlossSet } from "../../gloss.ts";

/**
 * Which glosses exist, and how to fetch one set.
 *
 * DYNAMIC IMPORTS, one per file, so each set is its own chunk: a reader of
 * the German site downloads none of them, and a reader of the English site
 * downloads the English one only once they have said their German is not
 * good (`use-meaning.ts`).
 *
 * No Romansh set: nobody here can vouch for one, and a wrong meaning shown to
 * somebody who cannot check it is worse than the German one.
 */
const LOADERS: Readonly<Record<CourseId, Readonly<Record<string, () => Promise<{ GLOSSES: GlossSet }>>>>> = {
  "gsw-zh": {
    en: () => import("./gsw-zh.en.ts"),
    ru: () => import("./gsw-zh.ru.ts"),
    fr: () => import("./gsw-zh.fr.ts"),
    it: () => import("./gsw-zh.it.ts"),
  },
  "fr-ch": {
    de: () => import("./fr-ch.de.ts"),
    ru: () => import("./fr-ch.ru.ts"),
  },
  "de-ch": {
    fr: () => import("./de-ch.fr.ts"),
    it: () => import("./de-ch.it.ts"),
    ru: () => import("./de-ch.ru.ts"),
  },
  en: {
    fr: () => import("./en.fr.ts"),
    it: () => import("./en.it.ts"),
    ru: () => import("./en.ru.ts"),
  },
};

/** The interface languages a course has glosses in. */
export function glossLocales(course: CourseId): readonly string[] {
  return Object.keys(LOADERS[course] ?? {});
}

export function hasGlosses(course: CourseId, locale: string): boolean {
  return glossLocales(course).includes(locale);
}

/** One set, or null where there is none. */
export async function loadGlosses(course: CourseId, locale: string): Promise<GlossSet | null> {
  const load = LOADERS[course]?.[locale];
  return load ? (await load()).GLOSSES : null;
}

/**
 * The languages a learner may pick up ALONG THE WAY (`lib/domain/meaning/
 * side.ts`): shown as one extra line beside a meaning, on a word that already
 * holds. A subset of the course's gloss languages, and a decision about the
 * course, so it is written here: for Zurich German the other national
 * languages that have a set. Romansh joins when it has one; any other
 * language is added by naming its set here.
 */
const SIDE: Readonly<Record<CourseId, readonly string[]>> = {
  "gsw-zh": ["fr", "it"],
};

export function sideLocales(course: CourseId): readonly string[] {
  return (SIDE[course] ?? []).filter((locale) => hasGlosses(course, locale));
}
