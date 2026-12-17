import { plural, type Plural } from "../../i18n/plural.ts";
import { fill } from "../../i18n/fill.ts";
import type { Locale } from "../../i18n/locales.ts";
import { leanTags, tagRank, tagsWithin, type Lean, type LeanTag } from "./lean.ts";
import type { Stats } from "./stats.ts";
import { subjectOf } from "./subject.ts";
import type { PracticeItem } from "./types.ts";

/**
 * «WHY THIS ROUND», in one plain sentence.
 *
 * «8 questions from your situations: 2 you got wrong last time, 3 to review,
 * 3 new, 5 about sport and work.» The «Practise» button chose a round and
 * never said what was in it or why, so a careful choice (due reviews first,
 * the learner's weak spots, their situations, their interests) looked the
 * same as a random one.
 *
 * COMPUTED FROM WHAT PICKED THE ITEMS, never written beside it. Two sources,
 * one sentence builder:
 *
 *   `whyOfPlan`   the round as planned (`planSession`'s `Plan`): every count
 *                 is a count of seated items, and a tag is named only when
 *                 seated items carry it. Shown above the first question.
 *   `whyOfStart`  before the round exists (the dock, the next step, the
 *                 start button): only the two inputs the planner will read,
 *                 the scope and the lean, and NO counts, because a count
 *                 before planning would be a guess. A lean tag is named only
 *                 if the scope holds something it matches (`tagsWithin`).
 *
 * Counts partition the round: an item the learner got wrong last time is
 * counted there and not again as a review or as new. The lean is the one
 * figure that overlaps, and its wording says so («5 about …»).
 */
export type RoundFrom = { kind: "all" } | { kind: "focus" } | { kind: "scope"; name: string };

export type RoundWhy = {
  from: RoundFrom;
  /** Absent before the round is planned: nothing is counted that is not yet chosen. */
  counts?: { size: number; missed: number; due: number; fresh: number; lean: number };
  /**
   * Every tag behind the round, the ones covering most of it first (or, before
   * it, in the order they are named). The sentence names the first
   * `TAGS_NAMED` distinct names (`topics`).
   */
  tags: readonly LeanTag[];
};

/** At most this many answers named: a sentence, not a list. */
export const TAGS_NAMED = 2;

/** The last answer on this subject was wrong (and nothing was answered since). */
export function missedLast(stat: Stats[string] | undefined): boolean {
  if (!stat) return false;
  const wrongAt = stat.wrong ?? stat.miss?.at;
  return wrongAt !== undefined && wrongAt >= stat.at;
}

export function whyOfPlan({
  items,
  due,
  fresh,
  stats,
  lean,
  from,
}: {
  /** The seated items, in any order. */
  items: readonly PracticeItem[];
  /** Ids seated because their day came (`Plan.due`). */
  due: readonly string[];
  /** Ids never answered before, from the scope or next to it (`Plan.fresh`, `Plan.beyond`). */
  fresh: readonly string[];
  stats: Stats;
  lean: Lean | null;
  from: RoundFrom;
}): RoundWhy {
  const isDue = new Set(due);
  const isFresh = new Set(fresh);
  const unique = [...new Map(items.map((item) => [item.id, item])).values()];
  let missed = 0;
  let reviews = 0;
  let news = 0;
  let leaning = 0;
  const byTag = new Map<LeanTag, number>();
  for (const item of unique) {
    if (missedLast(stats[subjectOf(item)])) missed += 1;
    else if (isDue.has(item.id)) reviews += 1;
    else if (isFresh.has(item.id)) news += 1;
    const tags = leanTags(lean, item);
    if (tags.length > 0) leaning += 1;
    for (const tag of tags) byTag.set(tag, (byTag.get(tag) ?? 0) + 1);
  }
  const tags = [...byTag.entries()]
    .sort((a, b) => b[1] - a[1] || tagRank(a[0]) - tagRank(b[0]) || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
  return { from, counts: { size: unique.length, missed, due: reviews, fresh: news, lean: leaning }, tags };
}

/**
 * Before the round: where it comes from and what it leans toward. `scenes`
 * is what the sitting draws from (null: everything); a sitting on one page's
 * scene or topic does not lean at all (`leans` false), and names no tag.
 */
export function whyOfStart({ from, lean, scenes, leans }: { from: RoundFrom; lean: Lean | null; scenes: readonly string[] | null; leans: boolean }): RoundWhy {
  return { from, tags: leans ? tagsWithin(lean, scenes) : [] };
}

/** The words the sentence is built from: `practice.roundWhy` in every dictionary. */
export type WhyWords = {
  count: Plural;
  from: { all: string; focus: string; scope: string };
  lead: string;
  round: string;
  missed: Plural;
  due: Plural;
  fresh: Plural;
  lean: Plural;
  leanAll: string;
  leanTo: string;
  sentence: string;
  short: string;
  and: string;
  tags: {
    interest: Record<string, string>;
    reason: Record<string, string>;
    role: Record<string, string>;
    goal: Record<string, string>;
  };
};

export function tagName(tag: LeanTag, words: WhyWords): string {
  const [kind, id] = tag.split(":") as [keyof WhyWords["tags"], string];
  return words.tags[kind]?.[id] ?? id;
}

/**
 * The topics, by name, each once. Two answers can share a name: care as a
 * reason and care as the work («Pflege und Pflege», seen on a care
 * assistant's round), work as a reason and as an interest. A name already
 * said gives way to the next tag's.
 */
function topics(tags: readonly LeanTag[], words: WhyWords): string {
  const names = [...new Set(tags.map((tag) => tagName(tag, words)))].slice(0, TAGS_NAMED);
  return names.length === 2 ? fill(words.and, { a: names[0]!, b: names[1]! }) : (names[0] ?? "");
}

/** The sentence. */
export function whyText(why: RoundWhy, words: WhyWords, locale: Locale): string {
  const from = why.from.kind === "scope" ? fill(words.from.scope, { name: why.from.name }) : words.from[why.from.kind];
  const about = topics(why.tags, words);
  const c = why.counts;
  if (!c) {
    const lead = fill(words.round, { from });
    return about ? fill(words.sentence, { lead, parts: fill(words.leanTo, { topics: about }) }) : fill(words.short, { lead });
  }
  const lead = fill(words.lead, { count: plural(words.count, c.size, locale), from });
  const parts: string[] = [];
  if (c.missed > 0) parts.push(plural(words.missed, c.missed, locale));
  if (c.due > 0) parts.push(plural(words.due, c.due, locale));
  if (c.fresh > 0) parts.push(plural(words.fresh, c.fresh, locale));
  if (about && c.lean > 0) parts.push(c.lean === c.size ? fill(words.leanAll, { topics: about }) : plural(words.lean, c.lean, locale, { topics: about }));
  return parts.length > 0 ? fill(words.sentence, { lead, parts: parts.join(", ") }) : fill(words.short, { lead });
}
