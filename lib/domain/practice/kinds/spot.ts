import type { SituationPack } from "../../../situations/pack.ts";
import type { VarietyPack } from "../../../variety/pack.ts";
import { lookalikes, writtenWords } from "../../../variety/lookalike.ts";
import type { SpotItem } from "../types.ts";
import { tilesOf } from "./build.ts";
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
        const made = lookalikes(phrase.target, pack, { written }).filter((l) => l.kind === "standard");
        if (made.length === 0) continue;
        seen.add(phrase.target);
        // The one word ending in «-en» is found by its ending alone; where
        // the line has another look-alike, that one is asked instead.
        const loneEn = (l: (typeof made)[number]) => {
          const ends = tilesOf(l.line).filter((w) => /en\P{L}*$/u.test(w));
          return ends.length === 1 && /en$/i.test(l.to);
        };
        const fair = made.filter((l) => !loneEn(l));
        const pool = fair.length > 0 ? fair : made;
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
          right: tiles[at]!,
          line: phrase.target,
          bridge: phrase.bridge,
          source: { kind: "situation", scene: scene.id, line: index, ...(phrase.grammar ? { topic: phrase.grammar } : {}) },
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
