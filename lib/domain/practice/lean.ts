import type { Interest } from "../../listening/interests.ts";
import type { Reason } from "../profile/reasons.ts";
import { goalAhead, type Goal, type GoalKind, type Role, type WorkRole } from "../profile/goal.ts";
import type { PracticeItem } from "./types.ts";

/**
 * WHAT A ROUND LEANS TOWARD when it is free to choose.
 *
 * A round on everything (the dock with no page under it, a general review)
 * drew its new questions by need, level and freshness, and the learner's own
 * answers about themselves played no part: somebody who said «sport» and
 * «work» met the same new questions as anybody else. Reading, listening and
 * the Stammtisch already used the interests; a round did not.
 *
 * A LEAN IS A PREFERENCE, NEVER A FILTER. Among new questions equally urgent,
 * equally weak and equally on the learner's level, one that matches comes
 * first (`planSession`, `lean`). So:
 *
 *   - what is due for review is seated exactly as before: a lean never
 *     touches the reviews' order or their seats;
 *   - a round can never be emptied by a lean, because nothing is removed;
 *   - with nothing chosen, there is no lean, and the round is the old round.
 *
 * WHERE THE MATCH COMES FROM. Each course says which of its situations and
 * words belong to an interest (the pack's word fields, `variety/fields.ts`),
 * which situations serve a reason (`Situation.reasons`) and which guided
 * paths prepare for a goal (`LearningPath.goals`). This file turns those,
 * built per course on the server (`course/lean.ts`), and the learner's
 * answers into one map from scene and word to the answers that chose them.
 * It names no scene, no word and no language.
 *
 * THE ONE TABLE OF ITS OWN: `ROLE_LEAN`, which says what each kind of work
 * means in the closed lists every course already answers. Small on purpose,
 * and tested: a role brings the `work` reason, plus whatever is plainly
 * part of that work.
 */

/** Why an item matches: which of the learner's answers chose it. */
export type LeanTag = `interest:${Interest}` | `reason:${Reason}` | `role:${Role}` | `goal:${GoalKind}`;

export type LeanField = { scenes: readonly string[]; words: readonly string[] };

/** One course's answers to the closed lists, built on the server from its own data. */
export type LeanTable = {
  interests: Partial<Record<Interest, LeanField>>;
  reasons: Partial<Record<Reason, readonly string[]>>;
  /** The lessons (scenes) of the guided paths that prepare for each kind of goal. */
  goals: Partial<Record<GoalKind, readonly string[]>>;
  /** The situations of each industry (`situations/industries`). */
  roles?: Partial<Record<Role, readonly string[]>>;
};

export const NO_TABLE: LeanTable = { interests: {}, reasons: {}, goals: {} };

/**
 * What each kind of work means in the lists every course answers. A course
 * with no situations for a reason or an interest simply has nothing to lean
 * toward for it; nothing here is invented for a course.
 *
 *   care          the care situations, and work in general
 *   hospitality   work, and food (ordering, the bakery, the coffee break)
 *   office        work, and the workplace field (meetings, the phone)
 *   construction  work: no course has building-site situations yet
 *   health        the care situations, and work
 *   school        work, and children (pick-up, the playground)
 *   other         work
 */
export const ROLE_LEAN: Record<Role, { reasons: readonly Reason[]; interests: readonly Interest[] }> = {
  care: { reasons: ["care", "work"], interests: [] },
  hospitality: { reasons: ["work"], interests: ["food"] },
  office: { reasons: ["work"], interests: ["work"] },
  finance: { reasons: ["work"], interests: [] },
  tech: { reasons: ["work"], interests: [] },
  pharma: { reasons: ["work"], interests: [] },
  retail: { reasons: ["work"], interests: [] },
  logistics: { reasons: ["work"], interests: [] },
  public: { reasons: ["work"], interests: [] },
  construction: { reasons: ["work"], interests: [] },
  health: { reasons: ["care", "work"], interests: [] },
  school: { reasons: ["work"], interests: ["kids"] },
  other: { reasons: ["work"], interests: [] },
};

/** What the learner said, as far as a lean reads it. */
export type LeanLearner = {
  interests?: readonly Interest[];
  reasons?: readonly Reason[];
  role?: WorkRole | null;
  goal?: Goal | null;
};

export type Lean = {
  scenes: ReadonlyMap<string, readonly LeanTag[]>;
  words: ReadonlyMap<string, readonly LeanTag[]>;
  /** Every tag that has something behind it in this course, in the order they are named. */
  tags: readonly LeanTag[];
};

/**
 * The order tags are named in when two cover as much: the goal first (it has
 * a date), then the work, then what they need it for, then what they like.
 */
const RANK: Record<string, number> = { goal: 0, role: 1, reason: 2, interest: 3 };
export const tagRank = (tag: LeanTag) => RANK[tag.split(":")[0]!] ?? 9;

/** The map from scene and word to the answers that chose them; null when nothing was chosen. */
export function leanOf(table: LeanTable, learner: LeanLearner, now: Date): Lean | null {
  const scenes = new Map<string, LeanTag[]>();
  const words = new Map<string, LeanTag[]>();
  const tags: LeanTag[] = [];
  const add = (map: Map<string, LeanTag[]>, key: string, tag: LeanTag) => {
    const list = map.get(key) ?? [];
    if (!list.includes(tag)) list.push(tag);
    map.set(key, list);
  };
  const take = (tag: LeanTag, field: Partial<LeanField>) => {
    const s = field.scenes ?? [];
    const w = field.words ?? [];
    if (s.length === 0 && w.length === 0) return;
    if (!tags.includes(tag)) tags.push(tag);
    for (const id of s) add(scenes, id, tag);
    for (const word of w) add(words, word, tag);
  };

  const goal = learner.goal && goalAhead(learner.goal, now) ? learner.goal : null;
  if (goal) take(`goal:${goal.kind}`, { scenes: table.goals[goal.kind] ?? [] });
  const role = learner.role?.kind;
  if (role) {
    const means = ROLE_LEAN[role];
    // An industry with situations of its own leans toward those, not toward every situation at work.
    const own = table.roles?.[role] ?? [];
    take(`role:${role}`, own.length > 0 ? { scenes: own } : {
      scenes: [...means.reasons.flatMap((r) => table.reasons[r] ?? []), ...means.interests.flatMap((i) => table.interests[i]?.scenes ?? [])],
      words: means.interests.flatMap((i) => table.interests[i]?.words ?? []),
    });
  }
  for (const reason of learner.reasons ?? []) take(`reason:${reason}`, { scenes: table.reasons[reason] ?? [] });
  for (const interest of learner.interests ?? []) take(`interest:${interest}`, table.interests[interest] ?? {});

  if (tags.length === 0) return null;
  return { scenes, words, tags: [...tags].sort((a, b) => tagRank(a) - tagRank(b)) };
}

const NONE: readonly LeanTag[] = [];

/** The answers that chose this item: its scene's or its word's; none for anything else. */
export function leanTags(lean: Lean | null, item: PracticeItem): readonly LeanTag[] {
  if (!lean) return NONE;
  const source = item.source;
  if (source.kind === "situation") return lean.scenes.get(source.scene) ?? NONE;
  if (source.kind === "word") return lean.words.get(source.word) ?? NONE;
  return NONE;
}

/** 1 for an item the learner's answers chose, 0 otherwise: what `planSession` sorts on. */
export function leanScore(lean: Lean | null): ((item: PracticeItem) => number) | undefined {
  if (!lean) return undefined;
  return (item) => (leanTags(lean, item).length > 0 ? 1 : 0);
}

/**
 * The tags that can match anything in a sitting drawn from these scenes
 * (`null`: from everything). What a start button may name before the round
 * is planned: a tag with nothing in the scope is not named, so the line
 * cannot promise «sport» on a sitting of doctor's visits.
 */
export function tagsWithin(lean: Lean | null, scenes: readonly string[] | null): LeanTag[] {
  if (!lean) return [];
  if (scenes === null) return [...lean.tags];
  const inScope = new Set(scenes);
  const found = new Set<LeanTag>();
  for (const [scene, tags] of lean.scenes) if (inScope.has(scene)) for (const tag of tags) found.add(tag);
  return lean.tags.filter((tag) => found.has(tag));
}

/** What a lean reads from the stored profile. */
export function learnerOf(
  record: { interests?: readonly Interest[]; reasons?: readonly Reason[]; role?: WorkRole; goal?: Goal } | null | undefined,
): LeanLearner {
  return { interests: record?.interests ?? [], reasons: record?.reasons ?? [], role: record?.role ?? null, goal: record?.goal ?? null };
}
