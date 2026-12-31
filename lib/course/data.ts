import { ACTIVE_COURSE, COURSES, type Course, type CourseId } from "./registry.ts";
import { packOf } from "../variety/active.ts";
import type { VarietyPack } from "../variety/pack.ts";
import { displayFor, type DisplayVariety } from "../variety/display.ts";
import { situationsFor } from "../situations/active.ts";
import type { SituationPack } from "../situations/pack.ts";
import { domainsFor, scenesFor, type DisplayDomain, type DisplayScene } from "../situations/display.ts";
import { ASKED_ITEMS, CHECKS, LISTENING, PACK_ITEMS, SAY_ITEMS, publishedBank, type CourseBank } from "../domain/practice/published.ts";
import { OUTLINES, RUN_SCENES, runScenesOf } from "../domain/situations/scenes.ts";
import { outlineOf, type RunScene, type SceneOutline } from "../domain/situations/scene.ts";
import { guidedFor, type Guided } from "../variety/guided.ts";
import { VARIETY } from "../variety/active.ts";
import { DEFAULT_POOL, poolOf, type Pool } from "../domain/practice/pool.ts";
import { inPack } from "../variety/scope.ts";
import { standardInScope } from "../domain/questions/bank.ts";
import { DEFAULT_MASTERY, masteryOf, type Mastery } from "../domain/mastery/subjects.ts";
import { DEFAULT_SHELF, shelfOf, type Shelf } from "../domain/reading/shelf.ts";
import { multiCourse, selectableCourses } from "./choice.ts";
import { preparedCourse } from "./prepared.ts";

/**
 * ONE COURSE'S DATA, BUILT WHEN FIRST ASKED FOR (A06, scale audit step 4).
 *
 * Today a build serves one course: `ACTIVE_COURSE`, and module-level
 * constants built from it once (`VARIETY`, `DISPLAY`, `SITUATIONS`, …). A
 * request in another course needs that course's own. This registry builds a
 * course's data from its pack the first time it is asked for and keeps it;
 * the module-level constants stay as the default course's aliases, so
 * nothing changes while `HEIDI_MULTI_COURSE` is off.
 *
 * WHAT IS HERE: the pack, its situations, the page-safe projection
 * (`displayOf`), and — built only when first read, because a bank takes
 * seconds — the practice bank with its checks, the situations as a page sees
 * them, the guided runs and their outlines, and the guided paths. The modules
 * below them read the pack in scope (`variety/scope.ts`), so another course's
 * bank is built in its own pack's scope and holds none of the default's.
 * For the build's own course every field IS the module-level alias, so
 * reading it here or there is the same object.
 *
 * Server-side only: `pack` is the full pack, which a client bundle must never
 * import (`variety/display.test.ts`). Hand a client `display` only.
 */
export type CourseData = {
  course: Course;
  pack: VarietyPack;
  situations: readonly SituationPack[];
  display: DisplayVariety;
  /** The practice bank, its sector checks and the listening check (`practice/published.ts`). Lazy. */
  readonly bank: CourseBank;
  /** The situations as a page may see them (`situations/display.ts`). Lazy. */
  readonly domains: readonly DisplayDomain[];
  readonly scenes: readonly DisplayScene[];
  /** Every scene ready for a guided run, and what progress counts against (`domain/situations/scenes.ts`). Lazy. */
  readonly runScenes: readonly RunScene[];
  readonly outlines: readonly SceneOutline[];
  /** The pools a sitting draws on, what can be practised, the catalogue (`practice/pool.ts`). Lazy. */
  readonly pool: Pool;
  /** Its mastery subjects and plans (`mastery/subjects.ts`). Lazy. */
  readonly mastery: Mastery;
  /** The course's guided paths (`variety/guided.ts`): none for a course without any. */
  readonly guided: Guided;
  /** Its reading shelf, through the gate (`reading/shelf.ts`). Lazy. */
  readonly reading: Shelf;
};

/** One scene of a course by id, or undefined so a route can answer 404. */
export function courseRunScene(data: CourseData, id: string): RunScene | undefined {
  return data.runScenes.find((scene) => scene.id === id);
}

/** A field built the first time it is read, then kept on the object. */
function lazy<T extends object, K extends string, V>(target: T, key: K, build: () => V): asserts target is T & Record<K, V> {
  Object.defineProperty(target, key, {
    enumerable: true,
    configurable: true,
    get() {
      const value = build();
      Object.defineProperty(target, key, { value, enumerable: true, writable: false });
      return value;
    },
  });
}

/**
 * One entry per course a request has asked for, for the life of the
 * process: a course nobody asks for is never built, and a course asked for
 * twice is built once. Its heavy fields are built only when read (`lazy`).
 */
const built = new Map<CourseId, CourseData>();

/** The courses this process holds data for, in the order first asked: what the memo holds, for a test or a health check. */
export function coursesBuilt(): readonly CourseId[] {
  return [...built.keys()];
}

export function courseData(id: CourseId): CourseData {
  const known = built.get(id);
  if (known) return known;
  const course = COURSES.find((c) => c.id === id);
  if (!course) throw new Error(`no course ${id} in the registry`);
  const pack = packOf(course);
  const own = pack === VARIETY;
  const base = { course, pack, situations: situationsFor(pack), display: displayFor(course) };
  const bank = (): CourseBank =>
    own ? { items: PACK_ITEMS, checks: CHECKS, listening: LISTENING, asked: ASKED_ITEMS, say: SAY_ITEMS } : publishedBank(course, pack, base.situations);
  lazy(base, "bank", bank);
  lazy(base, "domains", () => domainsFor(course));
  lazy(base, "scenes", () => scenesFor(course));
  lazy(base, "runScenes", () => (own ? RUN_SCENES : (base.bank, preparedCourse(id)?.runScenes) ?? runScenesOf(pack, base.scenes, base.bank.asked)));
  lazy(base, "outlines", () => (own ? OUTLINES : base.runScenes.map(outlineOf)));
  lazy(base, "guided", () => guidedFor(pack));
  lazy(base, "pool", () =>
    own
      ? DEFAULT_POOL
      : poolOf({
          asked: base.bank.asked,
          scenes: base.scenes,
          domains: base.domains,
          topics: base.display.grammar,
          askedAlone: inPack(pack, () => standardInScope()).askedAlone,
        }),
  );
  lazy(base, "mastery", () =>
    own ? DEFAULT_MASTERY : masteryOf({ vocabulary: pack.vocabulary, sittingPool: base.pool.sittingPool, runScene: (sid) => base.runScenes.find((scene) => scene.id === sid) }),
  );
  lazy(base, "reading", () => (own ? DEFAULT_SHELF : inPack(pack, () => shelfOf(pack, base.situations, base.bank.asked, base.runScenes, course.entry))));
  const data: CourseData = base;
  built.set(id, data);
  return data;
}

/**
 * The data of the course a stored record names (a challenge, a live round),
 * when this deployment serves that course (`selectableCourses`), else null.
 * A record is read in its own course, not the reader's; one made in a course
 * that is no longer served reads as gone rather than in another's bank. With
 * `HEIDI_MULTI_COURSE` off only the deployment's own course is served, as
 * before courses could be chosen.
 */
export function servedCourseData(id: string, multi = multiCourse()): CourseData | null {
  return selectableCourses(multi).some((course) => course.id === id) ? courseData(id) : null;
}

/**
 * The deployment's own course's data, for what a BUILD makes before any
 * request exists: `generateStaticParams`, the sitemap. Never for rendering a
 * request, which is in the learner's course (`pageCourseData`).
 */
export function defaultCourseData(): CourseData {
  return courseData(ACTIVE_COURSE.id);
}
