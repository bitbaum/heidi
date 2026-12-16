/**
 * How often a reader who knows NO Zurich German answers a chosen-answer
 * question right, by looks alone.
 *
 *   node --no-warnings --experimental-strip-types scripts/audit/options.ts
 *
 * Owner, 2026-12-03, from a phone: "ridiculously easy", "the options just
 * don't make sense", and then: "Are they difficult, or ridiculously simple?"
 * A question that a solver with no knowledge answers well above chance tests
 * nothing. This measures every multiple-choice and true/false question in
 * practice (`ASKED_ITEMS`) and in the situation runs (every scene, every way a
 * heard line can be asked) with the readers of the standard
 * (`lib/domain/questions/standard.ts`, `SOLVERS`):
 *
 *   like      the option that looks most like the prompt (`lookAlike`)
 *   unlike    the option that looks LEAST like it: the mirror trick
 *   cognate   the option with the most cognates of the prompt's words
 *   odd       the odd one out by length, word count, end punctuation, capital
 *   longest   the longest option
 *   shortest  the shortest option
 *   class     word-class elimination: the option of the class the asked word
 *             looks like («mir» looks like a pronoun), or the one option of
 *             another class than the rest
 *
 * `worst` is the best solver less chance: the standard holds it under 15
 * points for every kind.
 *
 * «Find the German word» (`spot`) has no prompt and no options but its own
 * words, so `like` there is the German reader's move: tap a word the course
 * writes in its German (any bridge line), ties shared; `unlike` is "the one
 * word ending in -en"; the shape solvers are as above, over the words.
 *
 * A tie is shared: three options tied at the top, one of them right, is a
 * third of a point. For «Stimmt das?», `like` is the best a solver can do by
 * resemblance between line and claim with a threshold chosen AFTER seeing
 * every answer (an upper bound), and `odd` is "false when the claim and the
 * line differ in shape" (`givesItselfAway`) or the commoner answer.
 *
 * `--before` is not a flag: the before table of a change is this script run
 * on the commit before it.
 *
 * Not shipped: nothing under `app/` imports it. `options.test.ts` holds the
 * rates near chance.
 */
import { ASKED_ITEMS } from "../../lib/domain/practice/published.ts";
import { RUN_SCENES } from "../../lib/domain/situations/scenes.ts";
import { nearMisses } from "../../lib/domain/situations/near-miss.ts";
import { lookAlike } from "../../lib/text/look-alike.ts";
import { givesItselfAway } from "../../lib/domain/practice/kinds/build.ts";
import type { PracticeItem, SpotItem, VerifyItem } from "../../lib/domain/practice/types.ts";
import { SITUATIONS } from "../../lib/situations/active.ts";
import { solversFor, credit, resemblance, type Choice } from "../../lib/domain/questions/standard.ts";
import { VARIETY } from "../../lib/variety/active.ts";
import { bridgeGrammar } from "../../lib/variety/pack.ts";

const GRAMMAR = bridgeGrammar(VARIETY);
const SOLVERS = solversFor(GRAMMAR);
import { askedAlone } from "../../lib/domain/questions/bank.ts";

export { resemblance, type Choice };

/**
 * One kind's rates. `like`, `unlike`, `shape` (the odd one out) and
 * `longest` are kept by name for the tests that pinned them; `solvers` holds
 * every reader of the standard, and `worst` the best of them less chance.
 */
export type Row = {
  kind: string;
  n: number;
  chance: number;
  like: number | null;
  unlike: number | null;
  shape: number;
  longest: number;
  solvers: Record<string, number | null>;
  worst: number;
};

const words = (text: string) => text.split(/[\s,.!?;:«»"„“]+/).filter(Boolean);

function solve(id: string, q: Choice): number | null {
  const scores = SOLVERS.find((s) => s.id === id)!.scores(q);
  return scores ? credit(scores, q.answer) : null;
}

export const solveLike = (q: Choice) => solve("like", q);
export const solveUnlike = (q: Choice) => solve("unlike", q);
export const solveShape = (q: Choice) => solve("odd", q) ?? 0;
export const solveLongest = (q: Choice) => solve("longest", q) ?? 0;

/** A practice item as a choice, or null when it is not one. */
export function choiceOf(item: PracticeItem): Choice | null {
  if (item.kind === "verify" || !("options" in item) || typeof (item as { answer?: unknown }).answer !== "number") return null;
  const c = item as unknown as { options: readonly string[]; answer: number };
  let prompt: string | null = null;
  let word: string | undefined;
  switch (item.kind) {
    case "meaning":
      prompt = item.german ?? item.focus ?? item.said ?? null;
      if (item.optionsIn === "bridge") word = item.focus;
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
  return { prompt, options: c.options, answer: c.answer, ...(word ? { word } : {}) };
}

const mean = (xs: readonly (number | null)[]) => {
  const real = xs.filter((x): x is number => x !== null);
  return real.length === 0 ? null : real.reduce((a, b) => a + b, 0) / real.length;
};

function rowOf(kind: string, n: number, chance: number, solvers: Record<string, number | null>): Row {
  return {
    kind,
    n,
    chance,
    like: solvers.like ?? null,
    unlike: solvers.unlike ?? null,
    shape: solvers.odd ?? 0,
    longest: solvers.longest ?? 0,
    solvers,
    worst: Math.max(0, ...Object.values(solvers).map((x) => (x === null ? 0 : x - chance))),
  };
}

function row(kind: string, qs: readonly Choice[]): Row {
  const solvers = Object.fromEntries(SOLVERS.map((s) => [s.id, mean(qs.map((q) => solve(s.id, q)))]));
  return rowOf(kind, qs.length, mean(qs.map((q) => 1 / q.options.length)) ?? 0, solvers);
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
  const qs: Choice[] = items.map((i) => ({ prompt: null, options: i.words, answer: i.answer }));
  const solvers: Record<string, number | null> = {
    like: mean(items.map((i) => credit(i.words.map((w) => (german.has(bare(w)) ? 1 : 0)), i.answer))),
    unlike: mean(items.map((i) => credit(i.words.map((w) => (/en$/.test(bare(w)) ? 1 : 0)), i.answer))),
    odd: mean(qs.map((q) => solve("odd", q))),
    longest: mean(qs.map((q) => solve("longest", q))),
    shortest: mean(qs.map((q) => solve("shortest", q))),
  };
  return rowOf(kind, items.length, mean(items.map((i) => 1 / i.words.length)) ?? 0, solvers);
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
  const solvers: Record<string, number | null> = {
    like: items.length ? best / items.length : 0,
    unlike: null,
    // "Always say whichever answer is commoner" is a shape too.
    odd: items.length ? Math.max(shape, trues, items.length - trues) / items.length : 0,
    longest: items.length ? trues / items.length : 0,
  };
  return rowOf(kind, items.length, 0.5, solvers);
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
    /** «Stimmt das?» false claims that are a near miss, and false claims that are another line. */
    verifyFalseNear: number;
    verifyFalseOther: number;
    verifyTrue: number;
  };
};

export function measure(items: readonly PracticeItem[] = ASKED_ITEMS): Report {
  const byKind = new Map<string, Choice[]>();
  const add = (kind: string, q: Choice) => byKind.set(kind, [...(byKind.get(kind) ?? []), q]);
  for (const item of items) {
    const q = choiceOf(item);
    if (!q) continue;
    const kind = item.kind === "meaning" && item.optionsIn === "target" ? "meaning, asked from German" : item.kind;
    add(kind, q);
    // Every other set of wrong options a showing may draw (`present.ts` `withWrongs`)
    // is measured too: the standard holds for what is SHOWN, not for what is stored.
    const alternatives = (item as { alternatives?: readonly (readonly string[])[] }).alternatives ?? [];
    for (const wrongs of alternatives) {
      const options = [...wrongs];
      options.splice(q.answer, 0, q.options[q.answer]!);
      add(kind, { ...q, options, answer: q.answer });
    }
  }

  const coverage = { heard: 0, meantTwo: 0, meantOne: 0, backNear: 0, backFallback: 0, verifyFalseNear: 0, verifyFalseOther: 0, verifyTrue: 0 };
  const runVerify: VerifyItem[] = [];
  for (const scene of RUN_SCENES) {
    for (const entry of scene.follow) {
      const line = scene.lines[entry.line]!;
      coverage.heard += 1;
      const misses = nearMisses(line.bridge, `verify:${scene.id}:${line.index}`, GRAMMAR?.nearMiss);
      if (misses.length >= 2) coverage.meantTwo += 1;
      if (misses.length >= 1) coverage.meantOne += 1;
      for (const item of entry.items) {
        if (item.kind === "verify") {
          // A claim the run shows: only on a line it can ask no other way
          // (`run.ts`), and since 2026-12-14 a run reads such a line instead
          // (`standardRuns`). Counted so the test can hold it at none.
          const otherWay = !!entry.words || !!entry.which || !!entry.back || !!entry.pick || entry.items.some((i) => i.kind !== "verify");
          if (entry.claim !== false && !otherWay) {
            runVerify.push(item);
            if (item.correct) coverage.verifyTrue += 1;
            else if (nearMisses(item.truth, item.id, GRAMMAR?.nearMiss, 8).includes(item.meaning)) coverage.verifyFalseNear += 1;
            else coverage.verifyFalseOther += 1;
          }
          const pick = entry.pick;
          if (pick) add("run: what is meant", { prompt: line.target, options: pick.options, answer: pick.answer });
        } else {
          add(`run: ${item.kind}`, { prompt: item.said ?? null, options: item.options, answer: item.answer });
        }
      }
      for (const word of entry.words ?? []) add("run: word in its line", { prompt: word.word, options: word.options, answer: word.answer, word: word.word });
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
  rows.push(verifyRow("verify (true/false)", items.filter((i): i is VerifyItem => i.kind === "verify" && askedAlone(i))));
  rows.push(verifyRow("run: verify (true/false)", runVerify));
  return { rows, coverage };
}

const pct = (x: number | null | undefined) => (x === null || x === undefined ? "  –  " : `${(x * 100).toFixed(0).padStart(3)}%`);

export function table(report: Report): string {
  const ids = SOLVERS.map((s) => s.id);
  const head = `| kind | n | chance | ${ids.join(" | ")} | worst − chance |\n|---|---:|---:|${ids.map(() => "---:").join("|")}|---:|`;
  const lines = report.rows.map((r) => `| ${r.kind} | ${r.n} | ${pct(r.chance)} | ${ids.map((id) => pct(r.solvers[id])).join(" | ")} | ${(r.worst * 100).toFixed(0)} |`);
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
