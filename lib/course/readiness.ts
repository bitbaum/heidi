import { ladderPacksFor } from "../lexicon/active.ts";
import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { SHIPPED_PACKS } from "../variety/active.ts";
import { CATALOGUE, statusOf, type CatalogueCourse, type CourseStatus } from "./catalogue.ts";
import { DEFAULT_COURSE } from "./registry.ts";

/** The reference curriculum: the default course's scenes. */
const DEFAULT_PACK = DEFAULT_COURSE.pack;

/**
 * How far each catalogue course is, COUNTED from what the repo ships.
 *
 * EACH COURSE'S SCENES ARE ITS OWN (A06, 2026-12-16). A course may reuse a
 * scene id of the default course (`handover`: the same moment, its title
 * read from the shared dictionaries unless the course gives its own,
 * `situations/titles.ts`) or write scenes of its own (`registration-office`).
 * Coverage is therefore counted against the DEFAULT course's scenes, the
 * reference curriculum: `missing` is a reference scene a course has no lines
 * for, and `own` the scenes it adds. A scene another course has and the
 * default course lacks is never a gap in the default course.
 *
 * Server only: it imports every pack.
 */

export type Readiness = {
  course: CatalogueCourse;
  status: CourseStatus;
  /** Its variety pack is in the build. */
  pack: boolean;
  /** Situations with lines in its variety, of all blueprints, per domain. */
  situations: { domain: string; have: number; of: number; missing: string[]; own: string[] }[];
  /** Register ladders in its language. */
  ladders: number;
};

/** Every situation id per domain in one variety (the default course's unless named): the reference a course's coverage is counted against. */
export function blueprints(variety: string = DEFAULT_PACK): Map<string, Set<string>> {
  const byDomain = new Map<string, Set<string>>();
  for (const pack of ALL_SITUATION_PACKS.filter((p) => p.variety === variety)) {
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
    const domains = [...new Set([...all.keys(), ...own.map((p) => p.id)])];
    const situations = domains.map((domain) => {
      const ids = all.get(domain) ?? new Set<string>();
      const have = new Set(own.filter((p) => p.id === domain).flatMap((p) => p.situations.map((s) => s.id)));
      // Scenes of its own, in no reference: counted as had, never as missing.
      const extra = [...have].filter((id) => !ids.has(id));
      return {
        domain,
        have: [...ids].filter((id) => have.has(id)).length + extra.length,
        of: ids.size + extra.length,
        missing: [...ids].filter((id) => !have.has(id)),
        own: extra,
      };
    });
    const ladders = (course.pack === language(course.pack) ? ladderPacksFor(course.pack) : [...ladderPacksFor(course.pack), ...ladderPacksFor(language(course.pack))])
      .reduce((n, p) => n + p.ladders.length, 0);
    return { course, status: statusOf(course), pack: SHIPPED_PACKS.some((p) => p.tag === course.pack), situations, ladders };
  });
}
