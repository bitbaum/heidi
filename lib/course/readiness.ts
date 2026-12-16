import { ladderPacksFor } from "../lexicon/active.ts";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { SHIPPED_PACKS } from "../variety/active.ts";
import { DEFAULT_COURSE } from "./registry.ts";
import { CATALOGUE, statusOf, type CatalogueCourse, type CourseStatus } from "./catalogue.ts";

/**
 * How far each catalogue course is, COUNTED from what the repo ships.
 *
 * SITUATIONS ARE BLUEPRINTS. A situation's id (`handover`, `pain`,
 * `night-check`) names a moment, not a language, and its title and help come
 * from the site's own dictionaries keyed by that id. So a French care pack
 * that writes lines for `handover` reuses the title, the page and the
 * practice around it. The blueprint set is every id the first course's
 * packs have (`DEFAULT_COURSE`, the moments every course is measured
 * against); a course's coverage is how many of them it has lines for. A
 * course may also have scenes of its own that no other course has (the
 * Romansh «first-steps»): those are listed after the blueprints, all had.
 *
 * Server only: it imports every pack.
 */

export type Readiness = {
  course: CatalogueCourse;
  status: CourseStatus;
  /** Its variety pack is in the build. */
  pack: boolean;
  /** Situations with lines in its variety, of all blueprints, per domain. */
  situations: { domain: string; have: number; of: number; missing: string[] }[];
  /** Register ladders in its language. */
  ladders: number;
};

/** Every situation id per domain of the first course: what a new course can write lines for. */
export function blueprints(): Map<string, Set<string>> {
  const byDomain = new Map<string, Set<string>>();
  for (const pack of ALL_SITUATION_PACKS.filter((p) => p.variety === DEFAULT_COURSE.pack)) {
    const ids = byDomain.get(pack.id) ?? new Set<string>();
    for (const s of pack.situations) ids.add(s.id);
    byDomain.set(pack.id, ids);
  }
  return byDomain;
}

/** `fr-CH` → `fr`: ladders are written per language, shared by its varieties. */
const language = (tag: string) => tag.split("-")[0]!.toLowerCase();

export function readiness(): Readiness[] {
  const all = blueprints();
  return CATALOGUE.map((course) => {
    const own = ALL_SITUATION_PACKS.filter((p) => p.variety === course.pack);
    const situations = [...all].map(([domain, ids]) => {
      const have = new Set(own.filter((p) => p.id === domain).flatMap((p) => p.situations.map((s) => s.id)));
      return { domain, have: [...ids].filter((id) => have.has(id)).length, of: ids.size, missing: [...ids].filter((id) => !have.has(id)) };
    });
    // Scenes of its own, in no blueprint: counted as had, never as missing.
    for (const pack of own) {
      const extra = pack.situations.filter((s) => !all.get(pack.id)?.has(s.id)).length;
      if (extra > 0 && !all.has(pack.id)) situations.push({ domain: pack.id, have: extra, of: extra, missing: [] });
    }
    const ladders = (course.pack === language(course.pack) ? ladderPacksFor(course.pack) : [...ladderPacksFor(course.pack), ...ladderPacksFor(language(course.pack))])
      .reduce((n, p) => n + p.ladders.length, 0);
    return { course, status: statusOf(course), pack: SHIPPED_PACKS.some((p) => p.tag === course.pack), situations, ladders };
  });
}
