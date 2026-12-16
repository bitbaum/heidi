import { DOMAINS } from "../../situations/display.ts";
import { ASKED_ITEMS, PACK_ITEMS } from "../practice/published.ts";
import { DEFAULT_POOL, type Pool } from "../practice/pool.ts";
import { ALL, type Scope } from "../practice/scope.ts";
import type { PracticeItem } from "../practice/types.ts";
import { isPlayable, type PlayItem } from "./questions.ts";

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
 * SERVER-SIDE ONLY: it reads the packs.
 */
export type Subject = { kind: "all" } | { kind: "area"; id: string } | { kind: "scene"; id: string };

export const EVERYTHING: Subject = { kind: "all" };

/** The subject a string names, or null for one this course does not have. */
export function parseSubject(raw: unknown): Subject | null {
  if (raw === undefined || raw === null || raw === "" || raw === "all") return EVERYTHING;
  if (typeof raw !== "string") return null;
  const [kind, id] = raw.split(":", 2);
  if (kind === "area" && DOMAINS.some((d) => d.id === id)) return { kind: "area", id: id! };
  if (kind === "scene" && DOMAINS.some((d) => d.scenes.some((s) => s.id === id))) return { kind: "scene", id: id! };
  return null;
}

export function subjectKey(subject: Subject): string {
  return subject.kind === "all" ? "all" : `${subject.kind}:${subject.id}`;
}

/** The practice scope a subject is. */
export function scopeOf(subject: Subject): Scope {
  if (subject.kind === "all") return ALL;
  if (subject.kind === "scene") return { kind: "scene", id: subject.id };
  // An area is the practice page's own area scope, so a round on «care» asks what «Bis es sitzt» on care asks.
  return DOMAINS.some((d) => d.id === subject.id) ? { kind: "module", id: subject.id } : ALL;
}

/**
 * The subject a practice sitting's scope is, for «challenge somebody» at its
 * end: a scene stays a scene; anything a challenge cannot be about (a grammar
 * topic, a word list) is everything, which still has questions.
 */
export function subjectOfScope(scope: Scope): Subject {
  if (scope.kind === "scene") return parseSubject(`scene:${scope.id}`) ?? EVERYTHING;
  if (scope.kind === "module") return parseSubject(`area:${scope.id}`) ?? EVERYTHING;
  return EVERYTHING;
}

/** The questions a subject can ask together. */
export function playablePool(subject: Subject, items: readonly PracticeItem[] = ASKED_ITEMS, pool: Pick<Pool, "sittingPool"> = DEFAULT_POOL): PlayItem[] {
  // No «Stimmt das?» in a game: two buttons are a coin toss in a race, and
  // the game has no «tap the wrong word» step that makes the claim teach.
  return pool.sittingPool(scopeOf(subject), items).filter((item) => item.kind !== "verify" && isPlayable(item));
}

/** Every playable question, by id: how a stored round finds its questions again. */
let byId: Map<string, PlayItem> | null = null;
export function playItem(id: string): PlayItem | undefined {
  byId ??= new Map(PACK_ITEMS.filter(isPlayable).map((item) => [item.id, item]));
  return byId.get(id);
}

/**
 * What a host or a challenger can pick from: everything, each area, each
 * situation, each with enough questions for `size`. Ids only; the page names
 * them from the dictionary, as everywhere else.
 */
export function subjectChoices(size: number): { areas: string[]; scenes: { id: string; area: string }[] } {
  const enough = (subject: Subject) => playablePool(subject).length >= size;
  return {
    areas: DOMAINS.filter((d) => enough({ kind: "area", id: d.id })).map((d) => d.id),
    scenes: DOMAINS.flatMap((d) => d.scenes.filter((s) => enough({ kind: "scene", id: s.id })).map((s) => ({ id: s.id, area: d.id }))),
  };
}
