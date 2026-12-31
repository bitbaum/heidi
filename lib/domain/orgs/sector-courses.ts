import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE, COURSES, courseById, offered, type Course, type CourseId, type EntryMode } from "../../course/registry.ts";
import { SECTORS, type Sector } from "../../config/sectors.ts";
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
