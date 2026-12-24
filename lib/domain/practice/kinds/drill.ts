import type { GrammarDrill, VarietyPack } from "../../../variety/pack.ts";
import { PICK_OPTIONS, type BuildItem, type PickItem, type TranslateItem } from "../types.ts";
import { blank } from "./text.ts";

/**
 * A grammar topic's drill set (`GrammarTopic.drills`), one question each.
 *
 * NO NEW KIND OF QUESTION. A drill is asked as one of three kinds the
 * sitting already knows how to show, mark and level: a `pick` (the sentence
 * with one form cut out and four to choose from), a `build` (the sentence
 * from its tiles) or a `translate` (the sentence written whole). What is new
 * is where the material comes from: a set written for practice, so a topic
 * is forty questions and not the six its three examples made.
 *
 * ONE SENTENCE, ONE QUESTION. A drill is asked the one way its author chose,
 * never also the other two: the same line as a choice and then as tiles
 * would give its own answer away inside a sitting, which keys «asked
 * already» on the question.
 *
 * THE ID IS `<kind>:drill:<topic>:<drill id>` and is permanent: it keys the
 * learner's schedule and history. The drill's own id is in it, not its
 * position, so a set can grow or be reordered without touching anybody's
 * record.
 *
 * THE WRONG OPTIONS ARE THE AUTHOR'S, in the author's order; only the place
 * of the right one is computed, from the sentence, so the same question
 * looks the same twice and the answer is not always first.
 */
const source = (topic: string) => ({ kind: "grammar" as const, topic });

function hash(text: string): number {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Whether a drill can be asked the way it says: a `choose` needs its gap in the line and enough wrong options. */
export function askable(drill: GrammarDrill): boolean {
  if (drill.ask !== "choose") return true;
  const gap = drill.gap ?? "";
  return gap !== "" && blank(drill.target, gap) !== drill.target && (drill.decoys ?? []).length === PICK_OPTIONS - 1;
}

export function drillPicks(pack: VarietyPack): PickItem[] {
  const items: PickItem[] = [];
  for (const topic of pack.grammar ?? []) {
    for (const drill of topic.drills ?? []) {
      if (drill.ask !== "choose" || !askable(drill)) continue;
      const answer = hash(`${topic.id}:${drill.id}`) % PICK_OPTIONS;
      const options = [...(drill.decoys ?? [])];
      options.splice(answer, 0, drill.gap!);
      items.push({
        id: `pick:drill:${topic.id}:${drill.id}`,
        kind: "pick",
        marking: "objective",
        prompt: blank(drill.target, drill.gap!),
        bridge: drill.bridge,
        options,
        answer,
        source: source(topic.id),
      });
    }
  }
  return items;
}

/** `tilesOf` is `build.ts`'s, handed in: that module asks for these, so this one does not import it back. */
export function drillBuilds(pack: VarietyPack, tilesOf: (line: string) => string[]): BuildItem[] {
  const items: BuildItem[] = [];
  for (const topic of pack.grammar ?? []) {
    for (const drill of topic.drills ?? []) {
      if (drill.ask !== "build") continue;
      items.push({
        id: `build:drill:${topic.id}:${drill.id}`,
        kind: "build",
        marking: "objective",
        prompt: drill.bridge,
        words: tilesOf(drill.target),
        extra: [...(drill.decoys ?? [])],
        answer: drill.target,
        source: source(topic.id),
      });
    }
  }
  return items;
}

export function drillWrites(pack: VarietyPack): TranslateItem[] {
  const items: TranslateItem[] = [];
  for (const topic of pack.grammar ?? []) {
    for (const drill of topic.drills ?? []) {
      if (drill.ask !== "write") continue;
      items.push({
        id: `translate:drill:${topic.id}:${drill.id}`,
        kind: "translate",
        marking: "self",
        prompt: drill.bridge,
        answer: drill.target,
        source: source(topic.id),
      });
    }
  }
  return items;
}

/**
 * Whether a question came from a drill set. Read off the id, which another
 * course's questions carry behind its own name (`de-ch/pick:drill:…`,
 * `scopedId`): matching from the start of the id alone answered «no» for
 * every course but the first.
 */
export function fromDrillSet(item: { id: string }): boolean {
  return /(?:^|\/)(pick|build|translate):drill:/.test(item.id);
}
