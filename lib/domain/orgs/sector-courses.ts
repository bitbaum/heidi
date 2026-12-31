import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE, COURSES, courseById, offered, type Course, type CourseId, type EntryMode } from "../../course/registry.ts";
import { SECTORS, type Sector } from "../../config/sectors.ts";
import { loadGlosses } from "../../variety/packs/glosses/index.ts";
import { industryScenes } from "../../situations/industries/index.ts";

/**
 * WHAT A SECTOR CAN TRAIN IN, per open course, counted from the course itself.
 *
 * The organisation pages sold one language while three were open (2026-12-24).
 * Nothing here is typed: a course that opens appears once its scenes are named
 * in `Sector.courseScenes`, and a course that has none for a sector is not
 * offered to it.
 */
export type SectorCourse = { course: CourseId; entry: EntryMode; situations: number; lines: number; check: boolean; first: string };

/**
 * The situations a sector has in a course: the ones named for it by hand
 * (`Sector.scenes` for the build's own course), then every one of its
 * industries' the course has lines for. The second half needs no list, so an
 * industry with a new situation offers it to its employers in every language
 * at once.
 */
export function sceneIdsOf(sector: Sector, course: CourseId): readonly string[] {
  const named = course === ACTIVE_COURSE.id ? sector.scenes : (sector.courseScenes[course] ?? []);
  if (!sector.industries?.length) return named;
  const has = new Set(courseData(course).situations.flatMap((pack) => pack.situations).map((scene) => scene.id));
  return [...new Set([...named, ...sector.industries.flatMap(industryScenes).filter((id) => has.has(id))])];
}

export function sectorCourses(sector: Sector): SectorCourse[] {
  return COURSES.filter(offered).flatMap((course) => {
    const data = courseData(course.id);
    const scenes = new Map(data.situations.flatMap((pack) => pack.situations).map((scene) => [scene.id, scene]));
    const found = sceneIdsOf(sector, course.id).flatMap((id) => scenes.get(id) ?? []);
    if (!found[0]) return [];
    return [
      {
        course: course.id,
        entry: course.entry,
        situations: found.length,
        lines: found.reduce((sum, scene) => sum + scene.phrases.length, 0),
        check: data.bank.checks.has(sector.id),
        first: found[0].id,
      },
    ];
  });
}

/** The courses at least one sector has scenes in: what the hub may name. */
export function organisationCourses(): Course[] {
  const named = (id: CourseId) => SECTORS.some((sector) => sceneIdsOf(sector, id).length > 0);
  return COURSES.filter((course) => offered(course) && named(course.id)).map((course) => courseById(course.id)!);
}

/**
 * One line people will hear, per open course, from a different situation each
 * time: a bank reads its languages, not six lines of dialect. The meaning is
 * in the reader's language, or left out where the course has none in it or
 * is itself in it.
 */
export async function sectorSamples(sector: Sector, reader: string): Promise<{ course: Course; line: string; meaning?: string }[]> {
  const rows = await Promise.all(
    sectorCourses(sector).map(async ({ course: id }, at) => {
      const course = courseById(id)!;
      const scenes = new Map(courseData(id).situations.flatMap((pack) => pack.situations).map((scene) => [scene.id, scene]));
      const own = sector.industries?.flatMap(industryScenes) ?? [];
      const ids = sceneIdsOf(sector, id).filter((sceneId) => scenes.has(sceneId));
      const mine = ids.filter((sceneId) => own.includes(sceneId));
      const list = mine.length > 0 ? mine : ids;
      const heard = scenes.get(list[at % list.length]!)!.phrases.filter((phrase) => phrase.direction === "hear");
      // The second line: the first of a conversation is a greeting.
      const line = heard[1] ?? heard[0];
      if (!line) return [];
      const same = course.pack.split("-")[0] === reader;
      const meaning = same ? undefined : course.bridge === reader ? line.bridge : (await loadGlosses(id, reader))?.phrases[line.bridge];
      return [{ course, line: line.target, ...(meaning ? { meaning } : {}) }];
    }),
  );
  return rows.flat();
}
