import type { DisplayScene } from "../../situations/display.ts";
import { runLinesOf } from "../situations/scene.ts";
import { missSets, nearMisses } from "../situations/near-miss.ts";
import { failures } from "../questions/standard.ts";
import { packInScope } from "../../variety/scope.ts";
import { bridgeGrammar } from "../../variety/pack.ts";

/** The bridge grammar of the pack in scope (`variety/scope.ts`). */
const grammar = () => bridgeGrammar(packInScope());

/**
 * THE LISTENING CHECK (testing strategy, 2026-12-16): before and after a
 * pilot, ten short lines of the sector's situations, HEARD, each answered by
 * choosing what was meant among three. It is the fide test's listening task
 * moved onto a phone — a short line, three choices, one replay on request
 * (fide Testhandbuch, pp. 4–5, 32–33) — with written meanings instead of
 * pictures.
 *
 * DIALECT ONLY WITH REAL VOICES. A browser or a model voice is never
 * dialect (`voice/variety.ts`), so a Zurich form is offered only when every
 * one of its lines has an approved recording of a person saying it, in its
 * current wording (`review/recordings.ts` `voicesOf`). Until then the check
 * says so, and the reading check (`forms.ts`) is the only one, called what
 * it is. Where a machine voice speaks the course's own language (Swiss
 * Standard German, Swiss French, English: `voice/read-aloud.ts`, `target`),
 * it reads the lines, and the screen says that it is a machine. One set is
 * never a mix of the two: people when they have recorded it all, else the
 * machine.
 *
 * WHAT MAKES BEFORE AND AFTER COMPARABLE.
 *   - Two parallel sets, A and B, paired line by line: from the same scene
 *     where it can, and of similar length.
 *   - Half the group hears A first and half B first (`setFor`), so a
 *     difference between the sets is not read as learning.
 *   - The meaning question of these lines is asked nowhere else
 *     (`held.ts`): a choice made in a run is a key remembered.
 *   - Three options, always: the meaning and two near misses, fair to a
 *     reader of the options alone (`listeningCandidates`).
 *   - Marked by the key on the server; the replay is counted, because a
 *     second hearing changes what is measured (Holzknecht & Harding).
 */

export const LISTENING_SIZE = 10;
/**
 * The fewest a set may hold. A score out of 8 says little about one person
 * (about ±0.7 logits, Linacre 2006), which is why a check result is only
 * ever shown for a group (`check/store.ts`); 8 is what care's fair heard
 * lines fill (16 on 2026-12-16), and a set is never padded with an unfair one.
 */
export const LISTENING_MIN = 8;
export const LISTEN_SETS = ["A", "B"] as const;
export type ListenSet = (typeof LISTEN_SETS)[number];

export type ListenItem = {
  id: string;
  scene: string;
  line: number;
  /** The Zurich line, as said. Never shown before the answer. */
  said: string;
  options: string[];
  answer: number;
};

export type ListeningForms = Record<ListenSet, ListenItem[]>;

/** Words that point at a place without naming it: Zurich «da» covers all of them. */
const PLACE = new Set(["hier", "dort", "da", "dorthin", "hierher", "dahin"]);

/** Whether two sentences differ only in such pointing words. */
function onlyPlace(a: string, b: string): boolean {
  const words = (t: string) => t.toLowerCase().match(/\p{L}+/gu) ?? [];
  const x = words(a);
  const y = words(b);
  if (x.length !== y.length) return false;
  const diff = x.map((w, i) => [w, y[i]!] as const).filter(([u, v]) => u !== v);
  return diff.length > 0 && diff.every(([u, v]) => PLACE.has(u) && PLACE.has(v));
}

function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * Every heard line of these scenes with a fair three-way «What is meant?»
 * BY EAR: the meaning and two near misses (`near-miss.ts`, each the meaning
 * with one thing turned: a day, a number, a «not»), none of which a reader
 * of the three options alone can pick out (`questions/standard.ts`, asked
 * with no prompt: the line is heard, not shown, so a solver that matches the
 * line's look-alike words has nothing to match).
 *
 * Not the run's «What is meant?» (`scene.ts` `pickOf`): that one rightly
 * drops a line whose WRITTEN words give its meaning away, which is the
 * wrong filter for a line nobody reads. Measured 2026-12-16 on care: the
 * run's filter left 1 such line of 156 heard; this one leaves enough.
 */
export function listeningCandidates(scenes: readonly DisplayScene[]): ListenItem[] {
  const out: ListenItem[] = [];
  for (const scene of scenes) {
    for (const line of runLinesOf(scene)) {
      if (line.direction !== "hear") continue;
      const id = `listen:${scene.id}:${line.index}`;
      // Not a miss that only moves «hier» and «dort»: Zurich «da» is either,
      // so a learner who understood could not tell the right one from it
      // (2026-12-16: «Es sticht da vorne» offered «hier vorne» and «dort vorne»).
      // Several draws of the tables, so one word can come turned two ways («zwölf», «elf»).
      const drawn = [id, `${id}:2`, `${id}:3`].flatMap((key) => nearMisses(line.bridge, key, grammar()?.nearMiss, 6));
      const misses = [...new Set(drawn)].filter((made) => !onlyPlace(line.bridge, made));
      let found: { options: string[]; answer: number } | null = null;
      for (const wrong of missSets(line.bridge, misses)) {
        const options = [line.bridge, ...wrong].sort((a, b) => hash(`${a}:${id}`) - hash(`${b}:${id}`));
        const answer = options.indexOf(line.bridge);
        if (failures({ prompt: "", options, answer }, { grammar: grammar() }).length === 0) {
          found = { options, answer };
          break;
        }
      }
      if (!found) continue;
      const { options, answer } = found;
      out.push({ id, scene: scene.id, line: line.index, said: line.target, options, answer });
    }
  }
  return out;
}

/**
 * Two parallel sets of `size`, or null when the candidates cannot fill them.
 * Within a scene the lines are paired by length (a long line is harder to
 * hold); scenes take turns, so neither set is one scene's.
 */
export function listeningForms(candidates: readonly ListenItem[], size = LISTENING_SIZE, min = LISTENING_MIN): ListeningForms | null {
  const byScene = new Map<string, ListenItem[]>();
  for (const item of candidates) byScene.set(item.scene, [...(byScene.get(item.scene) ?? []), item]);
  const pairs: [ListenItem, ListenItem][] = [];
  // Which of the two goes to A is decided by the pair, not always the shorter.
  const pairOf = (a: ListenItem, b: ListenItem): [ListenItem, ListenItem] => (hash(a.id) % 2 === 1 ? [b, a] : [a, b]);
  const leftOver: ListenItem[] = [];
  for (const [, list] of [...byScene].sort((a, b) => hash(a[0]) - hash(b[0]))) {
    const sorted = [...list].sort((a, b) => a.said.length - b.said.length || hash(a.id) - hash(b.id));
    for (let i = 0; i + 1 < sorted.length; i += 2) pairs.push(pairOf(sorted[i]!, sorted[i + 1]!));
    if (sorted.length % 2 === 1) leftOver.push(sorted.at(-1)!);
  }
  // A scene's odd line out is paired with another scene's, by length.
  const rest = leftOver.sort((a, b) => a.said.length - b.said.length || hash(a.id) - hash(b.id));
  for (let i = 0; i + 1 < rest.length; i += 2) pairs.push(pairOf(rest[i]!, rest[i + 1]!));
  // Scenes take turns: the k-th pair of every scene before any (k+1)-th.
  const sceneRank = new Map<string, number>();
  const ranked = pairs.map((pair) => {
    const k = sceneRank.get(pair[0].scene) ?? 0;
    sceneRank.set(pair[0].scene, k + 1);
    return { pair, k };
  });
  const chosen = ranked
    .sort((a, b) => a.k - b.k || hash(a.pair[0].id) - hash(b.pair[0].id))
    .slice(0, size)
    .map((r) => r.pair);
  if (chosen.length < min) return null;
  return { A: chosen.map((p) => p[0]), B: chosen.map((p) => p[1]) };
}

/** Every `<scene>:<line>` a listening check asks: held out of runs and the reading shelf. */
export function listeningLineKeys(forms: Iterable<ListeningForms>): Set<string> {
  const keys = new Set<string>();
  for (const f of forms) for (const set of LISTEN_SETS) for (const item of f[set]) keys.add(`${item.scene}:${item.line}`);
  return keys;
}

/**
 * Which set a person hears first: half of a group A, half B, stable per
 * person. «after» is the other set. Counterbalancing, so the two sets'
 * difference in difficulty can be told from learning.
 */
export function setFor(actorId: string, form: "before" | "after"): ListenSet {
  const first: ListenSet = hash(actorId) % 2 === 0 ? "A" : "B";
  return form === "before" ? first : first === "A" ? "B" : "A";
}

/** The lines a set needs recorded, as the recording invitation lists them. */
export function recordingNeeds(forms: ListeningForms): { scene: string; line: number; said: string }[] {
  return LISTEN_SETS.flatMap((set) => forms[set].map(({ scene, line, said }) => ({ scene, line, said })));
}

export type Voiced = { id: string; scene: string; line: number };

/**
 * A set with the recording each line is heard in, or the lines still
 * missing one. Ready only when none is missing: one line in another kind of
 * voice than the rest would be a different task.
 */
export function voicedSet(items: readonly ListenItem[], voices: readonly Voiced[]): { ready: true; audio: string[] } | { ready: false; missing: ListenItem[] } {
  const audio: string[] = [];
  const missing: ListenItem[] = [];
  for (const item of items) {
    const voice = voices.find((v) => v.scene === item.scene && v.line === item.line);
    if (voice) audio.push(voice.id);
    else missing.push(item);
  }
  return missing.length === 0 ? { ready: true, audio } : { ready: false, missing };
}

export type ListenResult = { right: number; total: number; correct: boolean[] };

/** Marks a set: a missing or impossible pick is wrong, so a score is always out of the whole set. */
export function markListening(items: readonly ListenItem[], picks: readonly unknown[]): ListenResult {
  const correct = items.map((item, i) => typeof picks[i] === "number" && picks[i] === item.answer);
  return { right: correct.filter(Boolean).length, total: items.length, correct };
}
