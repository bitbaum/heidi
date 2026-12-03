/**
 * How often a reader who knows NO Zurich German answers a chosen-answer
 * question right, by looks alone.
 *
 *   node --no-warnings --experimental-strip-types scripts/audit/options.ts
 *
 * Owner, 2026-12-03, from a phone: "ridiculously easy", "the options just
 * don't make sense". A question that a solver with no knowledge answers well
 * above chance tests nothing. #423 measured this for `meaning` only; this
 * measures every multiple-choice and true/false question in practice
 * (`PACK_ITEMS`) and in the situation runs (every scene, every way a heard
 * line can be asked), with four solvers that know nothing:
 *
 *   like     the option that looks most like the prompt (`lookAlike`)
 *   unlike   the option that looks LEAST like it: the mirror trick, which a
 *            learner finds the day every wrong option is the German
 *   shape    the odd one out by length, word count, end punctuation, capital
 *   longest  the longest option
 *
 * «Find the German word» (`spot`) has no prompt and no options but its own
 * words, so `like` there is the German reader's move: tap a word the course
 * writes in its German (any bridge line), ties shared; `unlike` is "the one
 * word ending in -en"; `shape` and `longest` are as above, over the words.
 *
 * A tie is shared: three options tied at the top, one of them right, is a
 * third of a point. For «Stimmt das?», `like` is the best a solver can do by
 * resemblance between line and claim with a threshold chosen AFTER seeing
 * every answer (an upper bound), and `shape` is "false when the claim and the
 * line differ in shape" (`givesItselfAway`).
 *
 * Not shipped: nothing under `app/` imports it. `options.test.ts` holds the
 * rates near chance.
 */
import { PACK_ITEMS } from "../../lib/domain/practice/published.ts";
import { RUN_SCENES } from "../../lib/domain/situations/scenes.ts";
import { pickOf } from "../../lib/domain/situations/scene.ts";
import { nearMisses } from "../../lib/domain/situations/near-miss.ts";
import { lookAlike, resembles } from "../../lib/text/look-alike.ts";
import { givesItselfAway } from "../../lib/domain/practice/kinds/build.ts";
import { DISPLAY } from "../../lib/variety/display.ts";
import type { PracticeItem, SpotItem, VerifyItem } from "../../lib/domain/practice/types.ts";
import { SITUATIONS } from "../../lib/situations/active.ts";

export type Choice = { prompt: string | null; options: readonly string[]; answer: number };

export type Row = {
  kind: string;
  n: number;
  chance: number;
  like: number | null;
  unlike: number | null;
  shape: number;
  longest: number;
};

const words = (text: string) => text.split(/[\s,.!?;:«»"„“]+/).filter(Boolean);

/** How much an option looks like the prompt: a single word against the prompt's most alike word. */
export function resemblance(prompt: string, option: string): number {
  const one = words(option).length <= 1;
  const many = words(prompt).length > 1;
  if (one && many) return Math.max(0, ...words(prompt).map((w) => resembles(option, w)));
  if (one) return resembles(option, prompt);
  return lookAlike(prompt, option);
}

/** The share of a point an argmax earns: 1/k when the answer is one of k tied bests. */
function credit(scores: readonly number[], answer: number): number {
  const best = Math.max(...scores);
  const tied = scores.map((s, i) => (Math.abs(s - best) < 1e-9 ? i : -1)).filter((i) => i >= 0);
  return tied.includes(answer) ? 1 / tied.length : 0;
}

export function solveLike(q: Choice): number | null {
  if (q.prompt === null) return null;
  return credit(q.options.map((o) => resemblance(q.prompt!, o)), q.answer);
}

export function solveUnlike(q: Choice): number | null {
  if (q.prompt === null) return null;
  return credit(q.options.map((o) => -resemblance(q.prompt!, o)), q.answer);
}

function shapeOf(option: string) {
  const t = option.trim();
  return { len: t.length, wc: words(t).length, end: /[.!?]$/.test(t) ? t.at(-1)! : "", cap: /^\p{Lu}/u.test(t) };
}

export function solveShape(q: Choice): number {
  const shapes = q.options.map(shapeOf);
  const odd = shapes.map((a, i) =>
    shapes.reduce((sum, b, j) => {
      if (i === j) return sum;
      return sum + Math.abs(a.len - b.len) / Math.max(a.len, b.len, 1) + Math.abs(a.wc - b.wc) / Math.max(a.wc, b.wc, 1) + (a.end !== b.end ? 1 : 0) + (a.cap !== b.cap ? 1 : 0);
    }, 0),
  );
  return credit(odd, q.answer);
}

export function solveLongest(q: Choice): number {
  return credit(q.options.map((o) => o.trim().length), q.answer);
}

/** A practice item as a choice, or null when it is not one. */
export function choiceOf(item: PracticeItem): Choice | null {
  if (item.kind === "verify" || !("options" in item) || typeof (item as { answer?: unknown }).answer !== "number") return null;
  const c = item as unknown as { options: readonly string[]; answer: number };
  let prompt: string | null = null;
  switch (item.kind) {
    case "meaning":
      prompt = item.german ?? item.focus ?? item.said ?? null;
      break;
    case "reply":
    case "gist":
    case "clock":
      prompt = item.said ?? null;
      break;
    case "transform":
      prompt = item.german ?? null;
      break;
    case "pick":
      prompt = item.bridge;
      break;
    case "form":
      prompt = item.bridge;
      break;
    default:
      prompt = null;
  }
  return { prompt, options: c.options, answer: c.answer };
}

function row(kind: string, qs: readonly Choice[]): Row {
  const n = qs.length;
  const mean = (xs: (number | null)[]) => {
    const real = xs.filter((x): x is number => x !== null);
    return real.length === 0 ? null : real.reduce((a, b) => a + b, 0) / real.length;
  };
  return {
    kind,
    n,
    chance: mean(qs.map((q) => 1 / q.options.length)) ?? 0,
    like: mean(qs.map(solveLike)),
    unlike: mean(qs.map(solveUnlike)),
    shape: mean(qs.map(solveShape)) ?? 0,
    longest: mean(qs.map(solveLongest)) ?? 0,
  };
}

/** The German the course writes: every word of every bridge line, lower case. */
function germanWords(): Set<string> {
  const out = new Set<string>();
  for (const pack of SITUATIONS) for (const scene of pack.situations) for (const phrase of scene.phrases) for (const w of words(phrase.bridge)) out.add(w.toLowerCase());
  return out;
}

/** «Find the German word»: a German reader, the lone «-en», and the shape solvers over the words. */
export function spotRow(kind: string, items: readonly Pick<SpotItem, "words" | "answer">[]): Row {
  const german = germanWords();
  const bare = (w: string) => w.replace(/[^\p{L}]/gu, "").toLowerCase();
  const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const qs = items.map((i) => ({ prompt: null, options: i.words, answer: i.answer }));
  return {
    kind,
    n: items.length,
    chance: mean(items.map((i) => 1 / i.words.length)),
    like: mean(items.map((i) => credit(i.words.map((w) => (german.has(bare(w)) ? 1 : 0)), i.answer))),
    unlike: mean(items.map((i) => credit(i.words.map((w) => (/en$/.test(bare(w)) ? 1 : 0)), i.answer))),
    shape: mean(qs.map(solveShape)),
    longest: mean(qs.map(solveLongest)),
  };
}

/** «Stimmt das?»: the best resemblance threshold in hindsight, and the shape rule. */
export function verifyRow(kind: string, items: readonly Pick<VerifyItem, "said" | "meaning" | "truth" | "correct">[]): Row {
  const scored = items.map((i) => ({ r: lookAlike(i.said, i.meaning), correct: i.correct }));
  let best = 0;
  for (const t of [-1, ...scored.map((s) => s.r)]) {
    const right = scored.filter((s) => (s.r >= t) === s.correct).length;
    const flipped = scored.length - right;
    best = Math.max(best, right, flipped);
  }
  const shape = items.filter((i) => givesItselfAway(i.said, i.meaning) === !i.correct).length;
  const trues = items.filter((i) => i.correct).length;
  return {
    kind,
    n: items.length,
    chance: 0.5,
    like: items.length ? best / items.length : 0,
    unlike: null,
    // "Always say whichever answer is commoner" is a shape too.
    shape: items.length ? Math.max(shape, trues, items.length - trues) / items.length : 0,
    longest: items.length ? trues / items.length : 0,
  };
}

export type Report = {
  rows: Row[];
  /** Heard lines of every scene, and how their wrong options were made. */
  coverage: {
    heard: number;
    /** «What is meant?»: lines with two near-miss meanings, and with at least one. */
    meantTwo: number;
    meantOne: number;
    /** «How do you say this?»: lines whose wrong options are near misses of the line, and lines that fall back to other lines. */
    backNear: number;
    backFallback: number;
    /** «Stimmt das?»: false claims that are a near miss, and false claims that are another line. */
    verifyFalseNear: number;
    verifyFalseOther: number;
    verifyTrue: number;
  };
};

export function measure(items: readonly PracticeItem[] = PACK_ITEMS): Report {
  const byKind = new Map<string, Choice[]>();
  const add = (kind: string, q: Choice) => byKind.set(kind, [...(byKind.get(kind) ?? []), q]);
  for (const item of items) {
    const q = choiceOf(item);
    if (q) add(item.kind === "meaning" && item.optionsIn === "target" ? "meaning, asked from German" : item.kind, q);
  }

  const coverage = { heard: 0, meantTwo: 0, meantOne: 0, backNear: 0, backFallback: 0, verifyFalseNear: 0, verifyFalseOther: 0, verifyTrue: 0 };
  const runVerify: VerifyItem[] = [];
  for (const scene of RUN_SCENES) {
    for (const entry of scene.follow) {
      const line = scene.lines[entry.line]!;
      coverage.heard += 1;
      const misses = nearMisses(line.bridge, `verify:${scene.id}:${line.index}`, DISPLAY.bridgeTag);
      if (misses.length >= 2) coverage.meantTwo += 1;
      if (misses.length >= 1) coverage.meantOne += 1;
      for (const item of entry.items) {
        if (item.kind === "verify") {
          runVerify.push(item);
          if (item.correct) coverage.verifyTrue += 1;
          else if (nearMisses(item.truth, item.id, DISPLAY.bridgeTag, 8).includes(item.meaning)) coverage.verifyFalseNear += 1;
          else coverage.verifyFalseOther += 1;
          const pick = pickOf(scene.lines, item);
          if (pick) add("run: what is meant", { prompt: line.target, options: pick.options, answer: pick.answer });
        } else {
          add(`run: ${item.kind}`, { prompt: item.said ?? null, options: item.options, answer: item.answer });
        }
      }
      for (const word of entry.words ?? []) add("run: word in its line", { prompt: word.word, options: word.options, answer: word.answer });
      if (entry.which) add("run: which is Zurich", { prompt: line.bridge, options: entry.which.options, answer: entry.which.answer });
      if (entry.back) {
        add("run: say it in Zurich", { prompt: line.bridge, options: entry.back.options, answer: entry.back.answer });
        if (entry.back.notes.length > 0) coverage.backNear += 1;
        else coverage.backFallback += 1;
      }
    }
  }

  const rows = [...byKind.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([kind, qs]) => row(kind, qs));
  const spots = items.filter((i): i is SpotItem => i.kind === "spot");
  if (spots.length > 0) rows.push(spotRow("spot (find the German word)", spots));
  rows.push(verifyRow("verify (true/false)", items.filter((i): i is VerifyItem => i.kind === "verify")));
  rows.push(verifyRow("run: verify (true/false)", runVerify));
  return { rows, coverage };
}

const pct = (x: number | null) => (x === null ? "  –  " : `${(x * 100).toFixed(0).padStart(3)}%`);

export function table(report: Report): string {
  const head = "| kind | n | chance | like | unlike | shape | longest |\n|---|---:|---:|---:|---:|---:|---:|";
  const lines = report.rows.map((r) => `| ${r.kind} | ${r.n} | ${pct(r.chance)} | ${pct(r.like)} | ${pct(r.unlike)} | ${pct(r.shape)} | ${pct(r.longest)} |`);
  const c = report.coverage;
  const share = (a: number, b: number) => `${a}/${b} (${b ? ((a / b) * 100).toFixed(0) : 0}%)`;
  return [
    head,
    ...lines,
    "",
    `heard lines with a question: ${c.heard}`,
    `«what is meant?» two near misses: ${share(c.meantTwo, c.heard)}, at least one: ${share(c.meantOne, c.heard)}`,
    `«say it in Zurich» near misses of the line: ${share(c.backNear, c.backNear + c.backFallback)}, fallback to other lines: ${c.backFallback}`,
    `«Stimmt das?» false claims near miss: ${c.verifyFalseNear}, another line: ${c.verifyFalseOther}, true: ${c.verifyTrue}`,
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(table(measure()));
}
