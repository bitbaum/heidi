import { DOMAINS, SCENES } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { saysWord } from "../../text/words.ts";
import { ASKED_ITEMS } from "./published.ts";
import { askedAlone } from "../questions/bank.ts";
import { itemsInScope, scenesIn, type Scope } from "./scope.ts";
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
 * A SCENE'S SITTING ASKS ABOUT THE SCENE'S OWN LINES. The join brought the
 * word, and the word's question brought its sentence with it: «nöd» is said in
 * the handover, its gap question is cut into «Händ Sie s ____ chliiner?», and
 * so a sitting on the handover asked about a line from the till. A word
 * question whose sentence is a line of a scene outside the scope is left out;
 * the word is still asked, by its card, its meaning and its forms. (The WRONG
 * replies of a "which reply fits" question are lines from other scenes on
 * purpose — `reply.ts` — and stay: they are what the question is not about.)
 *
 * SERVER-SIDE ONLY. `scope.ts` travels to the browser with the chooser; the
 * packs must not travel with it.
 */
/**
 * The standard (`questions/standard.ts`): a «Stimmt das?» about a line read
 * off its German is not asked on its own (`askedAlone`).
 */
export function sittingPool(scope: Scope, items: readonly PracticeItem[] = ASKED_ITEMS): PracticeItem[] {
  return poolOf(scope, items).filter(askedAlone).filter(notAClaim);
}

/**
 * NO «STIMMT DAS?» IN A SITTING, A TEST OR A GAME (owner, 2026-12-05, «Am
 * Sunntig wird nöd gwäsche.» = «Am Sonntag wird gewaschen.»: "this question is
 * useless"). Audited: every false claim differs from its line in ONE word
 * (291 of them; 179 turn on a function word — nöd, törf, dört, scho — and the
 * rest on a day, a number or a person), and a true one exists only where no
 * false one could be made, so "true" was the answer whenever the cognates
 * agreed. Each heard line is practised by producing it instead: the fill-the-
 * gap, write and build kinds ask the same line and show it whole with its
 * grammar point afterwards (`true-false-audit.test.ts` holds that for every
 * line). The claim stays in the bank as the line's ledger item, and a
 * situation run still follows the line, which it asks another way.
 */
export function notAClaim(item: PracticeItem): boolean {
  return item.kind !== "verify";
}

function poolOf(scope: Scope, items: readonly PracticeItem[]): PracticeItem[] {
  if (scope.kind === "module") {
    // An area is its scenes: their lines, and the words said in them.
    const ids = new Set(moduleScenes(scope.id));
    return scenePool([...ids], items.filter((item) => item.source.kind === "situation" && ids.has(item.source.scene)), items);
  }
  const own = itemsInScope(items, scope);
  if (scope.kind !== "scene" && scope.kind !== "scenes") return own;
  return scenePool(scope.kind === "scene" ? [scope.id] : scenesIn(scope.id), own, items);
}

/** The scenes of one situation area (`DOMAINS`), in the order the area lists them; none for an unknown id. */
export function moduleScenes(id: string): string[] {
  return DOMAINS.find((domain) => domain.id === id)?.scenes.map((scene) => scene.id) ?? [];
}

/** A scenes sitting: its own items, and the words said in those scenes. */
function scenePool(ids: readonly string[], own: PracticeItem[], items: readonly PracticeItem[]): PracticeItem[] {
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
  // A word question that quotes a scene quotes one of THESE scenes, or none.
  const chosen = new Set(scenes.map((scene) => scene.id));
  const fromElsewhere = (item: PracticeItem) => item.kind === "pick" && item.scene !== undefined && !chosen.has(item.scene);
  return [
    ...own,
    ...items.filter((item) => item.source.kind === "word" && saidHere(item.source.word) && !fromElsewhere(item)),
  ];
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
 * The questions next to a sitting: none, for every scope.
 *
 * This used to hand a scene's sitting the other scenes of its domain, a
 * quarter of the seats (`BEYOND_SHARE`), so that a chosen situation was "not a
 * room it cannot leave". What the learner met was a question from a situation
 * they had not opened, in the middle of the one they had — a line from another
 * shift inside "practise the handover". A sitting on a scene is that scene.
 * The way out of the room is stated once, at the end, as ONE next situation
 * with its reason (`nextSituation` in `lib/domain/situations/next.ts`).
 *
 * Kept as a function because the session screen asks for it; `planSession`
 * still knows how to seat `beyond` questions when a caller has a reason to
 * pass some.
 */
export function adjacentPool(scope: Scope, items: readonly PracticeItem[] = ASKED_ITEMS): PracticeItem[] {
  void scope;
  void items;
  return [];
}

/** The words and scenes the course holds: what "met so far" is counted against (`round.ts`). */
export const CATALOG: Catalog = catalogOf(ASKED_ITEMS);
