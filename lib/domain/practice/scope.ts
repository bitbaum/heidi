import type { PracticeItem } from "./types.ts";
import { subjectOf } from "./subject.ts";
import { KIND_META, SKILLS, type Skill } from "./kinds/meta.ts";

/**
 * What a sitting is about — the difference between "practise" and "practise
 * THIS".
 *
 * THE PROBLEM THIS SOLVES, stated as a reader's experience rather than as an
 * architecture. Somebody finishes reading `am-progressive`, understands it for
 * about ninety seconds, and the only button available asks them eight
 * questions drawn from the whole pack, two of which might be about the thing
 * they just read. The reference section could tell you something and it could
 * send you to a drill, and there was no path between the two that kept its
 * subject.
 *
 * The evidence this repo already rests on is the same point from the other
 * side: a correspondence works as an attentional cue beside something you are
 * about to meet again, and does nothing as a lecture you sit through first
 * (Bergsma 2014; Pederson & Guion-Anderson 2010). A scoped session IS that
 * cue — the questions arrive while the topic is still warm, and they are about
 * the topic.
 *
 * WHY IT IS A FILTER OVER EXISTING ITEMS rather than a generator of new ones.
 * Because every item in the pool already says where it came from. `ItemSource`
 * was built to make a wrong answer traceable, and a traceable answer is an
 * addressable one: the same field that lets a missed question link back to its
 * grammar topic lets a page ask for exactly the questions belonging to it.
 * Nothing new is generated, nothing is invented, and a scope that matches
 * nothing yields an empty session rather than a padded one.
 */
export type Scope =
  /** The whole pool. The default, and what `/practice` means with no query. */
  | { kind: "all" }
  /** One grammar topic — its own examples AND the scene lines that use it. */
  | { kind: "topic"; id: string }
  /** One scene from a situation pack. */
  | { kind: "scene"; id: string }
  /** One group of the vocabulary page. */
  | { kind: "group"; id: string }
  /**
   * A handful of named words — "the next ten" the vocabulary page picked for
   * this learner. The id is the words joined by commas, so the URL stays
   * readable (`?words=nöd,mir,grad`) and shareable like every other scope.
   */
  | { kind: "words"; id: string }
  /**
   * The situations a learner said they need ("Meine Situationen"), joined by
   * commas like `words`: `?scenes=doctor,school-parents`. A sitting then draws
   * only from the places this person actually goes.
   */
  | { kind: "scenes"; id: string }
  /**
   * Every scene of one situation AREA (`DOMAINS`: everyday, care, hospitals,
   * employers, schools, relocation): `?module=care`. The owner, 2026-12-03:
   * "just nail down the elder care facility language and those situations".
   * Which scenes an area holds is the packs' fact, so it is resolved on the
   * server (`sittingPool`): this module travels to the browser without them.
   */
  | { kind: "module"; id: string }
  /**
   * Named subjects (`subjectOf`) — the learner's weak spots, words AND lines,
   * which no other scope can address: `?subjects=word:nöd,line:apero:3`.
   * Joined by commas like `words`, at most `MAX_SCOPE_WORDS`.
   */
  | { kind: "subjects"; id: string }
  /**
   * Everything that tests ONE thing: every verb form, every article, every
   * sound rule (`KIND_META[kind].skill`), whichever word or situation it
   * comes from. `?skill=forms`.
   *
   * THE DRILL. «Mir gönd go ässe»: gang, gaasch, gaht, gönd are not learned
   * by meeting one of them in every fourth question of a mixed sitting. They
   * become a reflex by being asked one after another, verb after verb, until
   * the pattern is heard (George, 2026-12-03). A topic scope is about a rule
   * and a group scope about a list of words; this one is about a kind of
   * knowing, and it cuts across both.
   */
  | { kind: "skill"; id: string };

/**
 * The skills narrow enough to drill: a sitting on "saying it yourself" would
 * be 1,846 questions about everything, which is the mixed sitting under
 * another name. These are each one pattern asked many times. `register`
 * (the polite way to say a blunt word) is also where a post about polite
 * German lands (`lib/config/growth.ts`).
 */
export const DRILL_SKILLS = ["forms", "articles", "sounds", "register"] as const satisfies readonly Skill[];

export function isDrillSkill(id: string): id is (typeof DRILL_SKILLS)[number] {
  return (DRILL_SKILLS as readonly string[]).includes(id);
}

export const ALL: Scope = { kind: "all" };

/**
 * The query parameters a scope is spelled with.
 *
 * One key each rather than `?scope=topic:am-progressive`, because these are
 * URLs people share and land on: `?topic=am-progressive` is legible, and a
 * mistyped one degrades to an empty session with an explanation rather than to
 * a parse error.
 */
export const SCOPE_KEYS = ["topic", "scene", "group", "words", "scenes", "module", "subjects", "skill"] as const;

/**
 * Read a scope out of a URL's parameters.
 *
 * FIRST KEY WINS, in the order above, and the others are ignored rather than
 * combined. Two scopes at once has no meaning a reader could predict — is
 * `?topic=x&scene=y` the intersection or the union? — and the honest answer to
 * an ambiguous URL is to pick one deterministically rather than to invent an
 * algebra nobody asked for.
 *
 * A blank or whitespace value is no scope at all, not a scope matching
 * nothing: `?topic=` is what a form submits when a field was left empty.
 */
export function parseScope(params: Record<string, string | string[] | undefined>): Scope {
  for (const key of SCOPE_KEYS) {
    const raw = params[key];
    const value = (Array.isArray(raw) ? raw[0] : raw)?.trim();
    if (value) return { kind: key, id: value } as Scope;
  }
  return ALL;
}

/** More than a sitting could cover; a longer list is cut rather than refused. */
export const MAX_SCOPE_WORDS = 30;

/** The words a `words` scope names, in order, without blanks or repeats. */
export function wordsIn(id: string): string[] {
  const words = id.split(",").map((w) => w.trim()).filter(Boolean);
  return [...new Set(words)].slice(0, MAX_SCOPE_WORDS);
}

/** A scope over exactly these words. */
export function wordsScope(words: readonly string[]): Scope {
  return { kind: "words", id: wordsIn(words.join(",")).join(",") };
}

/**
 * More conversations than somebody could name. A list is cut only against a made-up URL: a learner's own reasons already
 * cover seventy («work» fifty of them), and cut at thirty, like the words, somebody learning for work AND care was never
 * asked one question about care (2026-12-31).
 */
export const MAX_SCOPE_SCENES = 200;

/** The scene ids of a `scenes` scope, deduplicated. */
export function scenesIn(id: string): string[] {
  return [...new Set(id.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, MAX_SCOPE_SCENES);
}

/**
 * A sitting over the learner's own situations. One situation is the existing
 * `scene` scope, so its links, names and vocabulary stay exactly as before.
 */
export function scenesScope(ids: readonly string[]): Scope {
  const scenes = scenesIn(ids.join(","));
  if (scenes.length === 0) return ALL;
  if (scenes.length === 1) return { kind: "scene", id: scenes[0] };
  return { kind: "scenes", id: scenes.join(",") };
}

/** The subjects a `subjects` scope names, in order, without blanks or repeats. */
export function subjectsIn(id: string): string[] {
  return [...new Set(id.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, MAX_SCOPE_WORDS);
}

/** A sitting over exactly these subjects (`subjectOf`); everything when there are none. */
export function subjectsScope(subjects: readonly string[]): Scope {
  const ids = subjectsIn(subjects.join(","));
  return ids.length === 0 ? ALL : { kind: "subjects", id: ids.join(",") };
}

export function coveredWords(scope: Scope): string[] {
  return scope.kind === "words" ? wordsIn(scope.id) : [];
}

/** The query string for a scope, for a page building a link to one. */
export function scopeQuery(scope: Scope): string {
  return scope.kind === "all" ? "" : `?${scope.kind}=${encodeURIComponent(scope.id)}`;
}

/**
 * Whether an item belongs to a scope.
 *
 * THE TOPIC CASE IS THE INTERESTING ONE, and it is why `situation` sources
 * carry a topic id at all. A grammar topic's own items are the two or three
 * sentences the pack wrote to demonstrate the rule. The scene lines that turn
 * on the same rule are REAL instances of it — «Si isch am warte uf d Tochter»
 * is what `am-progressive` actually looks like on a Tuesday — and a topic
 * session that left them out would be drilling the illustration while ignoring
 * the thing illustrated.
 *
 * So a topic scope unions both, which also means the reference section and the
 * situation packs reinforce each other automatically: every scene written from
 * now on deepens whichever topics it happens to use, with nothing to wire up.
 *
 * A question the pack says a topic `explains` (every article question is
 * `articles`, every time of day `clock-time`) is an instance of it too, even
 * though it came from a word or a scene.
 */
export function inScope(item: PracticeItem, scope: Scope): boolean {
  if (item.kind === "meaning" && item.relation && scope.kind !== "words") return false;
  if (scope.kind === "all") return true;

  const source = item.source;

  switch (scope.kind) {
    case "topic":
      if ("explains" in item && item.explains === scope.id) return true;
      if (source.kind === "grammar") return source.topic === scope.id;
      if (source.kind === "situation") return source.topic === scope.id;
      return false;
    case "scene":
      return source.kind === "situation" && source.scene === scope.id;
    case "group":
      return source.kind === "word" && source.group === scope.id;
    case "words":
      return source.kind === "word" && wordsIn(scope.id).includes(source.word);
    case "scenes":
      return source.kind === "situation" && scenesIn(scope.id).includes(source.scene);
    case "module":
      // Needs the packs' map of areas to scenes: `sittingPool` resolves it.
      return false;
    case "subjects":
      return subjectsIn(scope.id).includes(subjectOf(item));
    case "skill":
      // A kept word is the learner's own and scheduled by itself (`includesSaved`).
      return source.kind !== "saved" && (SKILLS as readonly string[]).includes(scope.id) && KIND_META[item.kind].skill === scope.id;
  }
}

/** The pool, narrowed. Order is preserved; the session decides the order. */
export function itemsInScope(items: readonly PracticeItem[], scope: Scope): PracticeItem[] {
  return items.filter((item) => inScope(item, scope));
}

/**
 * Whether a learner's own kept words belong in this sitting.
 *
 * ONLY WHEN THE SCOPE IS EVERYTHING, and this is a judgement rather than a
 * technicality. A session opened from `am-progressive` that quietly mixed in
 * four unrelated words somebody kept last week is no longer a session about
 * `am-progressive` — it is the general drill again, wearing the topic's name.
 *
 * The cost is real and accepted: a due word does not come back during a scoped
 * sitting, so its schedule waits. That is the right trade, because the
 * schedule is about a word and the scope is about an intention, and overriding
 * somebody's stated intention to service a scheduler is how software starts
 * deciding what its user meant.
 */
export function includesSaved(scope: Scope): boolean {
  return scope.kind === "all";
}
