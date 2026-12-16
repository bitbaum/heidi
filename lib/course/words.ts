import { getDictionary, type Dictionary } from "../i18n/index.ts";
import type { Locale } from "../i18n/locales.ts";
import type { DomainWords, SceneWords, SituationPack } from "../situations/pack.ts";
import type { Course } from "./registry.ts";

/**
 * THE DICTIONARY OF A COURSE (A06): the interface's words with the course's
 * name filled in, and the course's own scene and domain titles over the
 * shared ones.
 *
 * Scene and domain titles are shared dictionary entries keyed by id
 * (`situations.scenes[id]`), written for the default course. Another course
 * reuses one where the moment is the same, and its situation packs carry
 * their own `words` where it is not (a reused id whose shared title names
 * Zurich, or an id of its own). For each id, in this order: the course's
 * words in this locale, the course's English words, the shared entry. The
 * default course's packs carry none, so its dictionary is exactly today's.
 *
 * Pure and memoised per course, situations and locale.
 */
type Scenes = Record<string, SceneWords>;
type Domains = Record<string, DomainWords>;

const made = new WeakMap<readonly SituationPack[], Map<string, Dictionary>>();

function pick<W>(words: Readonly<Partial<Record<string, W>>> | undefined, locale: string): W | undefined {
  return words?.[locale] ?? words?.en;
}

export function courseDictionary(locale: Locale, course: Pick<Course, "id" | "names">, situations: readonly SituationPack[]): Dictionary {
  const base = getDictionary(locale, course);
  if (!situations.some((p) => p.words || p.situations.some((s) => s.words))) return base;
  let byLocale = made.get(situations);
  if (!byLocale) made.set(situations, (byLocale = new Map()));
  const key = `${course.id}:${locale}`;
  const known = byLocale.get(key);
  if (known) return known;

  const scenes: Scenes = { ...(base.situations.scenes as unknown as Scenes) };
  const domains: Domains = { ...(base.situations.domains as unknown as Domains) };
  for (const pack of situations) {
    const domain = pick(pack.words, locale);
    if (domain) domains[pack.id] = { ...domains[pack.id], ...domain };
    for (const scene of pack.situations) {
      const own = pick(scene.words, locale);
      if (own) scenes[scene.id] = { ...scenes[scene.id], ...own };
    }
  }
  const dict = { ...base, situations: { ...base.situations, scenes, domains } } as unknown as Dictionary;
  byLocale.set(key, dict);
  return dict;
}
