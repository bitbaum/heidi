import type { LearningPath } from "./path.ts";
import type { CourseId } from "../../course/registry.ts";
import type { ProfileRecord } from "../profile/profile.ts";
import { withoutUnused } from "../made/made.ts";

/**
 * A LEARNER'S OWN PATH: a name in their words and situations of the course in
 * their order. Kept in the profile of that course, so it travels with the
 * account like every other answer. The planner treats it like a path of the
 * course, except that nobody reorders it: the order is the learner's.
 */
export type OwnPath = {
  /** `own-` and a stamp: never the id of a path a course has. */
  id: string;
  title: string;
  lessons: string[];
  at: string;
};

export const OWN_PATHS_MAX = 6;
export const OWN_LESSONS_MAX = 14;
export const OWN_TITLE_MAX = 60;

const ID = /^own-[a-z0-9]{1,24}$/;
const SCENE = /^[a-z][a-z0-9-]{0,63}$/;

export const isOwnPath = (id: string | undefined): boolean => id !== undefined && ID.test(id);

/** One line, bounded; null when nothing is left. */
export function cleanPathTitle(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= OWN_TITLE_MAX) return text || null;
  // Cut at a word, not inside one.
  const cut = text.slice(0, OWN_TITLE_MAX - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 20 ? cut.lastIndexOf(" ") : cut.length).trimEnd()}…`;
}

export function decodeOwnPaths(value: unknown): OwnPath[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const out: OwnPath[] = [];
  for (const row of value) {
    const { id, title, lessons, at } = (row ?? {}) as Record<string, unknown>;
    const name = cleanPathTitle(title);
    if (typeof id !== "string" || !ID.test(id) || !name || !Array.isArray(lessons) || typeof at !== "string" || Number.isNaN(Date.parse(at)) || out.some((p) => p.id === id)) continue;
    const kept = [...new Set(lessons.filter((l): l is string => typeof l === "string" && SCENE.test(l)))].slice(0, OWN_LESSONS_MAX);
    if (kept.length > 0) out.push({ id, title: name, lessons: kept, at });
  }
  return out.length > 0 ? out.slice(0, OWN_PATHS_MAX) : undefined;
}

export function newOwnPathId(now: Date = new Date()): string {
  return `own-${now.getTime().toString(36)}`;
}

/** Saved and chosen: a path somebody just made is the one they want to be on. The newest come first; past the limit the oldest goes. */
export function withOwnPath(record: ProfileRecord | null, path: Omit<OwnPath, "at">, now: Date = new Date()): ProfileRecord {
  const at = now.toISOString();
  const [clean] = decodeOwnPaths([{ ...path, at }]) ?? [];
  if (!clean) return { ...record, at };
  const others = (record?.ownPaths ?? []).filter((p) => p.id !== clean.id);
  return { ...record, ownPaths: [clean, ...others].slice(0, OWN_PATHS_MAX), guidedPath: clean.id, at };
}

export function withoutOwnPath(record: ProfileRecord | null, id: string, now: Date = new Date()): ProfileRecord {
  const next: ProfileRecord = { ...record, at: now.toISOString() };
  const left = (record?.ownPaths ?? []).filter((p) => p.id !== id);
  if (left.length > 0) next.ownPaths = left;
  else delete next.ownPaths;
  if (next.guidedPath === id) delete next.guidedPath;
  // The conversations written for it go with it.
  return withoutUnused(next);
}

/** An own path as the planner takes one, with the situations this course still has; null when none is left. */
export function asLearningPath(path: OwnPath, course: CourseId, known: (scene: string) => boolean): LearningPath | null {
  const lessons = path.lessons.filter(known);
  // The learner's words, in whatever language they wrote them: shown as they are, marked as no language.
  return lessons.length > 0 ? { id: path.id, course, title: { de: path.title, en: path.title }, reasons: [], lessons } : null;
}

/** A lesson one place up or down; the same list at an end. */
export function moved(lessons: readonly string[], id: string, by: -1 | 1): string[] {
  const from = lessons.indexOf(id);
  const to = from + by;
  if (from === -1 || to < 0 || to >= lessons.length) return [...lessons];
  const next = [...lessons];
  next.splice(from, 1);
  next.splice(to, 0, id);
  return next;
}

/** The path a learner made and is on, with its situations by name; undefined when they are on a course's path. For the screens that only name lessons. */
export function ownPathOf(record: Pick<ProfileRecord, "ownPaths" | "guidedPath"> | null | undefined, titles: Readonly<Record<string, string>>): { id: string; title: string; lessons: { id: string; title: string }[] } | undefined {
  const made = record?.ownPaths?.find((p) => p.id === record.guidedPath);
  const lessons = made?.lessons.flatMap((id) => (Object.hasOwn(titles, id) ? [{ id, title: titles[id]! }] : [])) ?? [];
  return made && lessons.length > 0 ? { id: made.id, title: made.title, lessons } : undefined;
}
