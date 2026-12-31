/**
 * A wrong meaning that is ALMOST the right one.
 *
 * WHY. A heard line was asked as three meanings to choose from, and the two
 * wrong ones were other lines of the scene: «Am Sunntig wird nöd gwäsche.»
 * beside "Das hat man schon immer so gemacht." and "Ich sage es Ihnen jetzt
 * zum letzten Mal." Someone who reads German picks the right one from
 * «Sunntig» alone, without knowing the one word of the line that is not
 * German, «nöd». Seen on the owner's phone on 2026-11-28: "pretty useless".
 *
 * What a German reader has to learn in such a line is the small word the
 * meaning turns on. So the wrong options are the right meaning with exactly
 * that turned: the negation taken out, the day moved, today made tomorrow.
 * Now "Am Sonntag wird gewaschen." stands beside the truth, and only knowing
 * «nöd» tells them apart.
 *
 * THESE SENTENCES ARE WRITTEN, which the options were not before ("every
 * option is a sentence of the pack"). The line is held by keeping to swaps
 * that cannot break the grammar: a word left out or exchanged for one of its
 * own class and form. They are German, the language the reader already
 * knows, and they are wrong answers; no Zurich form is made here. Where no
 * such swap applies, there is no near miss and the caller falls back to the
 * scene's other lines.
 *
 * The tables are the bridge's (`BridgeGrammar.nearMiss`, German for
 * Zurich in `variety/packs/near-miss-de.ts`): a bridge without them gets no
 * near misses.
 *
 * Deterministic in the sentence and the key.
 */
import type { NearMissTables } from "../../variety/pack.ts";
import { lookAlike } from "../../text/look-alike.ts";
import { remembered } from "../../text/memo.ts";

type Swap = (text: string, pick: number) => string | null;

const keepCase = (from: string, to: string) => (from[0] === from[0]!.toUpperCase() && from[0] !== from[0]!.toLowerCase() ? to[0]!.toUpperCase() + to.slice(1) : to);
const tidy = (text: string) => text.replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
const word = remembered((w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u"));
/** The same whatever the case. Kept: a table is asked about every line of a course. */
const anyCase = remembered((w) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "iu"));

const SWAPS = new WeakMap<NearMissTables, readonly Swap[]>();

/** The swaps a bridge's tables make, built once per table. */
function swapsOf(tables: NearMissTables): readonly Swap[] {
  const known = SWAPS.get(tables);
  if (known) return known;
  const { days: DAYS, guarded: GUARDED, numbers: NUMBERS, pairs: PAIRS } = tables;
  const swaps: readonly Swap[] = [
  // The guarded swaps first: the negation and its kin are what a line most often turns on.
  ...GUARDED.map(
    ([pattern, to, cased]): Swap =>
      (text) => {
        const m = (cased ? word : anyCase)(pattern).exec(text);
        if (!m) return null;
        const made = to.replace("$e", m[1] ?? "");
        const rest = text.slice(m.index + m[0].length);
        // Tidied only where a word was taken out: French has a space before «!», and a turn that lost it would show which one is made.
        return made ? text.slice(0, m.index) + keepCase(m[0], made) + rest : tidy(text.slice(0, m.index) + rest);
      },
  ),
  // The day moved.
  (text, pick) => {
    const at = DAYS.findIndex((day) => word(day).test(text));
    if (at === -1) return null;
    const other = DAYS[(at + 1 + (pick % (DAYS.length - 1))) % DAYS.length]!;
    return text.replace(word(DAYS[at]!), other);
  },
  // A number in digits, one more. Not «1er», «1°» or the «01» of a telephone number.
  (text) => {
    const m = /(?<![\p{L}\d.:])([1-9]\d?)(?![\d.:°\p{L}])/u.exec(text);
    return m ? text.slice(0, m.index) + String(Number(m[1]) + 1) + text.slice(m.index + m[0].length) : null;
  },
  // A number word, when the sentence has exactly one.
  (text) => {
    const all = NUMBERS.flat();
    const found = all.filter((n) => anyCase(n).test(text));
    if (found.length !== 1) return null;
    const from = found[0]!;
    const pair = NUMBERS.find((p) => p.includes(from))!;
    const to = pair[0] === from ? pair[1] : pair[0];
    const m = anyCase(from).exec(text)!;
    return text.slice(0, m.index) + keepCase(m[0], to) + text.slice(m.index + m[0].length);
  },
  // One of the pairs, either way round.
  ...PAIRS.flatMap(([a, b]): Swap[] => [
    (text) => {
      const m = anyCase(a).exec(text);
      return m ? text.slice(0, m.index) + keepCase(m[0], b) + text.slice(m.index + m[0].length) : null;
    },
    (text) => {
      const m = anyCase(b).exec(text);
      return m ? text.slice(0, m.index) + keepCase(m[0], a) + text.slice(m.index + m[0].length) : null;
    },
  ]),
];
  SWAPS.set(tables, swaps);
  return swaps;
}

const WRITTEN = new WeakMap<NearMissTables, ReadonlyMap<string, readonly string[]>>();

/** The hand-written misses by the meaning they turn: «I fell off my {bicycle|horse|ladder}.», the first being what is true. */
export function writtenMisses(tables: NearMissTables): ReadonlyMap<string, readonly string[]> {
  const known = WRITTEN.get(tables);
  if (known) return known;
  const made = new Map<string, readonly string[]>();
  for (const entry of tables.written ?? []) {
    const slot = /\{([^{}]+)\}/u.exec(entry);
    if (!slot) continue;
    const [truth, ...wrong] = slot[1]!.split("|").map((put) => entry.slice(0, slot.index) + put + entry.slice(slot.index + slot[0].length));
    made.set(truth!, wrong);
  }
  WRITTEN.set(tables, made);
  return made;
}

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/**
 * Up to `most` near misses of a German sentence, each differing from it and
 * from each other.
 *
 * `said`, the Zurich line the sentence means, orders them: the near miss
 * that the line looks most like comes first. «Es macht drüü Franke» against
 * "drei" and "zwei" is read off «drüü» by any German reader; «Sie chönd …»
 * against "können" and "müssen" is not. Measured with `lookAlike`, what a
 * reader who knows no Zurich German goes by (`scripts/audit/options.ts`).
 */
export function nearMisses(truth: string, key: string, tables: NearMissTables | undefined, most = 2, said?: string): string[] {
  if (!tables) return [];
  // Written for this very meaning: better than any turn of a table, and both turn one place (`missSets`).
  const written = writtenMisses(tables).get(truth);
  if (written) return written.slice(0, most);
  const out: string[] = [];
  const pick = hash(`${key}:${truth}`);
  for (const swap of swapsOf(tables)) {
    if (said === undefined && out.length >= most) break;
    const made = swap(truth, pick);
    if (!made || made === truth || out.includes(keepCase(truth, made))) continue;
    // A sentence emptied to a stump is not an option: «Nicht.» has no near miss.
    if (made.replace(/[^\p{L}]/gu, "").length < 4) continue;
    out.push(keepCase(truth, made));
  }
  if (said === undefined) return out;
  // Stable: equally alike near misses keep the tables' order.
  return out
    .map((made, at) => ({ made, at, like: lookAlike(said, made) }))
    .sort((a, b) => b.like - a.like || a.at - b.at)
    .slice(0, most)
    .map((x) => x.made);
}

/**
 * The sets of wrong meanings to try, best first.
 *
 * NOT TWO MISSES ON TWO WORDS ALONE (measured 2026-12-16, the hub solver of
 * `questions/standard.ts`): each turned one other word of the meaning, so
 * the meaning was the one option sharing every word with the others, and a
 * reader of the options alone found it. Two misses that turn the SAME word
 * («Montag», «Dienstag» for «Sonntag») share as much with each other as with
 * the meaning. Where the misses turn different words, four options: the
 * meaning, each miss, and both turns together, so every option shares as
 * many words with the other three.
 */
export function missSets(truth: string, misses: readonly string[]): string[][] {
  const words = (t: string) => t.split(" ");
  const base = words(truth);
  // The span of the meaning a miss turns, and what it put there.
  const turned = (made: string) => {
    const w = words(made);
    let from = 0;
    while (from < base.length && from < w.length && w[from] === base[from]) from += 1;
    let back = 0;
    while (back < base.length - from && back < w.length - from && w[w.length - 1 - back] === base[base.length - 1 - back]) back += 1;
    return { from, to: base.length - back, put: w.slice(from, w.length - back) };
  };
  const same: string[][] = [];
  const four: string[][] = [];
  misses.forEach((a, i) =>
    misses.forEach((b, j) => {
      if (j <= i) return;
      const x = turned(a);
      const y = turned(b);
      if (x.from === y.from && x.to === y.to) same.push([a, b]);
      else if (x.to <= y.from || y.to <= x.from) {
        const [first, last] = x.from < y.from ? [x, y] : [y, x];
        const both = [...base.slice(0, first.from), ...first.put, ...base.slice(first.to, last.from), ...last.put, ...base.slice(last.to)];
        four.push([a, b, both.join(" ")]);
      }
    }),
  );
  return [...same, ...four];
}
