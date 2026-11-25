import { SCENES } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { saysWord } from "../../text/words.ts";
import { PACK_ITEMS } from "./published.ts";
import { itemsInScope, scenesIn, scenesScope, type Scope } from "./scope.ts";
import { catalogOf, type Catalog } from "./round.ts";
import type { PracticeItem } from "./types.ts";

/**
 * The questions a sitting draws on: its scope, and — for a scene — the words
 * said in it.
 *
 * WHY A SCENE TAKES ITS WORDS. A scene's own items are its sentences: the gap,
 * the gist, the reply, the passage. The words those sentences are made of —
 * «nöd», «grad», «Znüni» — are vocabulary items with a group and no scene, so
 * "practise the handover" never asked what «grad» means, although it is said
 * three times in it. The join already exists (`scenesSayingWord`, the
 * vocabulary page's "said in"); this is that join read from the scene's side,
 * so a scene's sitting is words, sentences and expressions together.
 *
 * WHOLE WORDS, by the same rule as the vocabulary page: `si` is not said in
 * «isch».
 *
 * SERVER-SIDE ONLY. `scope.ts` travels to the browser with the chooser; the
 * packs must not travel with it.
 */
export function sittingPool(scope: Scope, items: readonly PracticeItem[] = PACK_ITEMS): PracticeItem[] {
  const own = itemsInScope(items, scope);
  if (scope.kind !== "scene" && scope.kind !== "scenes") return own;
  const ids = scope.kind === "scene" ? [scope.id] : scenesIn(scope.id);
  const scenes = SCENES.filter((s) => ids.includes(s.id));
  if (scenes.length === 0) return own;

  const said = new Map<string, boolean>();
  const saidHere = (word: string) => {
    let hit = said.get(word);
    if (hit === undefined) {
      hit = scenes.some((scene) => scene.phrases.some((phrase) => saysWord(phrase.target, word)));
      said.set(word, hit);
    }
    return hit;
  };
  return [...own, ...items.filter((item) => item.source.kind === "word" && saidHere(item.source.word))];
}

/**
 * The scenes and topics a sitting can be opened on, for the quick start: a
 * button that opened an empty sitting would be worse than one that opened
 * the general drill. Depends only on the packs, so it is computed once.
 */
export const PRACTISABLE: { scene: readonly string[]; topic: readonly string[] } = {
  scene: SCENES.filter((s) => sittingPool({ kind: "scene", id: s.id }).length > 0).map((s) => s.id),
  topic: DISPLAY.grammar
    .filter((t) => sittingPool({ kind: "topic", id: t.id }).length > 0)
    .map((t) => t.id),
};

/**
 * The questions NEXT to a sitting on one or more scenes: the other scenes of
 * the same domains, or — when the chosen scenes are their whole domain — every
 * other scene.
 *
 * WHY. A learner who chose «Am Apéro» practised inside 147 questions and
 * nothing else; the sitting never opened onto the scene beside it. The session
 * gives these a share of the new seats (`BEYOND_SHARE`) and turns to them
 * first when the scene itself has nothing new left, so a chosen situation is
 * where practice starts and not a room it cannot leave.
 *
 * Empty for every other scope: a sitting on one grammar topic, one word group
 * or ten named words promised exactly that.
 */
export function adjacentPool(scope: Scope, items: readonly PracticeItem[] = PACK_ITEMS): PracticeItem[] {
  if (scope.kind !== "scene" && scope.kind !== "scenes") return [];
  const chosen = new Set(scope.kind === "scene" ? [scope.id] : scenesIn(scope.id));
  const domains = new Set(SCENES.filter((s) => chosen.has(s.id)).map((s) => s.domain));
  const near = SCENES.filter((s) => !chosen.has(s.id) && domains.has(s.domain));
  const next = (near.length > 0 ? near : SCENES.filter((s) => !chosen.has(s.id))).map((s) => s.id);
  if (next.length === 0) return [];
  const own = new Set(sittingPool(scope, items).map((item) => item.id));
  return sittingPool(scenesScope(next), items).filter((item) => !own.has(item.id));
}

/** The words and scenes the course holds: what "met so far" is counted against (`round.ts`). */
export const CATALOG: Catalog = catalogOf(PACK_ITEMS);
