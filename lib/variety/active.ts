/**
 * The variety this deployment teaches.
 *
 * This is the seam. Everything else in the app imports VARIETY from here and
 * asks it questions; nothing else names a language.
 *
 * WHICH variety is no longer written here: `lib/course/registry.ts` lists the
 * courses and names the active one, and a course names its pack by tag. This
 * file holds the packs the build ships and resolves the tag, so the registry
 * stays small enough for the browser and "which language is this?" is still
 * answered by reading two short files rather than a running process.
 *
 * Deliberately static imports and not an environment variable: the bundler
 * can tree-shake the packs nobody ships.
 */

import { ACTIVE_COURSE, type Course } from "../course/registry.ts";
import { currentCourse } from "../course/current.ts";
import type { VarietyPack } from "./pack.ts";
import { ZURICH_GERMAN } from "./packs/gsw-zh.ts";
import { SWISS_STANDARD_GERMAN } from "./packs/de-ch.ts";
import { SWISS_ITALIAN } from "./packs/it-ch.ts";
import { SWISS_FRENCH } from "./packs/fr-ch.ts";
import { ENGLISH } from "./packs/en.ts";
import { ROMANSH } from "./packs/rm.ts";

/** Every pack a course in the registry may name. A test holds the two together. */
export const SHIPPED_PACKS: readonly VarietyPack[] = [ZURICH_GERMAN, SWISS_STANDARD_GERMAN, SWISS_ITALIAN, SWISS_FRENCH, ROMANSH, ENGLISH];

/** The pack a course teaches. Throws at module load for a course whose pack is not shipped. */
export function packOf(course: Course): VarietyPack {
  const pack = SHIPPED_PACKS.find((p) => p.tag === course.pack);
  if (!pack) throw new Error(`course ${course.id} names the pack ${course.pack}, which this build does not ship`);
  return pack;
}

/**
 * The deployment's course on the server; in the browser, the course the page
 * was rendered in (`course/current.ts`), which differs only with
 * `HEIDI_MULTI_COURSE` on. A server page in another course reads that
 * course's data from `courseData` (`course/data.ts`), never from here.
 */
export const COURSE: Course = typeof document === "undefined" ? ACTIVE_COURSE : currentCourse();

export const VARIETY: VarietyPack = packOf(COURSE);
