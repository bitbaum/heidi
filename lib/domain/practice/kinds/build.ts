import type { SituationPack } from "../../../situations/pack.ts";
import { bridgeGrammar, type NearMissTables } from "../../../variety/pack.ts";
import type { BuildItem, VerifyItem } from "../types.ts";
import type { ExerciseKind, Material } from "./kind.ts";
import { nearMisses } from "../../situations/near-miss.ts";
import { drillBuilds } from "./drill.ts";
import { tokensOf } from "../../../text/words.ts";

/**
 * A line's words as tiles, the sentence's punctuation kept on its word
 * (`tokensOf`: a word per tile in a script without spaces too).
 */
export function tilesOf(line: string, locale?: string): string[] {
  return tokensOf(line, locale);
}

/** For comparing an order: case and the punctuation around words do not count. */
export function sameWords(a: readonly string[], b: readonly string[], locale: string): boolean {
  const norm = (w: string) => w.toLocaleLowerCase(locale).replace(/^[«»„“"'(]+|[«»„“"'),.!?;:—–]+$/g, "");
  return a.length === b.length && a.every((w, i) => norm(w) === norm(b[i]));
}

/** A small stable number from a string, so generation needs no dice. */
function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** `locale` is the pack's `orthography.locale`: the rule its text is case-folded by. */
export function buildItems(packs: readonly SituationPack[], locale: string): BuildItem[] {
  const items: BuildItem[] = [];
  for (const pack of packs) {
    for (const scene of pack.situations) {
      const said = scene.phrases.map((phrase, index) => ({ phrase, index })).filter(({ phrase }) => phrase.direction === "say");
      for (const { phrase, index } of said) {
        const words = tilesOf(phrase.target);
        if (words.length < 3 || words.length > 9) continue;
        const mine = new Set(words.map((w) => w.toLocaleLowerCase(locale)));
        // One word from another line of the same scene that this line does not use.
        const pool = said
          .filter((other) => other.index !== index)
          .flatMap((other) => tilesOf(other.phrase.target))
          .filter((w) => w.length > 2 && !mine.has(w.toLocaleLowerCase(locale)) && !/[.!?,]$/.test(w));
        const extra = pool.length ? [pool[hash(`${scene.id}:${index}`) % pool.length]] : [];
        items.push({
          id: `build:${scene.id}:${index}`,
          kind: "build",
          marking: "objective",
          prompt: phrase.bridge,
          words,
          extra,
          answer: phrase.target,
          source: { kind: "situation", scene: scene.id, line: index, ...(phrase.grammar ? { topic: phrase.grammar } : {}) },
        });
      }
    }
  }
  return items;
}

/**
 * Whether a wrong meaning can be rejected without understanding the line: one
 * is a question and the other is not, or one is more than twice as long as
 * the other. Both are visible before a single word has been read.
 */
export function givesItselfAway(truth: string, offered: string): boolean {
  const asks = (text: string) => text.trim().endsWith("?");
  if (asks(truth) !== asks(offered)) return true;
  const a = tilesOf(truth).length;
  const b = tilesOf(offered).length;
  return Math.max(a, b) > 2 * Math.min(a, b);
}

/** A «Stimmt das?» whose wrong meaning gives itself away. A true one never does. */
export function weakVerify(item: Pick<VerifyItem, "correct" | "truth" | "meaning">): boolean {
  return !item.correct && givesItselfAway(item.truth, item.meaning);
}

/**
 * «Stimmt das?» for every heard line.
 *
 * THE FALSE CLAIM IS THE LINE'S OWN MEANING WITH ONE THING TURNED
 * (`near-miss.ts`): «Darf ich …?» as «Muss ich …?», Tuesday as Sunday, the
 * negation out. It used to be another line of the scene — «Chumm guet hei!»
 * claimed to mean "Ah, Sie sind die mit dem Velo." (owner's phone,
 * 2026-12-03) — which anyone rejects without reading a word of Zurich German:
 * measured, a reader going by how much line and claim look alike was right
 * 96% of the time. Now the claim looks as much like the line either way, and
 * only the one word the meaning turns on («törf», «mues», «nöd») decides.
 *
 * Where no near miss can be made, the line is asked TRUE: an unrelated
 * pairing asks nothing, so it is not offered. Lines with a near miss are
 * asked false, which keeps the two answers close to level over the course.
 *
 * `tables` are the bridge's near-miss tables (`BridgeGrammar.nearMiss`);
 * without them no line is turned.
 */
export function verifyItems(packs: readonly SituationPack[], tables: NearMissTables | undefined): VerifyItem[] {
  const items: VerifyItem[] = [];
  for (const pack of packs) {
    for (const scene of pack.situations) {
      const heard = scene.phrases.map((phrase, index) => ({ phrase, index })).filter(({ phrase }) => phrase.direction === "hear");
      for (const { phrase, index } of heard) {
        const id = `verify:${scene.id}:${index}`;
        const near = nearMisses(phrase.bridge, id, tables, 1, phrase.target);
        // A line that CAN be turned is asked true or false by a coin that
        // depends on nothing the learner sees (a hash of the id): true on
        // exactly the lines where no false claim could be made was the flaw
        // the owner found (2026-12-05) — the shape of the line gave the answer.
        const correct = near.length === 0 || hash(`${id}:claim`) % 2 === 0;
        const meaning = correct ? phrase.bridge : near[0]!;
        items.push({
          id,
          kind: "verify",
          marking: "objective",
          said: phrase.target,
          meaning,
          truth: phrase.bridge,
          correct,
          ...(near[0] ? { near: near[0] } : {}),
          source: { kind: "situation", scene: scene.id, line: index, ...(phrase.grammar ? { topic: phrase.grammar } : {}) },
        });
      }
    }
  }
  return items;
}

export const BUILD: ExerciseKind = {
  id: "build",
  answering: "tap",
  decisions: "several",
  marking: "objective",
  fromPack: true,
  // The grammar topics' word-order drills come after (`drill.ts`): the same tiles, another shelf.
  generate: (material: Material) => [...buildItems(material.situations, material.pack.orthography.locale), ...drillBuilds(material.pack, tilesOf)],
};

export const VERIFY: ExerciseKind = {
  id: "verify",
  answering: "tap",
  decisions: "one",
  marking: "objective",
  fromPack: true,
  generate: (material: Material) => verifyItems(material.situations, bridgeGrammar(material.pack)?.nearMiss),
};
