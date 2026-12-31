import type { CourseId } from "../../../course/registry.ts";
import type { GlossSet } from "../../gloss.ts";
import { withScripts } from "../../../situations/scripts/meanings.ts";

/**
 * Which glosses exist, and how to fetch one set.
 *
 * DYNAMIC IMPORTS, one per file, so each set is its own chunk: a reader of
 * the German site downloads none of them, and a reader of the English site
 * downloads the English one only once they have said their German is not
 * good (`use-meaning.ts`).
 *
 * No set is written IN Romansh: nobody here can vouch for one, and a wrong
 * meaning shown to somebody who cannot check it is worse than the German one.
 */
const LOADERS: Readonly<Record<CourseId, Readonly<Record<string, () => Promise<{ GLOSSES: GlossSet }>>>>> = {
  "gsw-zh": {
    en: () => withScripts(import("./gsw-zh.en.ts"), import("../../../situations/scripts/gsw-zh/meanings/en.ts")),
    ru: () => withScripts(import("./gsw-zh.ru.ts"), import("../../../situations/scripts/gsw-zh/meanings/ru.ts")),
    fr: () => withScripts(import("./gsw-zh.fr.ts"), import("../../../situations/scripts/gsw-zh/meanings/fr.ts")),
    it: () => withScripts(import("./gsw-zh.it.ts"), import("../../../situations/scripts/gsw-zh/meanings/it.ts")),
  },
  "fr-ch": {
    de: () => withScripts(import("./fr-ch.de.ts"), import("../../../situations/scripts/fr-ch/meanings/de.ts")),
    ru: () => withScripts(import("./fr-ch.ru.ts"), import("../../../situations/scripts/fr-ch/meanings/ru.ts")),
  },
  "it-ch": {
    de: () => withScripts(import("./it-ch.de.ts"), import("../../../situations/scripts/it-ch/meanings/de.ts")),
    fr: () => withScripts(import("./it-ch.fr.ts"), import("../../../situations/scripts/it-ch/meanings/fr.ts")),
    ru: () => withScripts(import("./it-ch.ru.ts"), import("../../../situations/scripts/it-ch/meanings/ru.ts")),
  },
  rm: {
    de: () => withScripts(import("./rm.de.ts"), import("../../../situations/scripts/rm/meanings/de.ts")),
    fr: () => withScripts(import("./rm.fr.ts"), import("../../../situations/scripts/rm/meanings/fr.ts")),
    it: () => withScripts(import("./rm.it.ts"), import("../../../situations/scripts/rm/meanings/it.ts")),
    ru: () => withScripts(import("./rm.ru.ts"), import("../../../situations/scripts/rm/meanings/ru.ts")),
  },
  "de-ch": {
    fr: () => withScripts(import("./de-ch.fr.ts"), import("../../../situations/scripts/de-ch/meanings/fr.ts")),
    it: () => withScripts(import("./de-ch.it.ts"), import("../../../situations/scripts/de-ch/meanings/it.ts")),
    ru: () => withScripts(import("./de-ch.ru.ts"), import("../../../situations/scripts/de-ch/meanings/ru.ts")),
  },
  en: {
    fr: () => withScripts(import("./en.fr.ts"), import("../../../situations/scripts/en/meanings/fr.ts")),
    it: () => withScripts(import("./en.it.ts"), import("../../../situations/scripts/en/meanings/it.ts")),
    ru: () => withScripts(import("./en.ru.ts"), import("../../../situations/scripts/en/meanings/ru.ts")),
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
