/**
 * What an organisation gets for its kind of work: a MODULE.
 *
 * Owner, 2026-12-01: "these B2B modules will teach people typical phrases,
 * typical vocabulary, typical situations … before we start recording, we
 * need to actually write them." So a module is the situations a kind of
 * organisation's people meet (`sectors.ts`), the lines in them, the words
 * those lines use, and how far it has come on the way every line goes:
 * written, read by a native speaker, recorded by a real voice.
 *
 * Read from the packs, never typed: a figure on a page that sells is a
 * figure the product has. Pure.
 */
import type { DisplayPhrase, DisplayScene } from "../../situations/display.ts";

export type ModuleWord = { target: string; bridge: string };

export type ModuleStatus = {
  situations: number;
  /** Written for this kind of organisation, as opposed to borrowed from everyday life. */
  own: number;
  lines: number;
  /** Lines a native speaker has read (`Provenance`). */
  reviewed: number;
  /** Lines a real person has recorded. None yet: recording comes after review. */
  recorded: number;
};

export type Module = {
  status: ModuleStatus;
  /** Lines the people will HEAR, one from each situation in turn: what the module is for. */
  sample: readonly DisplayPhrase[];
  /** Words of the course's vocabulary that the module's lines use, in order of first use. */
  words: readonly ModuleWord[];
};

const tokens = (text: string) => text.toLocaleLowerCase().split(/[^\p{L}]+/u).filter(Boolean);

export function moduleOf(
  sectorId: string,
  scenes: readonly DisplayScene[],
  vocabulary: readonly ModuleWord[],
  limits: { sample?: number; words?: number } = {},
  /**
   * Words with two meanings (`DISPLAY.senses`): listed with both, «mir: wir ·
   * mir», because the page's own lines use either («Mir tuet de Chopf weh»
   * is "mir", not "wir"). One meaning alone was wrong beside such a line
   * (seen on the care page, 2026-12-14).
   */
  senses: Readonly<Record<string, { other: string }>> = {},
): Module {
  const lines = scenes.flatMap((scene) => scene.phrases);
  const status: ModuleStatus = {
    situations: scenes.length,
    own: scenes.filter((scene) => scene.domain === sectorId).length,
    lines: lines.length,
    reviewed: scenes.reduce((sum, scene) => sum + scene.review.reviewed, 0),
    recorded: 0,
  };

  // One heard line per situation, then a second round, until the sample is full.
  const sampleMax = limits.sample ?? 6;
  const heard = scenes.map((scene) => scene.phrases.filter((p) => p.direction === "hear" && tokens(p.target).length >= 3));
  const sample: DisplayPhrase[] = [];
  for (let round = 0; sample.length < sampleMax && heard.some((list) => list.length > round); round++) {
    for (const list of heard) {
      if (sample.length >= sampleMax) break;
      const line = list[round];
      if (line) sample.push(line);
    }
  }

  // A headword counts when the lines use it as a word; first use decides the order.
  const wordsMax = limits.words ?? 18;
  const used = new Map<string, number>();
  lines.forEach((line, index) => {
    for (const token of tokens(line.target)) if (!used.has(token)) used.set(token, index);
  });
  const words = vocabulary
    .filter((entry) => /^\p{L}+$/u.test(entry.target) && entry.target.length >= 3 && used.has(entry.target.toLocaleLowerCase()))
    .sort((a, b) => used.get(a.target.toLocaleLowerCase())! - used.get(b.target.toLocaleLowerCase())!)
    .slice(0, wordsMax)
    .map((entry) => {
      const other = senses[entry.target.toLocaleLowerCase()]?.other;
      return { target: entry.target, bridge: other && other !== entry.bridge ? `${entry.bridge} · ${other}` : entry.bridge };
    });

  return { status, sample, words };
}
