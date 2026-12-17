import { SITUATIONS, situationsFor } from "./active.ts";
import { topicsOf, type SituationPack, type Direction, type DomainId, type Reason, type Register, type Role } from "./pack.ts";
import {
  addresseeOf,
  beatOf,
  beatsOf,
  lineReviewed,
  registerOf,
  sceneReviewState,
  speakerOf,
  turnPairs,
  type Beat,
  type SceneReviewState,
  type TurnPair,
} from "./lines.ts";
import { saysWord } from "../text/words.ts";
import { VARIETY, packOf } from "../variety/active.ts";
import type { Course } from "../course/registry.ts";
import { authoredFor } from "../variety/authored.ts";
import { registerMarks, type VarietyPack } from "../variety/pack.ts";

/**
 * Everything a page may see of the situation packs.
 *
 * THE SAME RULE `lib/variety/display.ts` MAKES, APPLIED BEFORE IT IS NEEDED.
 *
 * That file exists because English prose written for maintainers reached
 * readers in all seven locales three separate times, and the fix that finally
 * ended it was structural: components import the projection, a test fails the
 * build if one reaches past it, and a walk over the projection asserts the
 * forbidden fields are gone.
 *
 * A situation pack has no such field TODAY — `target`, `bridge`, a direction,
 * two ids and a source, none of it English prose. So this projection is very
 * nearly the identity function, and that is a slightly odd-looking module to
 * write on purpose.
 *
 * It is written anyway, because the thing being prevented is not the current
 * state of the data. It is the entirely reasonable pull request six weeks from
 * now that adds a `note` to `Situation` explaining when the scene applies —
 * exactly the field `GrammarTopic` already has, for exactly that reason, in
 * English. On the day that lands, this projection drops it and the test says
 * so. Without this file, it renders.
 *
 * The prose a READER needs — what the scene is called, what happens in it —
 * lives in the seven dictionaries keyed by id, which is the same split the
 * grammar topics make and for the same reason: a pair of forms is the same in
 * seven languages, and a sentence about care is not.
 */

export type DisplayPhrase = {
  target: string;
  bridge: string;
  direction: Direction;
  /** A grammar topic id, so a scene can link into the grammar section. */
  grammar?: string;
  /** An id into `lib/research/sources.ts` — a key, not prose. */
  source: string;
  /** Who says it and to whom: the learner or the other person (`lines.ts`). Ids, not prose. */
  speaker: Role;
  addressee: Role;
  /** «Sie» or «du», when the line itself says which. */
  register?: Register;
  /** The line of this scene it is a fitting reply to, when a reply question says so. */
  answers?: number;
  /** Which beat of the scene it is in, counted from 0. */
  beat: number;
  /** What the line does beyond its words: an id into `conventions.ts`, never prose. */
  convention?: string;
  /** Whether a speaker of the variety has read this line. False everywhere today. */
  reviewed: boolean;
};

export type DisplayScene = {
  id: string;
  /** Which domain it belongs to, so the index can group without a second list. */
  domain: DomainId;
  /** The reasons for learning it serves: ids from a closed list, not prose. */
  reasons: readonly Reason[];
  phrases: readonly DisplayPhrase[];
  /** The grammar topics it touches, in first-appearance order. */
  topics: readonly string[];
  /** How many lines are said TO the learner rather than BY them. */
  heard: number;
  /** The scene's beats, in order; one when no boundary was recorded. */
  beats: readonly Beat[];
  /** Heard line and fitting reply, as the reply questions state them. */
  pairs: readonly TurnPair[];
  /** How much of the scene a speaker of the variety has read. A screen showing the scene prints this. */
  review: SceneReviewState;
  /** A scene where a misunderstanding can cost health or rights (`Situation.safety`): the page says so above the lines. */
  safety: boolean;
};

export type DisplayDomain = {
  id: DomainId;
  scenes: readonly DisplayScene[];
  /**
   * Whether a speaker of the taught variety has read this pack.
   *
   * Projected rather than left in the pack for the page to fetch, because the
   * page MUST render it: content nobody has checked, presented with nothing
   * saying so, is the §8 failure this field exists to make impossible.
   */
  nativeReviewed: boolean;
  /** Who read it, when somebody has. A name or a role — never an empty claim. */
  reviewedBy?: string;
};

/** A course's situation packs as a page may see them: its own pack's replies and register marks. */
export function domainsOf(variety: VarietyPack, situations: readonly SituationPack[]): readonly DisplayDomain[] {
  const REPLIES = authoredFor(variety).reply;
  const MARKS = registerMarks(variety);
  return situations.map((pack) => ({
    id: pack.id,
    nativeReviewed: pack.provenance.nativeReviewed,
    ...(pack.provenance.by ? { reviewedBy: pack.provenance.by } : {}),
    scenes: pack.situations.map((situation) => {
      const beats = beatsOf(situation);
      const pairs = turnPairs(situation, REPLIES);
      const phrases = situation.phrases.map((phrase, index): DisplayPhrase => {
        const register = registerOf(phrase, MARKS);
        const answers = pairs.find((pair) => pair.reply === index)?.heard;
        return {
          target: phrase.target,
          bridge: phrase.bridge,
          direction: phrase.direction,
          ...(phrase.grammar ? { grammar: phrase.grammar } : {}),
          source: phrase.source,
          speaker: speakerOf(phrase),
          addressee: addresseeOf(phrase),
          ...(register ? { register } : {}),
          ...(answers !== undefined ? { answers } : {}),
          beat: beatOf(beats, index),
          ...(phrase.convention ? { convention: phrase.convention } : {}),
          reviewed: lineReviewed(phrase, pack.provenance),
        };
      });
      return {
        id: situation.id,
        domain: pack.id,
        reasons: situation.reasons,
        topics: topicsOf(situation),
        heard: situation.phrases.filter((p) => p.direction === "hear").length,
        phrases,
        beats,
        pairs,
        review: sceneReviewState({ phrases }),
        safety: situation.safety === true,
      };
    }),
  }));
}

/**
 * The default course's, as everything imported them before courses were per
 * request. A page or a component reads its own course's instead
 * (`domainsFor`, `pageCourseData().domains`, `useScenes()`;
 * `course/default-constants.test.ts`).
 */
export const DOMAINS: readonly DisplayDomain[] = domainsOf(VARIETY, SITUATIONS);

/** Every scene, flattened — what the index page iterates. */
export const SCENES: readonly DisplayScene[] = DOMAINS.flatMap((d) => d.scenes);

/**
 * Each course's situations as a page may see them, built the first time a
 * page in that course asks and kept, one per course (the default course's IS
 * `DOMAINS`). Client-safe: the situation packs are in the browser bundle
 * already, behind `active.ts`.
 */
const BY_PACK = new Map<string, { domains: readonly DisplayDomain[]; scenes: readonly DisplayScene[] }>([[VARIETY.tag, { domains: DOMAINS, scenes: SCENES }]]);

function projected(course: Course): { domains: readonly DisplayDomain[]; scenes: readonly DisplayScene[] } {
  let known = BY_PACK.get(course.pack);
  if (!known) {
    const pack = packOf(course);
    const domains = domainsOf(pack, situationsFor(pack));
    known = { domains, scenes: domains.flatMap((d) => d.scenes) };
    BY_PACK.set(course.pack, known);
  }
  return known;
}

export function domainsFor(course: Course): readonly DisplayDomain[] {
  return projected(course).domains;
}

export function scenesFor(course: Course): readonly DisplayScene[] {
  return projected(course).scenes;
}

/** One scene by its id, or undefined so a route can answer 404 honestly. */
export function sceneById(id: string, scenes: readonly DisplayScene[] = SCENES): DisplayScene | undefined {
  return scenes.find((scene) => scene.id === id);
}

/** The domain a scene belongs to. Present whenever the scene is. */
export function domainOf(scene: DisplayScene, domains: readonly DisplayDomain[] = DOMAINS): DisplayDomain | undefined {
  return domains.find((d) => d.id === scene.domain);
}

/**
 * The scenes where a grammar topic actually occurs.
 *
 * THE JOIN READ BACKWARDS, and it is the cheapest content this product has.
 * Every situation line already declares the topic it turns on, so the grammar
 * section can ask the reverse question — *where does this happen?* — without
 * anybody writing a second list, and the answer improves on its own every time
 * a scene is added.
 *
 * It is also the answer to the complaint a reference page always earns. A
 * topic page can explain `am-progressive` perfectly and still leave a reader
 * with no reason to believe it matters; three real lines from a shift, each
 * linking to the moment it is said in, is a different kind of argument.
 */
export function scenesUsingTopic(topic: string, scenes: readonly DisplayScene[] = SCENES): DisplayScene[] {
  return scenes.filter((scene) => scene.topics.includes(topic));
}

/**
 * The scenes where a vocabulary word is actually said.
 *
 * What turns the word list from a list into something with somewhere to go: a
 * reader who has just met `nöd` can see it in four sentences people say, which
 * is the difference between a gloss and a memory. Empty is a real answer and
 * the page shows nothing rather than a heading over an empty list — most of
 * the pack's words are not in a care shift, and pretending otherwise would be
 * the join lying to make a section look full.
 */
export function scenesSayingWord(word: string, scenes: readonly DisplayScene[] = SCENES): DisplayScene[] {
  const needle = word.trim();
  if (!needle) return [];
  return scenes.filter((scene) => scene.phrases.some((phrase) => saysWord(phrase.target, needle)));
}

/** Every line that says the word, with its scene — the same whole-word join, one line at a time. */
export function linesSayingWord(word: string, scenes: readonly DisplayScene[] = SCENES): { scene: DisplayScene; phrase: DisplayPhrase }[] {
  const needle = word.trim();
  if (!needle) return [];
  return scenes.flatMap((scene) =>
    scene.phrases.filter((phrase) => saysWord(phrase.target, needle)).map((phrase) => ({ scene, phrase })),
  );
}
