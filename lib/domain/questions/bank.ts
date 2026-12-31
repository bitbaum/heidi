import { packInScope, scopedMemo, situationsInScope } from "../../variety/scope.ts";
import type { PracticeItem, SpotItem, VerifyItem } from "../practice/types.ts";
import { balance, credit, failures, scoredOf, solversFor, transparent, turnsOnOpaque, type Choice, type Lens, type Scored } from "./standard.ts";
import { nearMisses } from "../situations/near-miss.ts";
import { bridgeGrammar, siblingOf, type VarietyPack } from "../../variety/pack.ts";
import type { SituationPack } from "../../situations/pack.ts";

/** A chosen-answer item as the solvers see it, or null. */
export function choiceOfItem(item: PracticeItem): Choice | null {
  if (item.kind === "verify" || item.kind === "spot" || !("options" in item) || typeof (item as { answer?: unknown }).answer !== "number") return null;
  const c = item as unknown as { options: readonly string[]; answer: number };
  switch (item.kind) {
    case "meaning":
      return { prompt: item.german ?? item.focus ?? item.said ?? null, options: c.options, answer: c.answer, ...(item.optionsIn === "bridge" && item.focus ? { word: item.focus } : {}) };
    case "reply":
    case "gist":
    case "clock":
      return { prompt: item.said ?? null, options: c.options, answer: c.answer };
    case "transform":
    case "convention":
      return { prompt: item.german ?? null, options: c.options, answer: c.answer };
    case "pick":
      return { prompt: item.bridge, options: c.options, answer: c.answer };
    // The form a reader of the bridge already has in mind («er macht»), not the
    // infinitive: 157 of 165 ich/du/er questions were answered by the German
    // ending alone, 25 of them by the headword itself (2026-12-16).
    case "form":
      return { prompt: item.german ?? item.bridge, options: c.options, answer: c.answer };
    default:
      return { prompt: null, options: c.options, answer: c.answer };
  }
}

/**
 * The kind a question is balanced within: a word asked from German is its
 * own, and so is a grammar topic's authored choice (`kinds/drill.ts`): its
 * wrong options are forms of the same verb, written by hand, and weighing
 * them with the function-word picks would let one shelf's lean decide which
 * of the other's questions are asked.
 */
export function bankKind(item: PracticeItem): string {
  if (item.kind === "pick" && item.source.kind === "grammar") return "pick:drill";
  if (item.kind === "meaning" && item.relation) return "meaning:relation";
  return item.kind === "meaning" && item.optionsIn === "target" ? "meaning:reverse" : item.kind;
}

/**
 * THE STANDARD APPLIED TO THIS COURSE'S QUESTIONS (`standard.ts`), once, where
 * they leave the generator (`practice/published.ts`). Practice, the tests,
 * play-together and the situation runs all read what is left, so a question
 * the standard refuses is refused everywhere.
 *
 * - a line read off its bridge translation is not asked for its meaning (`gist`);
 * - a word question whose wrong options are filler is not asked (`meaning`);
 * - a question a solver answers decisively is not asked; then, kind by kind,
 *   the questions solvers win most clearly go until none beats chance by
 *   more than the aim (`balance`).
 *
 * «Stimmt das?» (`verify`) is never dropped here: it is the ledger item a
 * heard line's progress is recorded against, whichever way the line is
 * asked. Whether it is ASKED as a claim is `askedAlone`.
 */
export function createQuestionStandard(variety: VarietyPack, situations: readonly SituationPack[]) {
  // The word-class solver and the reader's-ending heuristic need the bridge's grammar (`BridgeGrammar`).
  const grammar = bridgeGrammar(variety);
  const solvers = solversFor(grammar);

  /** The pack's sound rules and the words a bridge-language reader is sure of and wrong about. */
  const lens: Lens = {
    rules: variety.correspondences,
    traps: new Set([
      ...Object.keys(variety.homographs ?? {}),
      ...(variety.vocabulary ?? []).filter((e) => e.mistakenFor).map((e) => e.target.trim().toLowerCase()),
    ]),
    // Only beside a sibling: a dialect word that looks like a German word IS that word. A French word that looks like
    // some English word elsewhere in the course gives nothing away, and the longer the course, the more such words
    // there are: at 2000 of them «ça va mieux» counted as read off, and good questions went (2026-12-31).
    ...(siblingOf(variety) ? { lexicon: new Set(situations.flatMap((p) => p.situations.flatMap((s) => s.phrases.flatMap((ph) => ph.bridge.match(/\p{L}+/gu) ?? [])))) } : {}),
    taught: new Set(
      (variety.vocabulary ?? []).flatMap((e) => [e.target, ...(e.forms ?? []).map((f) => f.target)]).flatMap((t) => t.toLowerCase().match(/\p{L}+/gu) ?? []),
    ),
  };

  const lines = new Map<string, { target: string; bridge: string }>(
    situations.flatMap((pack) => pack.situations.flatMap((scene) => scene.phrases.map((p, i) => [`${scene.id}:${i}`, { target: p.target, bridge: p.bridge }] as const))),
  );

  /** The course line an item is about, when it is about one. */
  function lineOf(item: PracticeItem): { target: string; bridge: string } | undefined {
    const s = item.source;
    return s.kind === "situation" && s.line !== undefined ? lines.get(`${s.scene}:${s.line}`) : undefined;
  }

  /** The vocabulary a bridge-language reader can recognise. */
  const bridgeWords = new Set(situations.flatMap((p) => p.situations.flatMap((s) => s.phrases.flatMap((ph) => ph.bridge.toLowerCase().match(/\p{L}+/gu) ?? []))));

  /**
   * «Find the German word», scored: the German reader taps a word their own
   * German writes; the shape readers look at the words.
   */
  function scoredSpot(item: Pick<SpotItem, "words" | "answer">): Scored {
    const bare = (w: string) => w.replace(/[^\p{L}]/gu, "").toLowerCase();
    const q: Choice = { prompt: null, options: item.words, answer: item.answer };
    const base = scoredOf(q, solvers);
    return {
      ...base,
      scores: [...base.scores, item.words.map((w) => (bridgeWords.has(bare(w)) ? 1 : 0)), ...(grammar?.readerSuffix ? [item.words.map((w) => (grammar.readerSuffix!.test(bare(w)) ? 1 : 0))] : [])],
    };
  }

  /** A line's meaning question is asked only when the bridge does not give it away. */
  function asksAnOpaqueLine(item: PracticeItem): boolean {
    const line = lineOf(item);
    return !line || !transparent(line.target, line.bridge, lens);
  }

  /** The declared confusion a word question may offer although it is another kind of meaning. */
  function declared(item: PracticeItem): string[] {
    if (item.kind !== "meaning" || !item.slots?.trap) return [];
    return [item.slots.trap];
  }

  /** Whether one item, alone, meets the standard (before `balance`). */
  function meetsAlone(item: PracticeItem): boolean {
    if (item.kind === "verify") return true;
    // «Which reply fits?» is written by hand, and its options are whole sentences: one of them is always the longest or
    // shares a word with the question. Dropping every one that some solver happens to win threw away 575 of 890 fair
    // questions, more with every solver added. They are judged together (`balance`), where a real giveaway shows.
    if (item.kind === "reply") return true;
    if (item.kind === "gist" && !asksAnOpaqueLine(item)) return false;
    if (item.kind === "spot") {
      const s = scoredSpot(item);
      // Use the bridge suffix heuristic if configured, otherwise the bridge vocabulary.
      const reader = s.scores.at(-1)!;
      return !(reader.filter((x) => x === 1).length === 1 && reader[item.answer] === 1);
    }
    const q = choiceOfItem(item);
    if (!q) return true;
    const word = Boolean(grammar) && item.kind === "meaning" && item.optionsIn === "bridge";
    return failures(q, { filler: word, allowed: declared(item), grammar, solvers }).length === 0;
  }

  /** The questions of the course that meet the standard, in their order. */
  function standardBank<T extends PracticeItem>(items: readonly T[]): T[] {
    trueClaims = chooseTrueClaims(items);
    return meetingStandard(items);
  }

  /**
   * The same standard over extra questions OUTSIDE the bank (the productive
   * choices, `SAY_ITEMS`), without choosing the bank's true claims again: that
   * choice is the bank's, made once, and redoing it over a list with no claims
   * in it would drop every true claim from practice.
   */
  function meetingStandard<T extends PracticeItem>(items: readonly T[]): T[] {
    const alone = items.filter(meetsAlone);
    const kinds = new Map<string, T[]>();
    for (const item of alone) kinds.set(bankKind(item), [...(kinds.get(bankKind(item)) ?? []), item]);
    const kept = new Set<T>();
    for (const [, group] of kinds) {
      const scored = (item: T): Scored | null => {
        if (item.kind === "spot") return scoredSpot(item as SpotItem);
        const q = choiceOfItem(item);
        return q ? scoredOf(q, solvers) : null;
      };
      for (const item of balance(group, scored)) kept.add(item);
    }
    return alone.filter((item) => kept.has(item));
  }

  /**
   * Whether a «Stimmt das?» is asked as a claim on its own (in practice, a
   * test, a game). Not about a line a bridge-language reader can decode by resemblance. In a
   * situation run the same item stays the line's ledger, asked another way.
   */
  function askedAlone(item: PracticeItem): boolean {
    if (item.kind !== "verify") return true;
    const claim = item as VerifyItem;
    if (!claimFair(claim)) return false;
    // A true claim on a line that could not have been false is a free «true».
    if (claim.correct && claim.near === undefined) return false;
    // As many true claims as false ones (`standardBank`): "true whenever the
    // cognates agree" is otherwise right three times in four.
    return !claim.correct || trueClaims === null || trueClaims.has(claim.id);
  }

  /**
   * The true claims asked, chosen by `standardBank` once the course's claims
   * are known: no more than the fair false ones, picked by a hash of the id so
   * the choice is stable. Null until the bank is built (a test's own items).
   */
  let trueClaims: Set<string> | null = null;

  function hashOf(text: string): number {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return h;
  }

  function chooseTrueClaims(items: readonly PracticeItem[]): Set<string> {
    const fair = items.filter((i): i is VerifyItem => i.kind === "verify" && claimFair(i));
    // Scene by scene (`verify:<scene>:<line>`): a run goes through one scene,
    // so the claims it meets are level there, not only across the course.
    const sceneOf = (i: VerifyItem) => i.id.split(":").slice(0, -1).join(":");
    const falses = new Map<string, number>();
    for (const i of fair) if (!i.correct) falses.set(sceneOf(i), (falses.get(sceneOf(i)) ?? 0) + 1);
    const taken = new Map<string, number>();
    const out = new Set<string>();
    for (const i of fair.filter((x) => x.correct && x.near !== undefined).sort((a, b) => hashOf(a.id) - hashOf(b.id) || a.id.localeCompare(b.id))) {
      const scene = sceneOf(i);
      // One more true than false at most: the coin (`verifyItems`) already
      // levels the two, and a scene with one false claim may keep two true ones.
      if ((taken.get(scene) ?? 0) > (falses.get(scene) ?? 0)) continue;
      taken.set(scene, (taken.get(scene) ?? 0) + 1);
      out.add(i.id);
    }
    return out;
  }

  /**
   * Whether a claim tests the taught variety: the bridge does not give away
   * the line, a false claim turns on an opaque
   * part of it (`turnsOnOpaque`), and a true one is asked only where such a
   * false one could have been — or a learner learns that "true" is the answer
   * whenever the cognates agree.
   */
  function claimFair(item: Pick<VerifyItem, "id" | "said" | "truth" | "meaning" | "correct" | "near">): boolean {
    if (transparent(item.said, item.truth, lens)) return false;
    // True only where it could as well have been false, on the same opaque word.
    if (item.correct && item.near !== undefined) return turnsOnOpaque(item.said, item.truth, item.near, lens);
    // A true claim on a line with an opaque word: the cognates agree with it,
    // as they agree with every false claim that is asked (each turns on an
    // opaque word), so only the opaque word tells the two apart.
    return item.correct || turnsOnOpaque(item.said, item.truth, item.meaning, lens);
  }

  /** The near misses of a line's meaning that turn on an opaque part of it, for «Was isch gmeint?». */
  function fairMisses(item: Pick<VerifyItem, "id" | "said" | "truth">, most = 2): string[] {
    return nearMisses(item.truth, item.id, grammar?.nearMiss, 8, item.said)
      .filter((miss) => turnsOnOpaque(item.said, item.truth, miss, lens))
      .slice(0, most);
  }

  /** The true claims chosen, to be kept with the bank they were chosen for, and taken up again with it (`course/prepared.ts`). */
  const claims = (): readonly string[] => [...(trueClaims ?? [])];
  const takeUp = (chosen: readonly string[]): void => { trueClaims = new Set(chosen); };

  return { lens, lineOf, scoredSpot, meetsAlone, standardBank, meetingStandard, askedAlone, claimFair, fairMisses, claims, takeUp };
}

export type QuestionStandard = ReturnType<typeof createQuestionStandard>;

/**
 * The standard of the pack in scope (`variety/scope.ts`), made once per pack.
 * Its true claims are chosen when its bank is built (`standardBank`), so a
 * course's run reads the same instance its practice bank was built with.
 */
export function standardInScope(): QuestionStandard {
  return scopedMemo("question-standard", () => createQuestionStandard(packInScope(), situationsInScope()));
}

/** The build's own course's standard, under the names everything imported before courses were per request. */
export const {
  lens: LENS, lineOf, scoredSpot, meetsAlone, standardBank, meetingStandard, askedAlone, claimFair, fairMisses,
} = standardInScope();

/** Per solver, the share of points it earns over some questions: for the audit and the tests. */
export function rates(qs: readonly Choice[]): Record<string, number | null> {
  return Object.fromEntries(
    solversFor(bridgeGrammar(packInScope())).map((s) => {
      const xs = qs.map((q) => {
        const sc = s.scores(q);
        return sc ? credit(sc, q.answer) : null;
      });
      const real = xs.filter((x): x is number => x !== null);
      return [s.id, real.length ? real.reduce((a, b) => a + b, 0) / real.length : null];
    }),
  );
}
