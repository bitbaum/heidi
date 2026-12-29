import { DOMAINS as DEFAULT_DOMAINS, SCENES as DEFAULT_SCENES, type DisplayDomain, type DisplayScene } from "../../situations/display.ts";
import { DISPLAY } from "../../variety/display.ts";
import { saysWord } from "../../text/words.ts";
import { ASKED_ITEMS } from "./published.ts";
import { askedAlone as defaultAskedAlone } from "../questions/bank.ts";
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
 * «STIMMT DAS?» IS BACK IN A SITTING, CHANGED (owner, 2026-12-14: "if they
 * can be made challenging and helpful … you can put them back"). It was cut
 * on 2026-12-05 («Am Sunntig wird nöd gwäsche.» = «Am Sonntag wird
 * gewaschen.»: "this question is useless") for two faults, both fixed:
 *   - "True" was predictable: a claim was true exactly where no false one
 *     could be made. Now a line that can be turned is asked true or false by
 *     a hash (`verifyItems`), and a true claim is asked alone only on such a
 *     line (`askedAlone`), so the shape of the line no longer gives the answer.
 *   - "False" ended at "false". Now the learner then taps the wrong word, and
 *     sees the true meaning (`VerifyView`): the one word the claim turns on —
 *     nöd, törf, scho — is the point, not a trick.
 * `askedAlone` keeps only claims that turn on an opaque word of the line.
 */
/**
 * The standard (`questions/standard.ts`): a «Stimmt das?» about a line read
 * off its German is not asked on its own (`askedAlone`).
 */
/** What a course's pool is drawn from: its asked questions, its scenes and sectors, its grammar topics and its standard. */
export type PoolSource = {
  asked: readonly PracticeItem[];
  scenes: readonly DisplayScene[];
  domains: readonly DisplayDomain[];
  topics: readonly { id: string }[];
  askedAlone: (item: PracticeItem) => boolean;
};

/** A course's pools (`courseData(id).pool`); the module-level functions below are the build's own course's. */
export type Pool = {
  sittingPool(scope: Scope, items?: readonly PracticeItem[]): PracticeItem[];
  adjacentPool(scope: Scope, items?: readonly PracticeItem[]): PracticeItem[];
  moduleScenes(id: string): string[];
  readonly practisable: { scene: readonly string[]; topic: readonly string[] };
  readonly catalog: Catalog;
};

export function poolOf(source: PoolSource): Pool {
  const { asked, scenes: SCENES, domains: DOMAINS, askedAlone } = source;

  function sittingPool(scope: Scope, items: readonly PracticeItem[] = asked): PracticeItem[] {
    return scopePool(scope, items).filter(askedAlone);
  }

  function scopePool(scope: Scope, items: readonly PracticeItem[]): PracticeItem[] {
    if (scope.kind === "module") {
      // An area is its scenes: their lines, and the words said in them.
      const ids = new Set(moduleScenes(scope.id));
      return scenePool([...ids], items.filter((item) => item.source.kind === "situation" && ids.has(item.source.scene)), items);
    }
    const own = itemsInScope(items, scope);
    if (scope.kind !== "scene" && scope.kind !== "scenes") return own;
    return scenePool(scope.kind === "scene" ? [scope.id] : scenesIn(scope.id), own, items);
  }

  function moduleScenes(id: string): string[] {
    return DOMAINS.find((domain) => domain.id === id)?.scenes.map((scene) => scene.id) ?? [];
  }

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
    // Same-language meaning questions belong to vocabulary practice.
    return [
      ...own,
      ...items.filter((item) => item.source.kind === "word" && !(item.kind === "meaning" && item.relation) && saidHere(item.source.word) && !fromElsewhere(item)),
    ];
  }

  // Built when first read: the scenes and topics a sitting can be opened on,
  // and the words and scenes "met so far" is counted against.
  let practisable: Pool["practisable"] | undefined;
  let catalog: Catalog | undefined;

  return {
    sittingPool,
    adjacentPool(scope: Scope, items: readonly PracticeItem[] = asked): PracticeItem[] {
      void scope;
      void items;
      return [];
    },
    moduleScenes,
    get practisable() {
      practisable ??= {
        scene: SCENES.filter((s) => sittingPool({ kind: "scene", id: s.id }).length > 0).map((s) => s.id),
        topic: source.topics.filter((t) => sittingPool({ kind: "topic", id: t.id }).length > 0).map((t) => t.id),
      };
      return practisable;
    },
    get catalog() {
      catalog ??= catalogOf(asked);
      return catalog;
    },
  };
}

/** The build's own course's pool. */
export const DEFAULT_POOL: Pool = poolOf({ asked: ASKED_ITEMS, scenes: DEFAULT_SCENES, domains: DEFAULT_DOMAINS, topics: DISPLAY.grammar, askedAlone: defaultAskedAlone });

export function sittingPool(scope: Scope, items: readonly PracticeItem[] = ASKED_ITEMS): PracticeItem[] {
  return DEFAULT_POOL.sittingPool(scope, items);
}

/** The scenes of one situation area (`DOMAINS`), in the order the area lists them; none for an unknown id. */
export function moduleScenes(id: string): string[] {
  return DEFAULT_POOL.moduleScenes(id);
}

/**
 * The scenes and topics a sitting can be opened on, for the quick start: a
 * button that opened an empty sitting would be worse than one that opened
 * the general drill. Depends only on the packs, so it is computed once.
 */
export const PRACTISABLE: { scene: readonly string[]; topic: readonly string[] } = DEFAULT_POOL.practisable;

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
  return DEFAULT_POOL.adjacentPool(scope, items);
}

/** The words and scenes the course holds: what "met so far" is counted against (`round.ts`). */
export const CATALOG: Catalog = DEFAULT_POOL.catalog;
