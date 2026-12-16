import type { Dictionary } from "./dictionaries/de.ts";
import type { Locale } from "./locales.ts";

/**
 * A COURSE'S OWN INTERFACE WORDS, over the shared dictionary (A06).
 *
 * The seven dictionaries were written for the Zurich course, and most of what
 * they say holds for every course once `{variety}` is filled in. Some of it
 * does not: «In German» above an English meaning, «no machine can judge how
 * dialect sounds» under a Swiss French line, «Every line is machine-checked
 * against forms from other dialects» on a Romansh scene, a footer that says
 * «Canton of Zürich» and three Zurich German lines as the chat's examples
 * (all walked on 2026-12-16). Those few entries are the course's to say, so a
 * course may replace them, in every interface language, and nothing else.
 *
 * WHAT A COURSE MAY REPLACE. An entry the shared dictionary has, with a value
 * of the same shape: a string for a string, a list for a list (a list is
 * replaced whole). It cannot add a key, and an entry it replaces in one
 * language it replaces in all seven (`course-interface.test.ts`), so no
 * reader falls back to the Zurich sentence in their language alone.
 *
 * The words themselves are data and live with the packs
 * (`variety/packs/interface/`); this file only knows how to lay them over.
 */
export type InterfaceWords = DeepPartial<Dictionary>;

type DeepPartial<T> = T extends readonly unknown[] ? T : T extends object ? { readonly [K in keyof T]?: DeepPartial<T[K]> } : T;

/** One course's replacements, by interface language. */
export type CourseInterface = Readonly<Partial<Record<Locale, InterfaceWords>>>;

const plain = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;

/**
 * `base` with `own` laid over it: objects merged key by key, anything else
 * (a string, a list) replaced. A part `own` does not touch comes back as the
 * SAME object, so dictionaries that share a part keep sharing it.
 */
export function overlay<T>(base: T, own: unknown): T {
  if (!plain(own) || !plain(base)) return (own === undefined ? base : own) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(own)) out[key] = overlay(base[key], value);
  return out as T;
}

/**
 * Every leaf of `own` as a dotted path, with what is wrong with it against
 * `base`: absent there, or of another shape. Empty when `own` only replaces.
 */
export function overlayFaults(base: unknown, own: unknown, at = ""): string[] {
  if (!plain(own)) {
    const shape = (v: unknown) => (Array.isArray(v) ? "array" : typeof v);
    return base === undefined ? [`${at}: not in the dictionary`] : shape(base) === shape(own) ? [] : [`${at}: ${shape(own)} for ${shape(base)}`];
  }
  if (!plain(base)) return [`${at}: not an object in the dictionary`];
  return Object.entries(own).flatMap(([key, value]) => overlayFaults(base[key], value, at ? `${at}.${key}` : key));
}

/** Every leaf path `own` replaces. */
export function overlayPaths(own: unknown, at = ""): string[] {
  if (!plain(own)) return [at];
  return Object.entries(own).flatMap(([key, value]) => overlayPaths(value, at ? `${at}.${key}` : key));
}
