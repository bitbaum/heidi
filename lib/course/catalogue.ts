import { COURSES, offered, type CourseId, type EntryMode } from "./registry.ts";

/**
 * Every course Heidi means to teach, including those nobody can enrol in yet.
 *
 * `registry.ts` holds only courses a deployment can serve: a course there
 * must have its variety pack shipped, or the build fails. This file is the
 * roadmap around it, so a planned course has a permanent id, a pack tag and
 * an entry mode before any content is written, and the back office can show
 * how far each one is (`readiness.ts`, counted from the repo, never declared).
 *
 * THE ORDER IS THE STRATEGY'S (`docs/plumbing-architecture.md` §2, and
 * `docs/product/b2b-strategy.md`): the same care and hospital situations,
 * in every national language, because the same problem is in every language
 * region. A resident with dementia may keep the first language longest
 * [the owner's observation; to be sourced before any sales text uses it].
 */

export type CourseStatus =
  /** In `COURSES`: a deployment can serve it. */
  | "live"
  /** Content is being written. */
  | "building"
  /** An id and a plan, no content yet. */
  | "planned";

export type CatalogueCourse = {
  /** Permanent once used: the same rules as a `registry.ts` id. */
  id: CourseId;
  /** BCP 47 tag of the variety pack it will teach. */
  pack: string;
  entry: EntryMode;
  /** In English, for the owner and the docs; the site reads the pack's own name. */
  name: string;
  /** Where it is spoken, as the owner says it. */
  region: string;
  status: CourseStatus;
  /** What must be decided before content is written. Empty when nothing is open. */
  open: readonly string[];
};

export const CATALOGUE: readonly CatalogueCourse[] = [
  { id: "gsw-zh", pack: "gsw-u-sd-chzh", entry: "sibling", name: "Zurich German", region: "Canton of Zurich", status: "live", open: [] },
  {
    id: "de-ch",
    pack: "de-CH",
    entry: "zero",
    name: "Swiss Standard German",
    region: "German-speaking Switzerland",
    status: "building",
    // A1 to B1, the fide test's range (decided 2026-12-16 with the first sixteen scenes); a native reading is what remains, and that is review, not a decision.
    open: [],
  },
  {
    id: "it-ch",
    pack: "it-CH",
    entry: "zero",
    name: "Swiss Italian",
    region: "Ticino and Italian-speaking Graubünden",
    status: "building",
    // Decided 2026-12-16: Standard Italian as used in Ticino and Italian-speaking Graubünden, the Swiss words marked, no dialect lines (`lib/variety/packs/it-ch.ts`).
    open: ["Which CEFR levels the first release covers", "A speaker from Ticino to read the lines"],
  },
  {
    id: "fr-ch",
    pack: "fr-CH",
    entry: "zero",
    name: "Swiss French",
    region: "Romandie",
    status: "building",
    open: ["Which care employers in Romandie to ask first", "Who from Romandie reads the lines first (no line is native-reviewed yet)"],
  },
  {
    id: "rm",
    pack: "rm",
    entry: "zero",
    name: "Romansh",
    region: "Romansh-speaking Graubünden",
    status: "building",
    open: [
      "Decided 2026-12-16: the first course teaches Rumantsch Grischun, the written standard the canton answers in (OLing art. 7) and the Pledari Grond records (`lib/variety/packs/rm.ts`). Open: a course per regional idiom (Sursilvan, Sutsilvan, Surmiran, Puter, Vallader), since neighbours speak one and schools teach in one",
      "A Romansh speaker reads every line before the course is offered (none has yet)",
    ],
  },
  // Added 2026-12-24 (owner): the language most teams here share when they share no other.
  { id: "en", pack: "en", entry: "zero", name: "English", region: "Everywhere in Switzerland, at work above all", status: "building", open: [] },
];

export function catalogueCourse(id: unknown): CatalogueCourse | undefined {
  return CATALOGUE.find((c) => c.id === id);
}

/** Live means learners are offered it: in `COURSES` and not `building` there. */
export function statusOf(course: CatalogueCourse): CourseStatus {
  const registered = COURSES.find((c) => c.id === course.id);
  if (registered) return offered(registered) ? "live" : "building";
  return course.status === "live" ? "planned" : course.status;
}
