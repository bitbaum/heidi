import { ACTIVE_COURSE } from "../../course/registry.ts";

/**
 * What a language-exchange profile says about languages, as data with no
 * words: codes and levels. The screens name them (`languageLabel` in the
 * component), and the course's own variety is named by the term the
 * dictionaries already use for it (`languages.items[<course>].name`), never
 * by a spelling written here.
 *
 * Pure.
 */

/** The course this deployment teaches, as a language a person can speak or learn. */
export const COURSE_LANG = ACTIVE_COURSE.id;

/**
 * The languages a profile may name. The course first, then the national
 * languages, then the languages most spoken by people who moved to
 * Switzerland. A closed list: a free-text field would be a place to write a
 * phone number.
 */
export const LANGS = [COURSE_LANG, "de", "fr", "it", "rm", "en", "es", "pt", "tr", "sq", "sr", "hr", "uk", "ru", "pl", "ar", "ta", "zh", "nl"] as const;
export type Lang = (typeof LANGS)[number];

export const isLang = (value: unknown): value is Lang => typeof value === "string" && (LANGS as readonly string[]).includes(value);

/** How well somebody speaks a language they offer. */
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

export function parseLearned(raw: unknown): Learned[] {
  if (!Array.isArray(raw)) return [];
  const out: Learned[] = [];
  for (const item of raw) {
    const { lang, level } = (item ?? {}) as Record<string, unknown>;
    if (!isLang(lang) || out.some((s) => s.lang === lang)) continue;
    out.push({ lang, level: level === 2 || level === 3 ? level : 1 });
    if (out.length === MAX_LANGS) break;
  }
  return out;
}

/** The picture a profile shows: an emoji from this list. v1 takes no uploads. */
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
