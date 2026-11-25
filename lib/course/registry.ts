/**
 * The courses this product holds — the one list.
 *
 * A COURSE is a taught variety, explained in the learner's language. The
 * variety pack (`lib/variety/packs/`) says what the language IS; the course
 * says that somebody can enrol in it, under which stable id their progress is
 * kept, and how a learner enters it:
 *
 *   `sibling`  from a language they already have that is close to it. The
 *              level of an item is how far it sits from that language.
 *   `zero`     from nothing. The level of an item is declared on the item.
 *
 * WHY THIS FILE IMPORTS NO PACK. It is read by the browser (every stored
 * record names its course) and a pack is thousands of lines of language data.
 * A course names its pack by tag; `lib/variety/active.ts` resolves the tag.
 *
 * AN ID IS PERMANENT. It is written into browser storage and database rows.
 * Renaming one orphans what was stored under it.
 */

/** Stable, lowercase, hyphenated. Never contains `/`: see `scopedId`. */
export type CourseId = string;

/** How a learner enters a course, which decides where an item's level comes from. */
export type EntryMode = "sibling" | "zero";

export type Course = {
  id: CourseId;
  /** The `tag` of the variety pack this course teaches. */
  pack: string;
  entry: EntryMode;
};

export const COURSES: readonly Course[] = [{ id: "gsw-zh", pack: "gsw-u-sd-chzh", entry: "sibling" }];

/**
 * The course every record stored before courses existed belongs to.
 *
 * Its ids and keys are written BARE (see `scopedId`), which is what keeps
 * every record a learner already has valid without rewriting one of them.
 * This never changes, whatever is added to `COURSES` and in whatever order.
 */
export const DEFAULT_COURSE: Course = COURSES[0]!;

/** The course this build serves. One today; the seam for choosing one later. */
export const ACTIVE_COURSE: Course = DEFAULT_COURSE;

export function courseById(id: unknown): Course | undefined {
  return typeof id === "string" ? COURSES.find((c) => c.id === id) : undefined;
}

/**
 * Which course a stored record belongs to, from what the record says.
 *
 * Three things were written over time and all three are read: nothing at all
 * (before courses: the default course), the TAG of the variety pack (what the
 * listening records and the shared question sets named until 2026-11-25), and
 * a course id (what everything writes now). A name this build does not know
 * is null: the record is somebody's, but not this course's.
 */
export function courseOfStored(value: unknown): CourseId | null {
  if (value === undefined || value === null || value === "") return DEFAULT_COURSE.id;
  if (typeof value !== "string") return null;
  return (courseById(value) ?? COURSES.find((c) => c.pack === value))?.id ?? null;
}

const SEPARATOR = "/";

/**
 * An id that is unique across courses.
 *
 * The default course's ids stay exactly as they were (`article:tram`), so
 * nothing stored before courses existed has to be rewritten. Every other
 * course's are prefixed (`fr-ch/article:tram`). `/` appears in no item id and
 * no course id; a test holds both.
 */
export function scopedId(course: Pick<Course, "id">, id: string): string {
  return course.id === DEFAULT_COURSE.id ? id : `${course.id}${SEPARATOR}${id}`;
}

/** The inverse of `scopedId`: which course an id belongs to, and its bare form. */
export function parseScopedId(scoped: string): { course: CourseId; id: string } {
  const at = scoped.indexOf(SEPARATOR);
  const prefix = at > 0 ? scoped.slice(0, at) : null;
  if (prefix !== null && prefix !== DEFAULT_COURSE.id && courseById(prefix)) {
    return { course: prefix, id: scoped.slice(at + 1) };
  }
  return { course: DEFAULT_COURSE.id, id: scoped };
}
