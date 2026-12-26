import { DEFAULT_COURSE, type Course } from "../../course/registry.ts";

/**
 * What a language-exchange profile says about languages, as data with no
 * words: codes and levels. The screens name them (`languageLabel` in the
 * component), and the course's own variety is named by the term the
 * dictionaries already use for it (`languages.items[<course>].name`), never
 * by a spelling written here.
 *
 * Pure.
 */

/**
 * The one variety the exchange lists by its course id rather than by a
 * language code: the first course's, which no language code names on its own.
 * Every other course teaches a language the list already has (`courseLang`).
 * Profiles store this id, so it is the same in every deployment and course:
 * the list of languages is about people, not about the page they are on.
 */
export const VARIETY_LANG = DEFAULT_COURSE.id;

/**
 * The languages a profile may name. The course first, then the national
 * languages, then the languages most spoken by people who moved to
 * Switzerland. A closed list: a free-text field would be a place to write a
 * phone number.
 */
/**
 * «I LEARN»: curated, in this order (the picker shows it as it stands). The
 * course first, then what people here most want to learn. A language joins
 * this list only when real demand shows up: the owner decides from how many
 * people list it under «I speak» and from requests. One line, on purpose.
 */
export const LEARN_LANGS = [VARIETY_LANG, "de", "en", "fr", "it", "es", "pt", "ja", "ko", "zh", "he", "ar", "ru", "tr", "uk", "pl", "rm", "sq", "sr", "hr", "ta", "nl"] as const;
export type LearnLang = (typeof LEARN_LANGS)[number];

/**
 * Spoken here, and not (yet) on the «I learn» list: so a newcomer can say
 * what they speak. Such a language adds no match by itself (`match.ts`
 * compares codes, and nobody lists it as learned); the person still matches
 * through their other languages.
 */
export const SPEAK_ONLY_LANGS = ["ti", "fa", "hi", "bs", "ro", "el", "cs", "hu", "vi", "th", "ur", "ku", "am"] as const;

/** «I SPEAK»: broad. Everything one can learn here, and the languages above. */
export const SPEAK_LANGS = [...LEARN_LANGS, ...SPEAK_ONLY_LANGS] as const;
export type Lang = (typeof SPEAK_LANGS)[number];
/** Every code the exchange knows: the «I speak» list. */
export const LANGS = SPEAK_LANGS;

/** Shown first in the «I speak» picker; the rest follow by name in the reader's language. */
export const SPEAK_FIRST: readonly Lang[] = [VARIETY_LANG, "de", "en", "fr", "it"];
/** Three entries, one family of names: a search for any of them shows all three. */
export const SEARCH_TOGETHER: readonly (readonly Lang[])[] = [["sr", "hr", "bs"]];

/**
 * The language a course teaches, as the exchange lists it: the course's own
 * id where the list has it, else its pack's language («fr» for a pack tagged
 * «fr-CH»): somebody learning Swiss French looks for people who speak French.
 * Undefined for a course whose language the list lacks (a test holds that
 * every course has one).
 */
export function courseLang(course: Pick<Course, "id" | "pack">): LearnLang | undefined {
  const listed = LEARN_LANGS as readonly string[];
  if (listed.includes(course.id)) return course.id;
  const language = course.pack.split("-")[0]!.toLowerCase();
  return listed.includes(language) ? language : undefined;
}

/** «I learn», for a learner in this course: the course's language first, as the first language they will add. */
export function learnLangsFor(course: Pick<Course, "id" | "pack">): readonly LearnLang[] {
  const first = courseLang(course);
  return first ? [first, ...LEARN_LANGS.filter((code) => code !== first)] : LEARN_LANGS;
}

/**
 * «I speak» before anybody picked: the language they read the site in, so two
 * newcomers with different languages can match. Not the language they start
 * out learning (the Swiss German interface, or French while learning French),
 * nor one the list lacks: those start from German, or English for German.
 */
export function firstSpoken(locale: string, learns: Lang): Lang {
  return [locale, "de", "en"].filter(isLang).find((code) => code !== learns) ?? "de";
}

export const isLang = (value: unknown): value is Lang => typeof value === "string" && (SPEAK_LANGS as readonly string[]).includes(value);
export const isLearnLang = (value: unknown): value is LearnLang => typeof value === "string" && (LEARN_LANGS as readonly string[]).includes(value);

export const SPEAK_LEVELS = ["native", "fluent"] as const;
export type SpeakLevel = (typeof SPEAK_LEVELS)[number];

/** How far somebody is with a language they learn: 1 starting, 2 getting by, 3 almost there. */
export const LEARN_LEVELS = [1, 2, 3] as const;
export type LearnLevel = (typeof LEARN_LEVELS)[number];

export type Spoken = { lang: Lang; level: SpeakLevel };
export type Learned = { lang: Lang; level: LearnLevel };

/** At most this many of each: a profile, not a CV. */
export const MAX_LANGS = 4;

/** What a profile speaks, read from anything: known codes and levels only, each language once. */
export function parseSpoken(raw: unknown): Spoken[] {
  if (!Array.isArray(raw)) return [];
  const out: Spoken[] = [];
  for (const item of raw) {
    const { lang, level } = (item ?? {}) as Record<string, unknown>;
    if (!isLang(lang) || out.some((s) => s.lang === lang)) continue;
    out.push({ lang, level: level === "native" ? "native" : "fluent" });
    if (out.length === MAX_LANGS) break;
  }
  return out;
}

/**
 * What somebody is learning, from what they sent: only the curated list.
 * `kept` is what their profile already holds: a code saved before the list
 * was curated stays (saved data is never dropped silently); it can be
 * removed, it cannot be added.
 */
export function parseLearned(raw: unknown, kept: readonly string[] = []): Learned[] {
  if (!Array.isArray(raw)) return [];
  const out: Learned[] = [];
  for (const item of raw) {
    const { lang, level } = (item ?? {}) as Record<string, unknown>;
    if (!(isLearnLang(lang) || (isLang(lang) && kept.includes(lang))) || out.some((s) => s.lang === lang)) continue;
    out.push({ lang, level: level === 2 || level === 3 ? level : 1 });
    if (out.length === MAX_LANGS) break;
  }
  return out;
}

/** What a stored profile says it learns: every code the exchange knows, curated or not. Reading never drops a saved language. */
export function storedLearned(raw: unknown): Learned[] {
  return parseLearned(raw, SPEAK_LANGS);
}

export const AVATARS = ["🦊", "🐻", "🦉", "🐢", "🐝", "🐧", "🦔", "🐳", "🌻", "🍀", "⛰️", "🚋"] as const;
export type Avatar = (typeof AVATARS)[number];

export const avatarOf = (value: unknown): Avatar => ((AVATARS as readonly unknown[]).includes(value) ? (value as Avatar) : AVATARS[0]);

export const CITY_MAX = 40;

/** A city at most: letters, spaces, dots, hyphens and apostrophes, short. Anything else is no city. */
export function cleanCity(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const city = value.replace(/\s+/g, " ").trim();
  if (!city || Array.from(city).length > CITY_MAX) return null;
  return /^\p{L}[\p{L}\p{M} .'’-]*$/u.test(city) ? city : null;
}
