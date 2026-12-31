/**
 * Situations — the third axis, after the variety and the locale.
 *
 * `VARIETY` is what you learn and there is one per deployment. `locale` is
 * what Heidi speaks to you while you learn it, and there are seven. Neither
 * answers the question a care assistant actually arrives with, which is not
 * "what is Zurich German" but "what is said to me at half past six in the
 * morning, and what do I say back".
 *
 * WHY THIS IS NOT MORE VOCABULARY. The pack's word list is organised by what
 * KIND of word each one is — function words, verbs, everyday nouns — and that
 * organisation is correct for its own argument: those are the words no sound
 * correspondence rescues, and they are worth a page for exactly that reason.
 * It is the wrong organisation for a shift. Nobody walks into a handover
 * needing "the twelve commonest particles"; they walk into it needing to
 * follow four sentences about who slept badly.
 *
 * So a situation is a SCENE plus the lines that occur in it, and the lines are
 * whole sentences rather than words, because the unit a learner fails at is
 * the sentence. That is the one idea taken from the self-study literature for
 * this variety — arrange by the moment, not by the paradigm — and everything
 * below is our own.
 *
 * WHY IT IS A SEPARATE MODULE FROM `lib/variety`. The variety pack answers
 * "what is this language"; a situation pack answers "where does this learner
 * need it". They vary independently: a Lesya deployment needs its own care
 * pack, and a Zurich deployment will want a clinic pack that says nothing new
 * about Zurich German. Folding situations into the variety pack would make
 * every new domain an edit to the file that defines the language.
 *
 * WHAT KEEPS IT HONEST. Three things, and none of them is care:
 *
 *   1. Every phrase passes the deterministic variety gate, at the same
 *      threshold the generation gate uses. A contract test runs it. A Bernese
 *      form in a care phrase is caught by the machine, not by a reviewer.
 *   2. Every phrase names a source for its lexis, the way a vocabulary entry
 *      carrying a claim does.
 *   3. A pack declares whether a native speaker has read it, and the page
 *      prints that answer either way. See `Provenance`.
 *
 * The third is the one that matters most and it is the one a product is most
 * tempted to skip. §2's argument is that this learner cannot audit what we
 * sell them — they are buying Zurich German precisely because they do not have
 * it. That is true of a greeting and it is far more true of a sentence
 * somebody will say to a frightened person at six in the morning.
 */

import type { DeclaredLevel, GrammarTopic, VarietyTag } from "../variety/pack.ts";

/**
 * A domain, as a stable id.
 *
 * It is a URL segment and the key its prose is looked up by in the seven
 * dictionaries, so renaming one breaks links and drops the words at the same
 * time. Treat it as permanent.
 */
export type DomainId = string;

/**
 * Which way a phrase travels.
 *
 * THIS IS NOT DECORATION, and it is the field that keeps the module inside
 * the product's own thesis. §1 puts listening first and speaking last on
 * purpose: understanding dialect and replying in Standard German is a complete
 * and respected way to take part. A situation that presented every line as
 * something the learner must produce would quietly reverse that.
 *
 * `hear` — said TO the learner. The default, and most of every pack.
 * `say`  — worth being able to produce, because the alternative in this
 *          particular moment is silence rather than Standard German: a
 *          two-word reassurance to somebody who is frightened is not a
 *          sentence you get to compose first.
 *
 * A pack that is all `say` has misunderstood the product. A test refuses one.
 */
export type Direction = "hear" | "say";

/**
 * The source of a line that is ours: written for the course and held to its
 * written rules by the tests, with no dictionary opened for it. No reader is
 * shown a reference for such a line. A line that names a reference had it opened.
 */
export const OWN_LINES = "own-lines";

export type Phrase = {
  /** What is actually said, in the taught variety, in the house spelling. */
  target: string;
  /** The same line in the bridge, so a reader of German can anchor it. */
  bridge: string;
  direction: Direction;
  /** Alternate complete replies with the same meaning in this situation. */
  acceptedAnswers?: readonly string[];
  /** The level of this line, for a course that declares levels (`DeclaredLevel` in the variety contract). */
  level?: DeclaredLevel;
  /**
   * The grammar topic this line turns on, when one of the pack's topics does.
   *
   * Checked against `VARIETY.grammar` by a contract test, so a typo here is a
   * build failure rather than a dead link on a page. It is what makes a
   * situation a way INTO the grammar section rather than a list beside it: a
   * learner who has just failed to follow "Si isch am warte" has a reason to
   * read `am-progressive` that no reference page can manufacture.
   */
  grammar?: string;
  /**
   * Who vouches for the dialect words in this line.
   *
   * An id from `lib/research/sources.ts`, required on every phrase — unlike a
   * vocabulary entry, where a bare pair may inherit the pack's default. A
   * sentence is a bigger claim than a gloss and this module publishes nothing
   * but sentences.
   *
   * WHAT THE SOURCE DOES AND DOES NOT COVER, because the distinction is the
   * whole of the honesty here. It vouches for the LEXIS — that these are
   * Zurich German words meaning what the bridge says they mean. It does not
   * vouch for the sentence, because the sentence is ours: the variety pack
   * requires example sentences to be written for this product rather than
   * lifted, since the open resources for this variety are research-licensed or
   * non-commercial and a copied line would be a licence problem wearing the
   * costume of a teaching aid. So the words are cited and the arrangement is
   * ours, and `Provenance` is where we say who has checked the arrangement.
   */
  source: string;
  /**
   * EVERY place the line was checked against, word by word, when one source
   * is not the whole story: a dictionary entry for each word and form, a
   * grammar paragraph for the pattern that joins them. `source` is the first
   * of these. Written for the Romansh course (`packs/rm-first-steps.ts`),
   * where a line is only kept if each of its words was opened in a source;
   * the contract suite refuses a citation whose source does not exist.
   */
  citations?: readonly { source: string; locator: string }[];
  /**
   * WHO SAYS THE LINE, AND TO WHOM — only when the default is wrong.
   *
   * The default is `direction` read as people (`lines.ts`): a `say` line is
   * the learner speaking to the other person, a `hear` line the other person
   * speaking to the learner. That is the definition of the two directions, so
   * it holds for every line without anybody writing it down. A scene where a
   * third person speaks would set these; none does today, and no field is
   * filled in to look complete.
   */
  speaker?: Role;
  addressee?: Role;
  /**
   * Whether the line addresses its listener as «Sie» or as «du».
   *
   * Read from the line itself where the line says it (`registerOf`): a polite
   * «Sie», «Ihne» in the target, a «du», «dir» in the bridge. Most lines say
   * neither («S Wasser isch z chalt.») and have no register. Set here only to
   * correct the reading for a line where the words mislead.
   */
  register?: Register;
  /**
   * The line of this scene that this one is a reply to, as its index.
   *
   * Normally not written here: the pairs come from the reply questions, each
   * of which already states "to this line, that one is the fitting reply"
   * (`turnPairs`). A second copy on the line would be the copy that drifts.
   */
  answers?: number;
  /**
   * What the line DOES beyond what its words say, as an id from
   * `conventions.ts` — never prose here. Only a convention of the line's own
   * direction, and only where a source says it of this kind of moment: the
   * contract suite refuses an unknown id and a `hear` convention on a `say`
   * line. Most lines have none, and that is the honest answer for them.
   */
  convention?: string;
  /**
   * A skill this line practises that travels between scenes, as an id from
   * `skills.ts` (asking to repeat, to slow down, to explain or to show: L06).
   * Tagged only on a line that already does the act; the contract suite
   * refuses an unknown id and holds a skill to two domains.
   */
  skill?: string;
  /**
   * Whether a speaker of the variety has read THIS line.
   *
   * Absent means "as the pack": `Provenance.nativeReviewed`, which is false
   * for every pack today. It exists per line so that a review can arrive scene
   * by scene and the page can say exactly how far it has got.
   */
  reviewed?: boolean;
};

/**
 * Who speaks in a scene. Two people, because that is all `direction` knows:
 * the learner, and whoever the learner is talking with. Who that is — a
 * colleague, a resident, the person at the till — is said in the scene's prose
 * in the dictionaries and is not data per line.
 */
export const ROLES = ["learner", "other"] as const;
export type Role = (typeof ROLES)[number];

export const REGISTERS = ["formal", "informal"] as const;
export type Register = (typeof REGISTERS)[number];

/**
 * Whether a human who speaks this variety has read the pack.
 *
 * A BOOLEAN THAT IS ALLOWED TO BE FALSE, and the page prints it either way.
 *
 * The alternative is the one thing §8 exists to prevent: shipping content that
 * reads as authoritative because nothing on the page says otherwise. Romansh
 * is already handled this way sitewide — unreviewed by a native speaker, and
 * it says so — and this is the same rule applied to the material with the
 * highest cost of being wrong.
 *
 * `false` is not a placeholder to be flipped when somebody feels ready. It is
 * flipped when a named person has read the pack, and `by` records who.
 */
export type Provenance = {
  /** Has a speaker of the taught variety read every line? */
  nativeReviewed: boolean;
  /** Who, when one has. A name or a role — never a claim without one. */
  by?: string;
};

/**
 * What a learner needs a scene FOR, in the product's own five words.
 *
 * `lib/config/sectors.ts` names the places this problem lives in (employers,
 * care homes and hospitals, schools, relocation). A reason is the same
 * division seen from the learner's side, and it is asked once in the profile
 * («Wofür lernst du?»): work, care work, family and friends, everyday life,
 * and having just moved here.
 *
 * A closed list and an id, never prose: the words a reader sees are in the
 * seven dictionaries, keyed by these.
 */
export const REASONS = ["work", "care", "family", "everyday", "moving"] as const;
export type Reason = (typeof REASONS)[number];

/** What the interface calls a scene or a domain, in one interface language. */
export type SceneWords = { title: string; scene?: string };
export type DomainWords = { title: string; lead?: string };

export type Situation = {
  /**
   * Stable, lowercase, hyphenated. A URL segment and a dictionary key.
   * Permanent, for both reasons at once.
   *
   * Unique within its COURSE, not across courses: a course may reuse the
   * default course's id for the same moment (and its titles), or write its
   * own (`registration-office`). A course's scene list is its own.
   */
  id: string;
  /**
   * Its title and one-line description by interface locale, when the shared
   * dictionaries' entry for this id (`situations.scenes[id]`) does not fit
   * this course — a reused id whose shared title names another place, or a
   * new id kept out of the shared dictionaries. Read by `course/words.ts`;
   * a locale missing here reads the course's English, then the shared entry.
   */
  words?: Readonly<Partial<Record<string, SceneWords>>>;
  /**
   * Which reasons for learning this scene serves — at least one, so a new
   * scene has to say who it is for. It decides the situations a learner
   * starts with when they give their reason, and nothing else: every scene
   * stays open to everybody. Declared HERE, beside the lines, because which
   * moments belong to "work" is a fact about the content, and a list of scene
   * ids kept in the profile code would be the second place it is written.
   */
  reasons: readonly Reason[];
  /**
   * The lines, in the order the moment unfolds.
   *
   * ORDER IS CONTENT HERE. A handover starts with who slept and ends with what
   * you are being asked to do; sorting these alphabetically would throw away
   * the only structure a scene has.
   *
   * GROW A SCENE BY APPENDING, NEVER BY INSERTING. A line's position is its
   * identity to the learner model: practice ids and per-line strength are
   * keyed `scene:index` (`lineKey` in `lib/domain/practice/model.ts`), and
   * that record lives in the learner's browser where no migration reaches.
   * A line inserted in the middle would silently hand every later line's
   * progress to its neighbour. So a deepened scene gets a second beat after
   * the first — the till after the shelf, the handover's afterthoughts —
   * rather than lines threaded between the old ones.
   */
  phrases: readonly Phrase[];
  /**
   * A scene where a misunderstanding can cost somebody their health or their
   * rights: an emergency call, the police, the emergency department.
   *
   * It changes nothing about how the scene is practised. It makes the page
   * say, above the first line and not in a footnote, whether a speaker of the
   * variety has read these lines, and what to do in the real moment. Set only
   * where it is true; a scene about ordering coffee is not safety-critical.
   */
  safety?: boolean;
  /**
   * Where each beat after the first begins, as line indexes, ascending.
   *
   * A beat is a group of lines that belong to one stretch of the moment. The
   * only boundary this data can state honestly is the one in its own history:
   * the scenes written as ten lines and later deepened carry `[10]`, because
   * the second ten were appended as "a second beat after the first" (see
   * `phrases`). A scene written in one piece has no boundary anybody recorded,
   * so it has no entry here and is one beat.
   */
  beats?: readonly number[];
};

export type SituationPack = {
  id: DomainId;
  /** The domain's title and lead by interface locale, when the shared ones (`situations.domains[id]`) do not fit this course. As `Situation.words`. */
  words?: Readonly<Partial<Record<string, DomainWords>>>;
  /**
   * The variety these lines are in, as a tag.
   *
   * THE SEAM. `active.ts` serves only the packs whose tag matches the variety
   * this build teaches, so a Ukrainian deployment that inherited this folder
   * ships no Zurich sentences rather than shipping them to somebody learning
   * Ukrainian. Checked at module load, not hoped for.
   */
  variety: VarietyTag;
  situations: readonly Situation[];
  provenance: Provenance;
  /**
   * The course whose lines these were, when a pack is another course's
   * material reorganised rather than written for this one (the Swiss
   * Standard German scaffold is the Zurich course's bridge lines). The
   * scorecard counts such lines as groundwork, not as course content.
   */
  derivedFrom?: VarietyTag;
};

/** Every phrase in a pack, flattened — the unit most callers actually want. */
export function phrasesOf(pack: SituationPack): Phrase[] {
  return pack.situations.flatMap((situation) => situation.phrases);
}

/**
 * The grammar topics a situation touches, in first-appearance order.
 *
 * First-appearance rather than pack order, so the list reads as "what this
 * scene keeps doing to you" rather than as a second copy of the grammar page's
 * table of contents.
 */
export function topicsOf(situation: Situation): string[] {
  const seen: string[] = [];
  for (const phrase of situation.phrases) {
    if (phrase.grammar && !seen.includes(phrase.grammar)) seen.push(phrase.grammar);
  }
  return seen;
}

/** Whether a topic id names a topic the variety pack actually has. */
export function resolvesTo(topic: string, topics: readonly GrammarTopic[]): boolean {
  return topics.some((t) => t.id === topic);
}
