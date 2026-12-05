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
 * German only (`lang`): another bridge language gets none until it has a
 * table of its own.
 *
 * Deterministic in the sentence and the key.
 */
import { DAYS, GUARDED, NUMBERS, PAIRS } from "../../variety/packs/near-miss-de.ts";
import { lookAlike } from "../../text/look-alike.ts";

type Swap = (text: string, pick: number) => string | null;

const keepCase = (from: string, to: string) => (from[0] === from[0]!.toUpperCase() && from[0] !== from[0]!.toLowerCase() ? to[0]!.toUpperCase() + to.slice(1) : to);
const tidy = (text: string) => text.replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
const word = (w: string) => new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "u");

const SWAPS: readonly Swap[] = [
  // The guarded swaps first: the negation and its kin are what a line most often turns on.
  ...GUARDED.map(
    ([pattern, to, cased]): Swap =>
      (text) => {
        const m = new RegExp(`(?<![\\p{L}])${pattern}(?![\\p{L}])`, cased ? "u" : "iu").exec(text);
        if (!m) return null;
        const made = to.replace("$e", m[1] ?? "");
        return tidy(text.slice(0, m.index) + (made ? keepCase(m[0], made) : "") + text.slice(m.index + m[0].length));
      },
  ),
  // The day moved.
  (text, pick) => {
    const at = DAYS.findIndex((day) => word(day).test(text));
    if (at === -1) return null;
    const other = DAYS[(at + 1 + (pick % (DAYS.length - 1))) % DAYS.length]!;
    return text.replace(word(DAYS[at]!), other);
  },
  // A number in digits, one more.
  (text) => {
    const m = /(?<![\p{L}\d.:])(\d{1,2})(?![\d.:])/u.exec(text);
    return m ? text.slice(0, m.index) + String(Number(m[1]) + 1) + text.slice(m.index + m[0].length) : null;
  },
  // A number word, when the sentence has exactly one.
  (text) => {
    const all = NUMBERS.flat();
    const found = all.filter((n) => new RegExp(`(?<![\\p{L}])${n}(?![\\p{L}])`, "iu").test(text));
    if (found.length !== 1) return null;
    const from = found[0]!;
    const pair = NUMBERS.find((p) => p.includes(from))!;
    const to = pair[0] === from ? pair[1] : pair[0];
    const m = new RegExp(`(?<![\\p{L}])${from}(?![\\p{L}])`, "iu").exec(text)!;
    return text.slice(0, m.index) + keepCase(m[0], to) + text.slice(m.index + m[0].length);
  },
  // One of the pairs, either way round.
  ...PAIRS.flatMap(([a, b]): Swap[] => [
    (text) => {
      const m = new RegExp(`(?<![\\p{L}])${a}(?![\\p{L}])`, "iu").exec(text);
      return m ? text.slice(0, m.index) + keepCase(m[0], b) + text.slice(m.index + m[0].length) : null;
    },
    (text) => {
      const m = new RegExp(`(?<![\\p{L}])${b}(?![\\p{L}])`, "iu").exec(text);
      return m ? text.slice(0, m.index) + keepCase(m[0], a) + text.slice(m.index + m[0].length) : null;
    },
  ]),
];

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
export function nearMisses(truth: string, key: string, lang: string, most = 2, said?: string): string[] {
  if (lang.split("-")[0] !== "de") return [];
  const out: string[] = [];
  const pick = hash(`${key}:${truth}`);
  for (const swap of SWAPS) {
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
 * The German function words a true/false claim must not hinge on.
 *
 * «Am Sunntig wird nöd gwäsche.» as «Am Sonntag wird gewaschen.»: «Stimmt?»
 * turns on one little word, and the owner's verdict was "this question is
 * useless" (2026-12-05). Negation, the modals, here/there, the question words
 * and the like are taught by producing them (build the sentence, fill the
 * gap), and a claim that differs from the line in nothing else tests whether
 * the reader noticed one word, not whether they understood the line.
 * Content words — a day, a number, a colour, a person — are what a heard
 * line is for, and stay.
 */
export const FUNCTION_WORDS: ReadonlySet<string> = new Set([
  "nicht", "nichts", "kein", "keine", "keinen", "keinem", "keiner", "nie", "niemand", "nein", "ja", "doch",
  "noch", "schon", "mehr", "immer", "etwas", "hier", "dort", "da", "wann", "wo", "wer", "was", "wie", "wohin", "woher",
  "kann", "kannst", "können", "könnt", "könnte", "könntest", "könnten", "muss", "musst", "müssen", "müsst", "müsste", "müssten",
  "darf", "darfst", "dürfen", "dürft", "dürfte", "soll", "sollst", "sollen", "sollte", "will", "willst", "wollen", "wollt", "wollte",
  "und", "oder", "aber", "auch", "nur", "gar", "sehr", "zu", "ob", "dass", "wenn", "weil",
]);

/** The words in which two German sentences differ, each side (case-folded). */
export function differingWords(a: string, b: string): { left: string[]; right: string[] } {
  const words = (text: string): string[] => text.toLocaleLowerCase("de").match(/[\p{L}]+/gu) ?? [];
  const [x, y] = [words(a), words(b)];
  return { left: x.filter((w) => !y.includes(w)), right: y.filter((w) => !x.includes(w)) };
}

/** Whether a claim and its sentence differ ONLY in function words (`FUNCTION_WORDS`). */
export function hingesOnFunctionWord(truth: string, miss: string): boolean {
  const { left, right } = differingWords(truth, miss);
  const all = [...left, ...right];
  return all.length > 0 && all.every((w) => FUNCTION_WORDS.has(w));
}
