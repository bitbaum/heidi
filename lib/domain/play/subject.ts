import type { DisplayDomain } from "../../situations/display.ts";
import type { Pool } from "../practice/pool.ts";
import { ALL, type Scope } from "../practice/scope.ts";
import type { PracticeItem } from "../practice/types.ts";
import { isPlayable, type PlayItem } from "./questions.ts";
import { INTERESTS, type Interest } from "../../listening/interests.ts";
import type { CourseData } from "../../course/data.ts";
import { fieldsFor } from "../../variety/fields.ts";
import { MAX_SCOPE_SCENES, MAX_SCOPE_WORDS } from "../practice/scope.ts";

/**
 * What a challenge or a live round is about: everything, one area (care,
 * hospitals …: a situation pack), or one situation.
 *
 * The SAME scopes practice uses (`practice/scope.ts`): an area is the
 * `scenes` scope over that pack's situations, a situation the `scene` scope,
 * so the questions of «care» here are the questions of «care» in a sitting.
 * Stored as one short string — `all`, `area:care`, `scene:apero` — because
 * it is a column, and a URL parameter on the way in.
 *
 * EVERY FUNCTION HERE IS GIVEN ITS COURSE (A06): a challenge made in one
 * course is about that course's situations and asks that course's questions,
 * whatever course the deployment was built for. The page or route hands in
 * the request's course (`pageCourseData`, `routeCourse`); a stored challenge
 * or round is read in the course it names (`play/service.ts`).
 *
 * SERVER-SIDE ONLY: it reads the packs.
 */
export type Subject = { kind: "all" } | { kind: "area"; id: string } | { kind: "scene"; id: string } | { kind: "topic"; id: Interest };

export const EVERYTHING: Subject = { kind: "all" };

/**
 * What a game reads of its course: the situations a subject names, the bank
 * and pools its questions come from, the interest fields a topic is. All of
 * it is `CourseData`'s, so a page hands in `pageCourseData()` as it is.
 */
export type PlayCourse = Pick<CourseData, "pack" | "domains" | "bank" | "pool">;

/** The subject a string names, or null for one this course does not have. */
export function parseSubject(raw: unknown, domains: readonly DisplayDomain[]): Subject | null {
  if (raw === undefined || raw === null || raw === "" || raw === "all") return EVERYTHING;
  if (typeof raw !== "string") return null;
  const [kind, id] = raw.split(":", 2);
  if (kind === "area" && domains.some((d) => d.id === id)) return { kind: "area", id: id! };
  if (kind === "scene" && domains.some((d) => d.scenes.some((s) => s.id === id))) return { kind: "scene", id: id! };
  if (kind === "topic" && (INTERESTS as readonly string[]).includes(id ?? "")) return { kind: "topic", id: id as Interest };
  return null;
}

export function subjectKey(subject: Subject): string {
  return subject.kind === "all" ? "all" : `${subject.kind}:${subject.id}`;
}

/** The practice scope a subject is. */
export function scopeOf(subject: Subject, data: Pick<PlayCourse, "pack" | "domains">): Scope {
  if (subject.kind === "all") return ALL;
  if (subject.kind === "scene") return { kind: "scene", id: subject.id };
  if (subject.kind === "topic") return topicScope(subject.id, data);
  // An area is the practice page's own area scope, so a round on «care» asks what «Bis es sitzt» on care asks.
  return data.domains.some((d) => d.id === subject.id) ? { kind: "module", id: subject.id } : ALL;
}

/**
 * The subject a practice sitting's scope is, for «challenge somebody» at its
 * end: a scene stays a scene; anything a challenge cannot be about (a grammar
 * topic, a word list) is everything, which still has questions.
 */
export function subjectOfScope(scope: Scope, domains: readonly DisplayDomain[]): Subject {
  if (scope.kind === "scene") return parseSubject(`scene:${scope.id}`, domains) ?? EVERYTHING;
  if (scope.kind === "module") return parseSubject(`area:${scope.id}`, domains) ?? EVERYTHING;
  return EVERYTHING;
}

/**
 * CHALLENGE BY TOPIC (I05): football, food, work, family … — the interests
 * a learner picks in their profile (`listening/interests.ts`).
 *
 * A topic is what the COURSE says belongs to it, never a list written here:
 * the course pack's interest fields (`variety/fields.ts`, read through
 * `courseData`) name the scenes and the words of each interest. Its
 * questions are the course's own reviewed questions whose
 *   - scene is one of the field's scenes (with the words said in them, as a
 *     scene sitting has: `pool.sittingPool`),
 *   - word is one of the field's words, or
 *   - Swiss-convention topic is the interest itself (a course whose pack
 *     files its Swiss words by topic: work, food …).
 * So a topic asks exactly what the course's sittings on those scenes and
 * words ask, with the same standard: one tap, marked by the pack, explained.
 * A course with no field for an interest has no questions on it, and the
 * choice is not offered (`subjectChoices`).
 */
function fieldOf(id: Interest, data: Pick<PlayCourse, "pack">): { scenes: readonly string[]; words: readonly string[] } {
  return fieldsFor(data.pack)[id] ?? { scenes: [], words: [] };
}

/** The practice scope nearest a topic, for «keep practising on your own»: its scenes, else everything. */
export function topicScope(id: Interest, data: Pick<PlayCourse, "pack">): Scope {
  const scenes = fieldOf(id, data).scenes.slice(0, MAX_SCOPE_SCENES);
  if (scenes.length === 0) return ALL;
  return scenes.length === 1 ? { kind: "scene", id: scenes[0]! } : { kind: "scenes", id: scenes.join(",") };
}

/** Every question of the course that belongs to a topic, in the pool's order, each once. */
export function topicItems(id: Interest, items: readonly PracticeItem[], pool: Pick<Pool, "sittingPool">, data: Pick<PlayCourse, "pack">): PracticeItem[] {
  const field = fieldOf(id, data);
  const found: PracticeItem[] = [];
  if (field.scenes.length > 0) found.push(...pool.sittingPool({ kind: "scenes", id: field.scenes.join(",") }, items));
  // A words scope holds MAX_SCOPE_WORDS words: a long field goes in pieces.
  for (let at = 0; at < field.words.length; at += MAX_SCOPE_WORDS) {
    found.push(...pool.sittingPool({ kind: "words", id: field.words.slice(at, at + MAX_SCOPE_WORDS).join(",") }, items));
  }
  found.push(...pool.sittingPool(ALL, items).filter((item) => item.source.kind === "convention" && item.source.topic === id));
  const seen = new Set<string>();
  return found.filter((item) => !seen.has(item.id) && Boolean(seen.add(item.id)));
}

/**
 * What is worked out once per course and kept: the packs do not change while
 * the server runs, a topic gathers over a thousand candidates, and every Play
 * page asks for the choices. Keyed by the course's data object, which
 * `courseData` builds once per course, so a course nobody plays holds nothing.
 */
type Known = { topics: Map<Interest, PlayItem[]>; choices: Map<number, Choices>; byId?: Map<string, PlayItem> };
const known = new WeakMap<object, Known>();

function knownOf(data: object): Known {
  let entry = known.get(data);
  if (!entry) known.set(data, (entry = { topics: new Map(), choices: new Map() }));
  return entry;
}

/** The questions a subject can ask together, in its course. */
export function playablePool(subject: Subject, data: PlayCourse): PlayItem[] {
  if (subject.kind !== "topic") return playable(data.pool.sittingPool(scopeOf(subject, data), data.bank.asked));
  const topics = knownOf(data).topics;
  let found = topics.get(subject.id);
  if (!found) topics.set(subject.id, (found = playable(topicItems(subject.id, data.bank.asked, data.pool, data))));
  return found;
}

function playable(asked: readonly PracticeItem[]): PlayItem[] {
  // No «Stimmt das?» in a game: two buttons are a coin toss in a race, and
  // the game has no «tap the wrong word» step that makes the claim teach.
  return asked.filter((item) => item.kind !== "verify" && isPlayable(item));
}

/** A playable question of the course, by id: how a stored round finds its questions again. */
export function playItem(id: string, data: Pick<PlayCourse, "bank">): PlayItem | undefined {
  const entry = knownOf(data);
  entry.byId ??= new Map(data.bank.items.filter(isPlayable).map((item) => [item.id, item]));
  return entry.byId.get(id);
}

/**
 * What a host or a challenger can pick from: everything, each area, each
 * situation, each with enough questions for `size`. Ids only; the page names
 * them from the dictionary, as everywhere else.
 */
type Choices = { areas: string[]; scenes: { id: string; area: string }[]; topics: Interest[] };

/**
 * The subjects of a course with at least `size` questions each. A topic the
 * course has no field for, or too few questions on, is not offered: the chip
 * would open a round that cannot be made.
 */
export function subjectChoices(size: number, data: PlayCourse): Choices {
  const choices = knownOf(data).choices;
  const cached = choices.get(size);
  if (cached) return cached;
  const enough = (subject: Subject) => playablePool(subject, data).length >= size;
  const made: Choices = {
    topics: INTERESTS.filter((id) => enough({ kind: "topic", id })),
    areas: data.domains.filter((d) => enough({ kind: "area", id: d.id })).map((d) => d.id),
    scenes: data.domains.flatMap((d) => d.scenes.filter((s) => enough({ kind: "scene", id: s.id })).map((s) => ({ id: s.id, area: d.id }))),
  };
  choices.set(size, made);
  return made;
}
