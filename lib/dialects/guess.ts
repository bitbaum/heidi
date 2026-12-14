import { guessItems, headline, type Lexicon } from "./grid.ts";

/** One round of «guess the dialect», ready to render: no atlas needed in the browser. */
export type GuessRound = {
  id: string;
  form: string;
  /** The atlas map's Standard German title: what the form means. */
  meaning: string;
  map: string;
  answer: string;
  percent: number;
  runnerUp?: { area: string; percent: number };
  /** Area ids, the answer among them, in a fixed order. */
  options: readonly string[];
};

/** A small stable hash, so the order is the same on server and browser. */
function hash(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  return h >>> 0;
}

/**
 * The rounds, mixed so neighbours are not all one area, each with four
 * options. THE WRONG OPTIONS ARE NOT RANDOM where the atlas offers better: the
 * runner-up area (the one that says it second most often) is always among
 * them, because «Bern or Solothurn?» teaches something and «Bern or Glarus?»
 * mostly does not.
 */
export function guessRounds(lexicon: Lexicon, areas: readonly string[], size = 4): GuessRound[] {
  return guessItems(lexicon)
    .map((item) => {
      const id = `${item.map.id}:${item.form}`;
      const others = areas.filter((a) => a !== item.area && a !== item.runnerUp?.area).sort((a, b) => hash(id + a) - hash(id + b));
      const options = [item.area, ...(item.runnerUp ? [item.runnerUp.area] : []), ...others].slice(0, size).sort((a, b) => hash(id + "o" + a) - hash(id + "o" + b));
      return {
        id,
        form: headline(item.form, 1),
        meaning: item.map.title,
        map: item.map.id,
        answer: item.area,
        percent: item.percent,
        ...(item.runnerUp ? { runnerUp: item.runnerUp } : {}),
        options,
      };
    })
    .sort((a, b) => hash(a.id) - hash(b.id));
}
