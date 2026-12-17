import type { SituationPack } from "../../../situations/pack.ts";
import type { VarietyPack } from "../../../variety/pack.ts";
import { lookalikes, writtenWords } from "../../../variety/lookalike.ts";
import type { SpotItem } from "../types.ts";
import { tilesOf } from "./build.ts";
import { bare } from "../../../text/words.ts";
import type { ExerciseKind, Material } from "./kind.ts";

/**
 * «Find the German word» (`SpotItem`): each line of the scenes that has a
 * certainly-wrong standard look-alike becomes one, the look-alike drawn by a
 * hash of the line so a test sees the same one twice.
 *
 * The line must still read as a line: one tile differs, nothing else moves,
 * and a line of fewer than three words is left out (two words are a coin).
 */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/**
 * Whether two words differ only in how they are written: a vowel elided
 * («bestelle» / «bstelle», «gehört» / «ghört») or e and i, ä and e, ie and i
 * swapped. Swiss German has no fixed spelling, so such a word is never the
 * one to find as «not Zurich German» (owner, 2026-12-03): only a word that
 * is a different word of the standard is.
 */
export function spellingOnly(a: string, b: string, orthography: Pick<VarietyPack["orthography"], "vowels">): boolean {
  const v = orthography.vowels;
  // A variety that names no vowels to swap: two spellings are two words.
  if (!v) return false;
  const any = new RegExp(v.letters.source, "gu");
  const weak = new RegExp(v.weak.source, "gu");
  const merged = (w: string) => v.merges.reduce((out, [from, to]) => out.replaceAll(from, to), bare(w).toLowerCase());
  const skeleton = (w: string) => merged(w).replace(any, "");
  const vowels = (w: string) => [...merged(w)].filter((c) => v.letters.test(c)).join("").replace(weak, v.weakAs);
  if (skeleton(a) !== skeleton(b)) return false;
  // Same consonants: the same word unless a full vowel changed (a → o).
  const [x, y] = [vowels(a), vowels(b)];
  const shorter = x.length <= y.length ? x : y;
  const longer = x.length <= y.length ? y : x;
  let i = 0;
  for (const c of longer) if (i < shorter.length && shorter[i] === c) i++;
  return i === shorter.length && [...longer].filter((c) => c !== v.weakAs).length === [...shorter].filter((c) => c !== v.weakAs).length;
}

export function spotItems(pack: VarietyPack, situations: readonly SituationPack[]): SpotItem[] {
  const written = writtenWords([
    ...situations.flatMap((p) => p.situations.flatMap((scene) => scene.phrases.map((phrase) => phrase.target))),
    ...(pack.vocabulary ?? []).flatMap((entry) => [entry.target, ...(entry.forms ?? []).map((f) => f.target), ...(entry.example ? [entry.example.target] : [])]),
  ]);
  const items: SpotItem[] = [];
  const seen = new Set<string>();
  for (const p of situations) {
    for (const scene of p.situations) {
      for (const [index, phrase] of scene.phrases.entries()) {
        const tiles = tilesOf(phrase.target);
        if (tiles.length < 3 || seen.has(phrase.target)) continue;
        // Not a word the line's own German has too: «mir» in «Chönd Sie mir e
        // Offerte schicke?» is «mir», and «wir» planted there is nonsense in
        // any German, not a word to find (2026-12-16).
        const bridgeHas = new Set(phrase.bridge.toLocaleLowerCase("de").match(/\p{L}+/gu) ?? []);
        const made = lookalikes(phrase.target, pack, { written }).filter(
          (l) => l.kind === "standard" && !spellingOnly(l.from, l.to, pack.orthography) && !bridgeHas.has(l.from.toLocaleLowerCase("de")),
        );
        if (made.length === 0) continue;
        seen.add(phrase.target);
        // The one word ending in «-en» is found by its ending alone; where
        // the line has another look-alike, that one is asked instead.
        const loneEn = (l: (typeof made)[number]) => {
          const ends = tilesOf(l.line).filter((w) => /en\P{L}*$/u.test(w));
          return ends.length === 1 && /en$/i.test(l.to);
        };
        // The one word ending in «-en» is found by its ending, not known:
        // such a line has no fair spot («bestellen?» in «… en Zopf bstelle?»).
        const pool = made.filter((l) => !loneEn(l));
        if (pool.length === 0) continue;
        const slip = pool[hash(`${scene.id}:${index}`) % pool.length]!;
        const words = tilesOf(slip.line);
        const at = words.findIndex((w, i) => w !== tiles[i]);
        if (words.length !== tiles.length || at < 0 || words.filter((w, i) => w !== tiles[i]).length !== 1) continue;
        items.push({
          id: `spot:${scene.id}:${index}`,
          kind: "spot",
          marking: "objective",
          words,
          answer: at,
          right: bare(tiles[at]!),
          line: phrase.target,
          bridge: phrase.bridge,
          // NOT THE LINE'S GRAMMAR TOPIC. The line's topic is what the line
          // teaches, and the word planted in it is any look-alike: «noch» in
          // «Was bruuched Sie no vo mir?» was explained under «THE RULE:
          // question words» (played at 390px, 2026-12-17). The look-alike's
          // own note («noch» is Standard German, «no» here) is the reason.
          source: { kind: "situation", scene: scene.id, line: index },
        });
      }
    }
  }
  return items;
}

export const SPOT: ExerciseKind = {
  id: "spot",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => spotItems(material.pack, material.situations),
};
