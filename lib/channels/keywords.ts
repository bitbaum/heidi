import type { TranscriptLine } from "./transcript.ts";

/**
 * Words worth listening for, named before the first listen.
 *
 * No model is asked. The clip's text is in the bridge (captions, or a
 * rendering), and the pack lists, word by word, what the bridge word is in
 * the target. So: the pack's entries whose BRIDGE form stands in the clip are
 * words the speaker probably used in their target form — "probably", because
 * a rendering says what was meant and not which word carried it, and the
 * screen says "probably" too.
 *
 * HARDEST FIRST, at most three. Hard here means hard to recognise by ear from
 * the bridge: the further the target form is from the bridge form, the less a
 * learner who reads the bridge will catch it unprepared. A word spelled the
 * same in both is nothing to prepare for, and function words are too
 * frequent to be news.
 *
 * Structural types on purpose: the page passes the projected vocabulary, the
 * tests pass three lines, and nothing here imports a pack.
 */
export type KeyWordEntry = {
  target: string;
  bridge: string;
  group?: string;
  forms?: readonly { target: string; bridge: string }[];
};

export type KeyWord = { target: string; bridge: string };

export const MAX_KEY_WORDS = 3;

const fold = (text: string) => text.toLocaleLowerCase().normalize("NFC");

function distance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let diagonal = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const above = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return prev[b.length];
}

/** 0 for the same word, 1 for nothing in common. */
export function hardness(target: string, bridge: string): number {
  const a = fold(target);
  const b = fold(bridge);
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 0 : distance(a, b) / longest;
}

export function keyWords(lines: readonly TranscriptLine[], vocabulary: readonly KeyWordEntry[], limit = MAX_KEY_WORDS): KeyWord[] {
  const said = ` ${fold(lines.map((l) => l.text).join(" ")).replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
  const found = new Map<string, KeyWord & { score: number; at: number }>();
  for (const entry of vocabulary) {
    if (entry.group === "function") continue;
    for (const pair of [{ target: entry.target, bridge: entry.bridge }, ...(entry.forms ?? [])]) {
      const bridge = fold(pair.bridge).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      if (!bridge) continue;
      const at = said.indexOf(` ${bridge} `);
      if (at < 0) continue;
      const score = hardness(pair.target, pair.bridge);
      if (score === 0) continue;
      // One row per headword: its hardest form that was actually said.
      const key = fold(entry.target);
      const had = found.get(key);
      if (!had || score > had.score) found.set(key, { target: pair.target, bridge: pair.bridge, score, at });
    }
  }
  return [...found.values()]
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .slice(0, Math.max(0, limit))
    .map(({ target, bridge }) => ({ target, bridge }));
}
