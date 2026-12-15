import type { PracticeItem, SpotItem } from "./types.ts";
import { KIND_META } from "./kinds/meta.ts";
import { lookAlike, resembles } from "../../text/look-alike.ts";
import { distractorQuality, opacity } from "../questions/standard.ts";
import { DISPLAY } from "../../variety/display.ts";

/**
 * How hard a question is, from 0 (anyone who reads German gets it) to 1 (only
 * someone who knows this Zurich form does).
 *
 * ONE NUMBER, read by everything that orders or filters questions by
 * difficulty: «Harder» sittings, «hardest first», the expert drill. A
 * question-quality pass refines the inside of this function; the callers do
 * not change.
 *
 * What it rests on (measured with `scripts/audit/options.ts`, 2026-12-03):
 * - the item's level (1 like German, 2 by a sound rule, 3 different), which
 *   `levels.ts` derives from the pack and the situations;
 * - the rung: producing a form (build, translate, transform) is harder than
 *   recognising it, and choosing the Zurich word for a German one is half way
 *   there;
 * - the giveaway: how far the right option out-resembles every wrong one,
 *   seen from what is asked. «gah» for «gehen» is read off its consonants;
 *   «öppis» for «etwas» is not;
 * - how confusable the options are with each other: «Wänn» among «Wenn»
 *   and «Wann» is harder than «Wänn» among «Velo» and «Chuchi»;
 * - the odds of a guess: two options are a coin, four are not.
 */
export function hardness(item: Pick<PracticeItem, "kind" | "source">): number {
  const level = (item.source as { level?: number } | undefined)?.level ?? 2;
  const byLevel = (level - 1) / 2;
  const fromGerman = item.kind === "meaning" && (item as { optionsIn?: string }).optionsIn === "target";
  const produce = KIND_META[item.kind]?.rung === "produce" ? 1 : fromGerman ? 0.5 : 0;
  const shown = choiceOf(item);
  // A false claim is a near miss of the truth: the closer, the harder. A true one is in between.
  const claim = item.kind === "verify" ? (item as Extract<PracticeItem, { kind: "verify" }>) : null;
  if (item.kind === "spot") return spotHardness(item as SpotItem, byLevel);
  const confusable = shown ? confusion(shown) : claim && !claim.correct ? lookAlike(claim.truth, claim.meaning) : 0.5;
  // A word read off its German («gah», gehen) is easy from Zurich German
  // whatever stands beside it; from German, the Zurich word still has to be
  // told from its look-alikes («gah», «gä», «ghöre»), so it counts half.
  const cognate = item.kind === "meaning" && shown ? resembles(shown.prompt ?? "", shown.options[shown.answer] ?? "") * (fromGerman ? 0.5 : 1) : 0;
  const giveaway = Math.max(cognate, shown ? giveawayOf(shown) * (fromGerman ? 0.5 : 1) : 0);
  const options = shown ? shown.options.length : item.kind === "verify" || item.kind === "pair" ? 2 : 4;
  const odds = Math.min(1, Math.max(0, (options - 2) / 2));
  // THE STANDARD (`questions/standard.ts`, 2026-12-03): how much of the line
  // no German word gives away, and how good the wrong options are — the same
  // kind of meaning, as alike to what is asked as the answer is.
  const opaque = claim ? opacity(claim.said, claim.truth, LENS) : byLevel;
  const quality = shown ? distractorQuality(shown, DISPLAY.bridgeGrammar) : claim && !claim.correct ? lookAlike(claim.truth, claim.meaning) : 0.5;
  return clamp01(0.3 * byLevel + 0.15 * produce + 0.15 * confusable + 0.1 * quality + 0.1 * opaque + 0.12 * (1 - giveaway) + 0.08 * odds);
}

/** The pack's sound rules, as the opacity of a line is measured with them. */
const LENS = { rules: DISPLAY.correspondences };

/**
 * «Find the German word»: the planted word is harder to see the closer it is
 * to the Zurich word it replaced («schon» for «scho» against «etwas» for
 * «öppis»), easy when it is the only word ending in «-en», and a long line
 * hides it among more words.
 */
function spotHardness(item: SpotItem, byLevel: number): number {
  const planted = item.words[item.answer] ?? "";
  const bare = (w: string) => w.replace(/[^\p{L}]/gu, "");
  const confusable = resembles(bare(planted), bare(item.right));
  const ending = item.words.filter((w) => /en$/i.test(bare(w))).length;
  const giveaway = ending === 1 && /en$/i.test(bare(planted)) ? 1 : 0;
  const odds = Math.min(1, Math.max(0, (item.words.length - 2) / 6));
  return clamp01(0.35 * byLevel + 0.2 * confusable + 0.15 * (1 - giveaway) + 0.1 * odds);
}

type Shown = { prompt: string | null; options: readonly string[]; answer: number };

/** What the learner sees: what is asked, the options, and which is right. Null for kinds without options. */
function choiceOf(item: Pick<PracticeItem, "kind" | "source">): Shown | null {
  const any = item as Partial<{ options: readonly string[]; answer: unknown; said: string; german: string; focus: string; bridge: string; optionsIn: string }>;
  if (!any.options || typeof any.answer !== "number") return null;
  const prompt =
    item.kind === "meaning"
      ? (any.optionsIn === "target" ? any.german : any.focus) ?? null
      : item.kind === "pick" || item.kind === "form"
        ? any.bridge ?? null
        : any.german ?? any.said ?? null;
  return { prompt, options: any.options, answer: any.answer };
}

/** How alike two options are: a word by its letters and skeleton, a sentence by its letters. */
function alike(a: string, b: string): number {
  return /\s/.test(a.trim()) || /\s/.test(b.trim()) ? lookAlike(a, b) : resembles(a, b);
}

/** How alike the wrong options are to the right one, on average. */
function confusion({ options, answer }: Shown): number {
  const right = options[answer] ?? "";
  const wrong = options.filter((_, i) => i !== answer);
  return wrong.length === 0 ? 0 : wrong.reduce((sum, w) => sum + alike(right, w), 0) / wrong.length;
}

/** How far the right option out-resembles the best wrong one, seen from the prompt: 0 when it does not. */
function giveawayOf({ prompt, options, answer }: Shown): number {
  if (prompt === null) return 0;
  const seen = (o: string) => {
    const words = prompt.split(/[\s,.!?;:«»]+/).filter(Boolean);
    return !/\s/.test(o.trim()) && words.length > 1 ? Math.max(0, ...words.map((w) => resembles(o, w))) : alike(prompt, o);
  };
  const right = seen(options[answer] ?? "");
  const best = Math.max(0, ...options.filter((_, i) => i !== answer).map(seen));
  return clamp01(right - best);
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

/** Hardest first, ties kept in their given order. */
export function byHardness<T extends Pick<PracticeItem, "kind" | "source">>(items: readonly T[]): T[] {
  return items
    .map((item, at) => ({ item, at, h: hardness(item) }))
    .sort((a, b) => b.h - a.h || a.at - b.at)
    .map((x) => x.item);
}
