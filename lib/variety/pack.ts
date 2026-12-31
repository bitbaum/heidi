/**
 * A Variety Pack — everything that makes this app teach ONE language variety.
 *
 * Why this type exists, and why it is shaped like this:
 *
 * Heidi teaches Zurich German to people who already have Standard German.
 * That is one instance of a general problem: an adult is surrounded by a
 * target variety T, already commands a related bridge variety B, and cannot
 * understand T. Ukrainian-for-Russian-speakers is the same problem with
 * different letters. So the engine must not know which variety it serves —
 * the variety is DATA, and the app is the engine plus one pack.
 *
 * The rule that keeps it honest: nothing outside `lib/variety/packs/` may
 * name a Zurich form, a German word, or a Swiss fact. If swapping the pack
 * would not swap the product, something leaked.
 *
 * Scope discipline: this type carries only what the product uses today or
 * what decides near-term architecture. Learner models, corpus schemas and
 * register taxonomies are deliberately absent until a surface needs them —
 * a field nobody reads is a field that drifts.
 */

import type { RecogniserLead } from "../domain/model/speech.ts";
import type { Place as GeoPlace, RegionId as GeoRegionId } from "../geo/region.ts";
import type { Recognition } from "@bitbaum/speechkit";

/** BCP-47 where one exists. Zurich German is `gsw-u-sd-chzh`; Ukrainian is `uk`. */
export type VarietyTag = string;

/** The four things a learner can be bad at, separately. */
export type Skill = "listening" | "reading" | "texting" | "speaking";

/**
 * Who this variety's learners are and WHICH SKILL IS ACTUALLY BROKEN.
 *
 * This field exists because assuming the answer is the mistake that would
 * have sunk the second pack. Heidi's learner has Standard German and cannot
 * understand the spoken vernacular: the gap is comprehension, so listening
 * is the front door. A Russian-speaking Ukrainian has understood Ukrainian
 * since school and is fluent at receiving it; what they lack is confident
 * production free of Russian interference. Porting "listening first" to
 * Ukrainian would drill a skill that population already has, and skip the
 * one they came for.
 *
 * So the engine never hardcodes which surface is the front door. It reads
 * `priority[0]`.
 */
export type LearnerProfile = {
  /** The typical learner, in one sentence. */
  who: string;
  /** Skills ordered by how badly THIS variety's learners need them. */
  priority: readonly Skill[];
  /** The sociolinguistic fact that produces that order. */
  because: string;
};

/**
 * How a bridge variety relates to the target — and therefore what it is FOR.
 *
 * `sibling`   close enough that systematic correspondences carry the learner
 *             a long way (Standard German -> Zurich German; Russian -> Ukrainian).
 *             Correspondence cues are only meaningful for a sibling.
 * `roof`      the standardised variety that covers the target in a diglossic
 *             society, used in writing where the target is spoken. Swiss
 *             Standard German roofs Zurich German. Ukrainian has no roof —
 *             it IS the standard — so this is the field that must be allowed
 *             to be absent rather than faked.
 * `gloss`     unrelated; useful only to explain meaning (English for both).
 */
export type BridgeRelation = "sibling" | "roof" | "gloss";

/**
 * What the engine may assume about a bridge language's grammar when it
 * builds and checks questions: its closed word classes (a pronoun is not a
 * place), how a verb looks (its infinitive), and the ending a reader of it
 * spots first. German for Zurich; absent for a bridge the engine knows
 * nothing about (English for a Standard German course), and every feature
 * that needs it then stays off. It was `bridgeTag === "de"` in the engine.
 */
export type BridgeGrammar = {
  wordClasses: Readonly<Record<string, readonly string[]>>;
  infinitive: RegExp;
  /** The ending a reader of this language takes for one of its own words («-en» in German). */
  readerSuffix?: RegExp;
  /**
   * The reflexive word an infinitive may carry («sich übergeben»), left out
   * when two register-ladder forms are compared by their root
   * (`practice/levels.ts`).
   */
  reflexive?: string;
  /** The familiar address in this language («du», «dir», «dein»): a line's register read from its bridge (`situations/lines.ts`). */
  familiar?: RegExp;
  /**
   * A noun ending the pack's suffix fixes replace (`variety/repair.ts`):
   * `pattern` matches it at the end of a word, group 2 its plural («-ung»,
   * «-ungen» in German), and `pluralAs` is what the target writes after the
   * fixed ending for a plural («Wohnungen» → «Wohnige»).
   */
  nounSuffix?: { pattern: RegExp; pluralAs: string };
  /** Bridge words a speaker of the target says too, so never offered as its "certainly wrong" form (`variety/lookalike.ts`). */
  saidToo?: ReadonlySet<string>;
  /** Swaps that make a near miss of a bridge sentence (`domain/situations/near-miss.ts`). */
  nearMiss?: NearMissTables;
};

/**
 * Wrong answers made from a bridge sentence by one swap: a day, a number
 * word, a word for its opposite, and guarded patterns (`[pattern, to,
 * "cased"?]`, `$e` in `to` repeats the pattern's group 1).
 */
export type NearMissTables = {
  days: readonly string[];
  numbers: readonly (readonly [string, string])[];
  pairs: readonly (readonly [string, string])[];
  guarded: readonly (readonly [string, string] | readonly [string, string, "cased"])[];
  /** Written by hand for whole sentences, one place in braces, the truth first: «I fell off my {bicycle|horse|ladder}.» */
  written?: readonly string[];
};

export type Bridge = {
  tag: VarietyTag;
  /** Shown to the learner, in English. */
  name: string;
  relation: BridgeRelation;
  /**
   * A gate over text claiming to be THIS bridge, not the target.
   *
   * Zurich is diglossic, and pretending otherwise teaches half the
   * competence: dialect is what is spoken and written informally, Swiss
   * Standard German is what an email to a landlord, a doctor or an employer
   * is written in. A product that only ever produces dialect quietly sets
   * people up to send a chat message to an insurance company.
   *
   * So Heidi offers Swiss Standard German too — and the moment it does, it
   * needs to be checkable, because "Swiss Standard German" from a model is
   * overwhelmingly likely to be Germany's German with nothing Swiss about it.
   * That is precisely the failure the target gate exists for, one variety
   * over: fluent, grammatical, and undetectable by the learner, who cannot
   * know that asking for a *Fahrrad* marks them as foreign.
   *
   * Absent for a bridge we make no claim to produce.
   */
  rules?: readonly VarietyRule[];
  /**
   * What the model must be told about WRITING this bridge, in the source
   * language: which neighbouring standard it is not, and the words and
   * letters that give the difference away. One paragraph, for the prompt
   * only, never shown to a reader. It lived in the prompt builder, which is
   * engine code and may not know one country's spelling from another's.
   */
  writing?: string;
  /**
   * The key of the rephrase move that gives a line in THIS bridge instead of
   * the target: «say it in the written standard». Declared only on a bridge
   * the product can write and check (`rules`). The key is one the
   * dictionaries render (`chat.moves`), like a voice claim or a person
   * label, so each new one needs its wording in every interface language.
   * It was a member of the engine's own list of axes, named after one country.
   */
  rephraseAs?: string;
  /** The bridge's grammar, where the engine may use it (`BridgeGrammar`). */
  grammar?: BridgeGrammar;
};

/** The rephrase axes a pack's bridges add to the engine's own, in pack order. */
export function bridgeAxes(pack: Pick<VarietyPack, "bridges">): string[] {
  return [...new Set(pack.bridges.flatMap((b) => (b.rephraseAs ? [b.rephraseAs] : [])))];
}

/**
 * One systematic bridge->target sound/spelling correspondence.
 *
 * These are ATTENTIONAL CUES, not a syllabus. A 50-minute lecture on
 * correspondences produced no measurable intelligibility gain (Bergsma,
 * Swarte & Gooskens 2014, Dutch->Frisian) — but cueing a listener to attend
 * to a specific contrast during training is what separated learning from no
 * learning (Pederson & Guion-Anderson 2010). So a correspondence earns its
 * place next to a clip the learner is about to hear again, never as a lesson
 * they sit through first. `cue` is that sentence.
 */
export type Correspondence = {
  /** The form in the bridge variety. */
  bridge: string;
  /** The same word in the target variety. */
  target: string;
  /** The regularity, in the shortest form that is still true. */
  rule: string;
  /** What to tell a listener to attend to, right before they hear it again. */
  cue: string;
};

/**
 * One point of grammar, as DATA rather than as a lesson.
 *
 * WHERE THE WORDS LIVE, and why they are not here.
 *
 * A pack is English-source and the site speaks seven languages, so an
 * explanation written in this file could only ever be shown to an English
 * reader — and `DISPLAY` exists precisely to stop English prose leaking out of
 * a pack into a page. So the split is the same one `lib/research/sources.ts`
 * already makes: what is NOT in any language lives here, and what has to be
 * translated is keyed by `id` in the dictionaries.
 *
 * What is not in any language: the forms themselves. `Ich bi gange` is Zurich
 * German whoever is reading the page, and the Standard German beside it is the
 * comparison that makes it legible. Those are the part a learner actually
 * looks at.
 *
 * A topic is deliberately SMALL. The evidence this repo already cites is that
 * correspondences work as attentional cues next to something you are about to
 * meet again, and fail as a lecture you sit through first (Bergsma 2014 found
 * no intelligibility gain from 50 minutes of them; Pederson & Guion-Anderson
 * 2010 found cueing attention to one contrast is what separated learning from
 * none). So: a pair of forms, a sentence of rule, and the thing that trips
 * people. Not a chapter.
 */
/**
 * What a topic DOES to a reader of the bridge — the two bands.
 *
 * The grammar page's own lead has made this distinction in prose since it
 * shipped: "first what makes a sentence fail completely, then what you
 * understand but would never say yourself". That is a real division and it was
 * carried entirely by the ORDER of the list, which is to say by nothing a
 * reader could see and nothing a test could hold.
 *
 * `blocks`  the sentence does not survive. A German reader waits for a
 *           preterite that never comes, reads `wo` as "where", or loses the
 *           subject because `mir` looks like a dative. These are the ones
 *           worth reading before anything else, because without them the
 *           listening does not start.
 * `marks`   the sentence survives and the speaker does not. You follow
 *           `am schaffe` and `go poschte` perfectly well; never producing them
 *           is what keeps somebody sounding like Standard German with Zurich
 *           words in it.
 *
 * A pack for another variety declares its own assignment. The bands are the
 * shape, not the content — and a variety whose gap is production rather than
 * comprehension will put most of its topics in the second one.
 */
export type GrammarBand = "blocks" | "marks";

/**
 * One sentence written to be PRACTISED, not shown: a topic's drill set.
 *
 * WHY THIS IS NOT `examples`. The page's two or three examples are the
 * contrast a reader looks at; five of them is already a drill (see below).
 * Practice needs the opposite: G, 2026-12-06, on the modal verbs: "all the
 * questions there are the same, there are very few of them … zero thought put
 * into them." Three examples make six questions, and a sitting on the topic
 * asked those six every time. A drill set is forty sentences nobody reads on
 * the page, each asked ONE way, chosen by the author for what it is about:
 *
 *   `choose`  the sentence with `gap` cut out and four forms to pick from:
 *             the right one and `decoys`, which are never random words but
 *             the mistakes a learner makes — another person's form, the
 *             neighbouring word, the bridge language's form.
 *   `build`   the sentence from its tiles, for word order; `decoys` are one
 *             or two extra tiles that do not belong.
 *   `write`   the whole sentence from its meaning. Typed, it is Hard and the
 *             course judges it (`mastery/difficulty.ts`).
 *
 * The level (Easy, Medium, Hard) is not written here: it is computed from
 * what the screen asks, like every other question's.
 */
export type GrammarDrill = {
  /** Stable within its topic, lowercase, hyphenated: part of the question's id, which keys a learner's history. */
  id: string;
  target: string;
  bridge: string;
  ask: "choose" | "build" | "write";
  /** `choose`: the word of `target` that is cut out, spelled as it stands there. */
  gap?: string;
  /** `choose`: three wrong fills. `build`: one or two tiles that do not belong. */
  decoys?: readonly string[];
};

export type GrammarTopic = {
  /**
   * Stable, lowercase, hyphenated. It is a URL fragment and the argument of a
   * `grammar` move, so renaming one breaks links an answer has already given
   * out — treat it as permanent.
   */
  id: string;
  /**
   * Which band this belongs to. Required: a topic that has not been decided
   * either way is a topic nobody has thought about, and the index would have
   * to invent a home for it.
   */
  band: GrammarBand;
  /**
   * The contrast, target beside bridge. Two or three: one example is an
   * anecdote and five is a drill.
   */
  examples: readonly { target: string; bridge: string }[];
  /**
   * One line, in the SOURCE language, saying when this topic is the right one.
   *
   * FOR THE MODEL, never for a reader — which is why it is called `note` and
   * why `display.ts` drops it along with every other source-language field.
   *
   * The prompt lists these ids so that an answer can offer a button to the
   * page instead of explaining the same structure for the fourth time this
   * week. Listed bare, the model has to guess what `articles` or
   * `am-progressive` covers from the slug alone, and the button it picks is
   * only as good as that guess. One line each is the difference between "send
   * them to the right place" and "send them somewhere plausible".
   */
  note?: string;
  /**
   * Vocabulary headwords whose FORMS this topic explains — `modals` names
   * `chönne`, `müesse` and the rest. Their form questions carry the topic, so
   * a sitting on it drills «ich cha, du chasch» and a wrong answer links to
   * the page. Checked against the vocabulary by a test.
   */
  words?: readonly string[];
  /** The level of this topic, for a course that declares levels. See `DeclaredLevel`. */
  level?: DeclaredLevel;
  /**
   * The sentences this topic is practised with, beyond its examples. Never
   * shown on the page; `practice/kinds/drill.ts` turns each into one question.
   * See `GrammarDrill`.
   */
  drills?: readonly GrammarDrill[];
};

/**
 * The words that buy the most comprehension, grouped by what kind of word they
 * are.
 *
 * WHICH WORDS. Not a phrasebook. A German reader already recognises most Swiss
 * German content words, because they are cognate and the correspondences carry
 * them — `Chind` is transparently `Kind` once you know `k → ch`. What actually
 * stops them is the short, constant words no correspondence rescues: `nöd`,
 * `öppis`, `mir` meaning *wir*, and the handful of verbs that appear in every
 * other sentence. Those are worth a page; "hello" and "thank you" are not the
 * reason anybody cannot follow a lunch table.
 *
 * THE DIRECTION IS TARGET → BRIDGE, which resolves what looks like a
 * contradiction with the Swiss Standard German gate. This page says *Velo*
 * means *Fahrrad* — and that gate flags *Fahrrad* as Germany's word. Both are
 * right, because they face opposite ways: understanding what somebody said,
 * versus writing something to send. Comprehension first is the whole product.
 *
 * A GROUP IS A KEY THE PACK DECLARES (`vocabularyGroups`) and the dictionaries
 * label. It was a closed union here, which named one variety's categories in
 * the contract every variety has to meet.
 */
export type VocabularyGroup = string;

/**
 * An article a learner would actually SAY.
 *
 * Zurich German has three, and they are not the German three: `de Maa`,
 * `d Frau`, `s Chind`. A learner who has read the noun a hundred times in
 * German still says *der Velo* the first time, because gender is carried by a
 * word they never had to learn.
 *
 * WHICH articles exist is the pack's to say (`articles`), not this type's:
 * it used to be the union of the Zurich three, so the contract for every
 * variety had one variety's words in it. A test over every pack refuses an
 * entry whose article the pack did not declare, which is what the closed
 * union was for: `"der"` on a Zurich noun is still a build failure.
 */
export type Article = string;

/** The bridge language's article — see `VocabularyEntry.bridgeArticle`. */
export type BridgeArticle = string;

/**
 * The articles of a variety that has them. Absent for one that does not
 * (Ukrainian), and then no article question is ever generated.
 */
export type Articles = {
  /** The taught variety's articles, in the order they are always shown. */
  target: readonly Article[];
  /**
   * Which of them a bridge article reads as when the genders agree. Its keys
   * are the bridge's articles. An article question is only worth asking where
   * a noun does NOT follow this mapping.
   */
  fromBridge: Readonly<Record<BridgeArticle, Article>>;
};

/**
 * Which form of a word this is.
 *
 * A KEY, never prose: the label is rendered in seven languages, so it has to
 * be something a dictionary can translate. "du-Form" in a Russian interface is
 * not a translation, it is German leaking.
 *
 * Person labels are the pack's own (`persons`), written as the pronoun its
 * paradigms are usually printed with. Two labels belong to every variety and
 * are grammatical categories rather than persons — see `FORM_CATEGORIES`.
 */
export type FormLabel = string;

/**
 * The form labels that are not persons: a noun's `plural`, and `past`, the
 * one past form worth listing. They have no subject pronoun to print and the
 * `past` row is never offered as an answer beside one-word present forms.
 */
export const FORM_CATEGORIES = ["plural", "past"] as const;

/**
 * Which grammatical person a person label stands for.
 *
 * The labels are the pack's own pronouns, so the engine cannot know that
 * «ich» is the first person and «mir» a plural; where it has to (a gloss
 * whose two sides are different persons, the prompt's table of auxiliaries)
 * it asks `VarietyPack.personOf`. `plural` is one value on purpose: the
 * taught paradigms print one plural row.
 */
export type GrammaticalPerson = "first" | "second" | "third" | "plural";

/** The labels a form of this pack may carry: its persons and the categories. */
export function formLabelsOf(pack: Pick<VarietyPack, "persons">): readonly FormLabel[] {
  return [...(pack.persons ?? []), ...FORM_CATEGORIES];
}

/** A source a paradigm cell was checked against; `read` is false where it is only the word list itself. */
export type ParadigmCite = { source: string; locator: string; read: boolean };

/**
 * One verb's whole present paradigm, every person of `VarietyPack.persons`.
 *
 * Kept apart from `VocabularyEntry.forms`, which has one plural row on
 * purpose (see `gsw-zh-paradigms.ts`). `verb` is the headword of a vocabulary
 * entry; its `forms` rows must agree with this table wherever both have a
 * person. `also` are spellings accepted when typed, never printed.
 */
export type Paradigm = {
  verb: string;
  forms: Readonly<Record<FormLabel, string>>;
  also?: Readonly<Partial<Record<FormLabel, readonly string[]>>>;
  sources: readonly ParadigmCite[];
};

export type WordForm = {
  label: FormLabel;
  /** The form in the taught variety. */
  target: string;
  /** The same form in the bridge language, so the contrast is visible. */
  bridge: string;
};

/** The classes a word list can be filtered by. */
export const WORD_CLASSES = ["noun", "verb", "adjective", "adverb", "pronoun", "preposition", "conjunction", "particle", "number", "phrase"] as const;
export type WordClass = (typeof WORD_CLASSES)[number];

export type VocabularyEntry = {
  /** The form in the taught variety. */
  target: string;
  /** What a reader of the bridge language recognises. */
  bridge: string;
  group: VocabularyGroup;
  /** A headword introduced for a dedicated word-relations drill. */
  relationOnly?: true;
  /**
   * The article, for a noun. Absent for everything else, and absent for a noun
   * whose gender nobody here has checked — an absent article is honest, and a
   * guessed one is a confident falsehood aimed at somebody who cannot detect it.
   */
  article?: Article;
  /** Other valid articles when the noun is presented without context. */
  alternateArticles?: readonly Article[];
  /**
   * The article of the BRIDGE noun — `die` for `Strassenbahn` beside `s Tram`.
   *
   * What makes an article question worth asking. Where the genders agree
   * («s Ässe», das Essen) the question is answered by knowing German and the
   * one mapping der→de, die→d, das→s, which the articles lesson teaches once;
   * asked noun by noun it was 32 questions nobody could get wrong for a
   * Zurich reason. So the drill asks only where the two differ, and a noun
   * whose bridge article nobody declared is not asked at all.
   */
  bridgeArticle?: BridgeArticle;
  /**
   * The forms worth knowing, for a word whose forms are the difficulty.
   *
   * A verb carries its paradigm, because a verb is learned by its forms and
   * the forms are where a German reader goes wrong (`gang`, `seit`, `isch
   * ghocket`). A noun earns a plural when the plural is not what a German
   * reader would produce.
   */
  forms?: readonly WordForm[];
  /**
   * One sentence the word lives in.
   *
   * WRITTEN FOR THIS PRODUCT, never lifted from a dictionary or a corpus. The
   * open resources for this variety are overwhelmingly research-licensed or
   * non-commercial, so copying an example sentence would be a licence problem
   * wearing the costume of a teaching aid — and the repo would have no way to
   * tell later which sentences were safe.
   */
  example?: { target: string; bridge: string };
  /**
   * The meaning a bridge reader will ASSUME, and be wrong about.
   *
   * THE ONE KIND OF WORD THE LIST COULD NOT EXPRESS. Every other row here
   * works because the two halves look different: `aalüte` is visibly not
   * `anrufen`, so a reader knows they have met something new. The dangerous
   * words are the opposite — `Peperoni`, `Eschtrich`, `schmöcke` — where a
   * German reader recognises the word, is certain they know it, and is wrong.
   * Nothing warns them, because there is nothing to notice.
   *
   * That is §2's problem in a single word. A learner cannot audit a word they
   * are sure of; the error is invisible from the inside and stays invisible
   * until it costs something — ordering `Peperoni` and getting a bell pepper
   * is funny, reading `Eschtrich` in a tenancy agreement is not.
   *
   * So the row carries three things rather than two: the Zurich word, what it
   * MEANS (`bridge`), and what a reader would have taken it to mean. It is in
   * the bridge language, like `bridge` itself, and it is required to name a
   * source for the same reason everything else here is — it is a claim about
   * two languages at once.
   *
   * Absent on most entries, including most of this group. `Trottoir` is not a
   * false friend: a German reader simply does not know it, which is a
   * different and much safer kind of gap.
   */
  mistakenFor?: string;
  /**
   * How a word lands, when it is not neutral. A CLOSED SET — the label is
   * rendered in seven languages from a key, never typed.
   *
   *   casual   among friends, at work with colleagues; odd in a letter.
   *   rude     among friends it is warmth, to a stranger or a boss it is an
   *            insult. `huere`, `Löli`, `Schnure`.
   *
   * WHY THIS IS NOT OPTIONAL FOR SLANG. Asked for: slang, "stuff like this".
   * The meaning of `huere` is the easy half. The half a learner cannot audit —
   * §2 again — is that saying it to the landlord is a different act from
   * saying it at the Stammtisch, and nothing in the word itself tells them.
   * A test refuses a `slang` entry without a register.
   */
  register?: "casual" | "rude";
  /**
   * The word class, where it cannot be read off the entry itself
   * (`lib/domain/vocabulary/word-class.ts`: an article makes a noun, person
   * forms make a verb). Set by the part of speech of the bridge, which is a
   * checkable fact about the written standard, not a claim about the dialect.
   */
  wordClass?: WordClass;
  /** The level of this word, for a course that declares levels. See `DeclaredLevel`. */
  level?: DeclaredLevel;
  /**
   * Who vouches for the detail above.
   *
   * Required by a test for any entry carrying an `article`, `forms`, an
   * `example` or a `mistakenFor`: those are claims about the language, and
   * this repo does not publish a claim about the language that names nobody. A
   * bare target/bridge pair inherits the pack's `vocabularySources` as before.
   */
  source?: string;
  /**
   * WHERE in `source` the entry was read: a dictionary entry's id, a
   * paragraph. For a course whose every word must be looked up rather than
   * remembered (Romansh, `packs/rm.ts`), so a reviewer can open the same
   * entry instead of trusting the row.
   */
  locator?: string;
};

/**
 * THE KIN OF THE VOCABULARY: per word, the word of another language that a
 * speaker of that language recognises in it (`lib/domain/vocabulary/
 * distance.ts`, `knowing`).
 *
 * Keyed by the entry's `target`, then by language tag. Kept beside the
 * vocabulary rather than on each entry because it is a different KIND of
 * claim with a different source: an entry says what a Zurich word means, a
 * kin says what a French or Italian word means, and that is read in a
 * dictionary of THAT language. Every kin names the source it was read in and
 * `accessed` the day; a test refuses one that names none, a key that is no
 * vocabulary word, and a tag that is the bridge's own.
 *
 * A language with no entry here simply has none: the profile offers only the
 * languages this register names, so a language is added by writing its rows.
 */
export type PackKin = {
  /** The word of the known language, as that language writes it. */
  word: string;
  /** Set when that word means something ELSE there: what it means, in the bridge language. */
  misleads?: string;
  /** An id into `lib/research/sources.ts`. */
  source: string;
};

export type KinRegister = {
  /** The day the sources were opened, ISO date. */
  accessed: string;
  words: Readonly<Record<string, Readonly<Record<string, PackKin>>>>;
};

/**
 * How advanced something is, when somebody DECLARES it rather than measures
 * it: the six bands of the Common European Framework.
 *
 * For a course entered from zero. A course entered from a sibling language
 * measures how far each item sits from that language and never reads this
 * (`lib/domain/practice/levels.ts`), so the Zurich pack declares none.
 */
export type DeclaredLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

/** How confident we are that a flagged form is actually wrong. */
export type Severity =
  /** Belongs to an identifiable OTHER variety. The learner cannot detect this; we must. */
  | "foreign"
  /** Not a form of the target at all. */
  | "unattested"
  /** Real in the target, but house style prefers another form. Not an error. */
  | "dispreferred"
  /** Legitimate spelling variation. Informational only, never shown as a mistake. */
  | "variant";

/**
 * Ranked by HOW CERTAINLY WRONG, so a gate can say "reject at or above X".
 *
 * `unattested` outranks `foreign` deliberately: a Bernese form is a real word
 * that a real person says, just not here, so the judgement is regional and
 * arguable. A ß in Swiss text — or a Russian ы in Ukrainian — is not a form of
 * the language at all, and no reviewer will overturn it. Ordering these the
 * other way round let both through the generation gate, which is exactly the
 * class of error this module exists to stop.
 */
export const SEVERITY_RANK: Record<Severity, number> = {
  unattested: 3,
  foreign: 2,
  dispreferred: 1,
  variant: 0,
};

export type VarietyRule = {
  /**
   * What to match. A string is matched as a whole word, Unicode-aware and
   * case-insensitively — which is the common case and keeps packs readable.
   * Use a RegExp only for patterns a word list cannot express.
   */
  match: string | RegExp;
  severity: Severity;
  /**
   * How to show this rule to a human. Required for a RegExp, because the
   * alternative is a page that prints `(?<!\p{L})tüü?tsch(?!\p{L})` at a
   * learner — which is what it did before this field existed.
   */
  display?: string;
  /** Why it is flagged, in English, for a learner. */
  reason: string;
  /** The variety it actually belongs to, when known. */
  origin?: string;
  /** The target-variety form to use instead. */
  suggest?: string;
  /**
   * A mechanical fix inside the matched form, for a mark no one word can
   * replace: «d'Idee» → «d Idee» is `{ from: "['’]\\s?", to: " " }`. Applied
   * only to the found form, never to the text around it.
   */
  fix?: { from: string; to: string };
  /**
   * Ids into `lib/research/sources.ts` for WHERE this form is said. Required
   * (by a test) for a rule that places a form in a dialect area: a regional
   * claim nobody can look up is exactly the kind that turned out wrong
   * (`nid` was once labelled Ostschweiz).
   */
  sources?: readonly string[];
};

/**
 * A shape the course never prints, beyond the chat gate's rules and leaks: a
 * standard-language shape no word list reaches (a final «-en», a kept «ge-»)
 * or another spelling convention's (Dieth's «äi», «y»). Read by the purity
 * gate only; a chat reply is not held to a house spelling. A test checks that
 * not one of the course's own lines has one.
 */
export type HouseMark = VarietyRule & { kind: "standard" | "spelling" };

/**
 * Orthography policy. The single biggest structural difference between the
 * cases we know about: Zurich German has NO standard spelling, so the same
 * word spelled two ways is variation, not error. Ukrainian has a state
 * orthography, so it is error. A checker that cannot express this difference
 * would either nag Swiss users or wave through Ukrainian mistakes.
 */
/** Writing direction of a script: left-to-right (Latin, Cyrillic, CJK) or right-to-left (Arabic, Hebrew). */
export type WritingDirection = "ltr" | "rtl";

/** Whether the script separates words with whitespace (`space`) or writes continuously (`none`, e.g. CJK). */
export type WordSeparation = "space" | "none";

export type Orthography = {
  /** Is there a recognised standard spelling for this variety? */
  standardised: boolean;
  /**
   * Writing direction of the script. Defaults to `"ltr"` via `writingDirectionOf`.
   * Declared on the pack so RTL scripts (`"rtl"`) set `dir` attributes without
   * hardcoding language codes in components.
   */
  direction?: WritingDirection;
  /**
   * How words are separated in running text. Defaults to `"space"` via
   * `wordSeparationOf`. Scripts without inter-word spaces set `"none"` so
   * tokenisers and matchers do not assume ASCII whitespace boundaries.
   */
  wordSeparation?: WordSeparation;
  /**
   * The locale whose rules upper- and lower-case this variety's text.
   *
   * Case folding is not the same everywhere (Turkish has two i's), and the
   * engine compares words by folding them, so it asks rather than assuming.
   */
  locale: string;
  /**
   * Spellings that are the same word written another way, as [from, to]
   * pairs applied in order: «Äbe» and «Ebe», «gsii» and «gsi».
   *
   * ONLY MEANINGFUL WITHOUT A STANDARD, and a test refuses them on a
   * standardised pack: where there is an official orthography a different
   * spelling is a different (and possibly wrong) word, and folding it away
   * would hide exactly the error such a learner needs to see.
   */
  respellings?: readonly (readonly [from: string, to: string])[];
  /**
   * ANOTHER WRITTEN STANDARD of the same language, turned into this course's:
   * British «organise» for American «organize». Both are right, so a typed
   * answer in the other one counts (`practice/compare.ts`). Not `respellings`:
   * those say that no spelling is wrong; here one outside both still is.
   *
   * Each pair is a pattern for one lower-case word and its replacement. Text
   * and not a RegExp, because the display it travels in is sent to the browser.
   */
  otherStandard?: readonly (readonly [pattern: string, ours: string])[];
  /**
   * How the purity gate folds a spelling without a standard
   * (`variety/purity.ts`): `lengthMark` removes a length mark (group 1 is
   * what stays: «stah» → «sta»), `long` tells a vowel marked long, and
   * `scht` writes «st» after the first letter as the variety says it
   * («Fäscht», «bisch»). Absent: no fold beyond case and `respellings`.
   */
  folds?: { lengthMark: RegExp; long: RegExp; scht?: boolean };
  /**
   * The vowels of this script and the pairs a speaker swaps without making
   * another word («ie» → «i», «ä» → «e»), for «only spelt differently»
   * (`practice/kinds/spot.ts`). Absent: two spellings are never just that.
   */
  vowels?: {
    /** One vowel letter. */
    letters: RegExp;
    /** Spellings of one vowel, made one first («ie» → «i»). */
    merges: readonly (readonly [from: string, to: string])[];
    /** The vowels a speaker swaps freely, and the one they all count as. */
    weak: RegExp;
    weakAs: string;
  };
  /** The polite address as this variety writes it («Sie», «Ihne»): a line's register (`situations/lines.ts`). */
  polite?: RegExp;
  /**
   * The polite and the familiar «you» as a register label prints them
   * («formal, with «vous»»): the words, where `polite` is the pattern that
   * finds them. A label that named German's «Sie» stood over French lines.
   */
  address?: { polite: string; familiar: string };
  /**
   * Words that differ only in a length mark or a respelling and are NOT one
   * word: «das» and «dass», «si» and «Sie». The purity gate treats two
   * spellings that fold alike as one word written two ways; each group here
   * is the exception, stated once.
   */
  distinct?: readonly (readonly string[])[];
  /** Name of the standard or house convention, for citing to the user. */
  convention: string;
  /**
   * What to say when our spelling differs from the learner's. With no
   * standard, the honest line is "we write it this way", not "you are wrong".
   */
  note: string;
};

/**
 * What language technology actually exists for this variety — which decides
 * which product surfaces can exist at all, rather than crashing when they
 * are opened.
 *
 * This is not a nice-to-have field. Zurich German has no usable dialect ASR
 * or TTS, so pronunciation feedback and auto-aligned transcripts are simply
 * not buildable and every clip needs a human transcript. Ukrainian has both,
 * so the same surfaces are buildable on day one. The engine reads this and
 * enables or hides; it never assumes.
 */
export type Capabilities = {
  /**
   * What recognition does to the TARGET variety.
   *
   * Replaced a bare `asr: boolean`, because a boolean cannot express the fact
   * that decides the whole speaking surface: a recogniser may exist, work
   * well, and still answer in a DIFFERENT variety from the one that was
   * spoken. Swiss German recognition transcribes dialect into Standard German
   * — so `available` is true and `returnsSpokenVariety` is false, and the two
   * together are what `lib/speech/evidence.ts` reads to decide whether a
   * transcript may be judged as the learner's own words.
   *
   * With one flag those two cases were indistinguishable, and the safe reading
   * was to call ASR unavailable — which was wrong in the other direction,
   * because Heidi CAN understand dialect speech, she simply cannot write it
   * down faithfully.
   */
  recognition: Recognition;
  /**
   * The same question about the BRIDGE variety, which has a different answer
   * and is the reason the speaking surface can exist at all today.
   *
   * Zurich is diglossic: the German somebody needs at a doctor's desk is Swiss
   * Standard German, recognition for it returns what was said, and §9 already
   * makes producing it a product output. Absent for a pack with no sibling
   * bridge.
   */
  bridgeRecognition?: Recognition;
  /** Speech synthesis good enough to put in front of a learner. */
  tts: boolean;
  /** Commercially licensed recorded audio exists; if false, we record it. */
  licensedAudio: boolean;
};

/**
 * The linguistic facts the speech engine needs, supplied rather than assumed.
 *
 * `lib/speech/` measures syllables, counts hesitations and asks a grammar
 * service for findings, and NOT ONE of those files may know what language it
 * is working on — the same house rule §4 states for the gate and the prompt.
 * Before this existed the syllable rule lived in a test, the filler words
 * lived in a test, and `SPEECH_LANG = "de-CH"` was a constant in the voice
 * module: swapping the pack to Ukrainian would have kept asking the
 * synthesiser for Swiss German.
 */
/**
 * One kind of device voice that may read the variety, and what the learner
 * must be told they are hearing when it does.
 */
export type VoiceRank = {
  /**
   * A BCP-47 language, lowercase. It matches a voice with exactly this tag or
   * a longer one (`de` matches `de-AT`).
   */
  lang: string;
  /**
   * The key of the sentence that says what this voice is really speaking,
   * rendered from the dictionaries (`voice.claim`). A key and not a
   * sentence, so it is never an English line inside a French page.
   */
  claim: string;
};

export type SpeechProfile = {
  /**
   * The BCP-47 tag to ask a synthesiser for.
   *
   * Not the same as the pack's `tag`: Zurich German is requested as `de-CH`
   * because no platform has a `gsw` voice, and asking for one gets silence.
   */
  lang: string;
  /**
   * Which of a device's voices may read this variety aloud, best first.
   *
   * A voice whose language matches no entry is never used: reading the
   * variety with an unrelated voice produces sounds that teach the wrong
   * thing. See `VoiceRank` and `lib/voice/variety.ts`.
   */
  voices: readonly VoiceRank[];
  /** Letters that can be a syllable nucleus. */
  vowels: string;
  /**
   * Do adjacent vowel LETTERS form one nucleus, or one each?
   *
   * The field the second pack forced into existence. German writes diphthongs
   * as adjacent vowels, so `Haus` is one syllable and merging is right.
   * Ukrainian has no diphthongs — `дякую` is дя-ку-ю — so merging reports two
   * where a speaker says three, and nothing anywhere fails. A rate wrong by a
   * third, in a language nobody here reads, is exactly the kind of error a
   * contract test over every pack exists to catch.
   */
  adjacentVowelsMerge: boolean;
  /**
   * What this language hesitates with — `äh`, `ähm`.
   *
   * Counted and never judged: native speakers produce them constantly, and a
   * product that flags them teaches somebody to talk like a document.
   */
  fillers: readonly string[];
  /**
   * The LanguageTool language code, or null where the variety has no checker.
   *
   * Null for Zurich German and that is correct rather than a gap: LanguageTool
   * has no Swiss German, and it would be worse if it did — a checker built for
   * a standard would flag every dialect form as an error. The bridge has one.
   */
  grammarCode: string | null;
  /** The grammar code for the bridge variety, where the checker does exist. */
  bridgeGrammarCode?: string | null;
  /**
   * The commonest words that tell the target and the bridge apart.
   *
   * Used to settle, from a real response, the one question a vendor's sales
   * page cannot: did the recogniser answer in the variety that was SPOKEN, or
   * translate it into the bridge? See `lib/speech/dialect-marker.ts`.
   *
   * FUNCTION WORDS, deliberately. Content words are cognate across these two
   * varieties and carry the correspondences that make them mutually legible;
   * what separates them reliably is the handful of words in every sentence —
   * which also means a ten-second clip is enough to decide.
   */
  markers?: {
    target: readonly string[];
    bridge: readonly string[];
  };
  /**
   * Which recogniser this course's speech goes to first
   * (`lib/domain/model/speech.ts`): `accurate`, the larger model, where
   * `lib/speech/measured.json` shows it making fewer errors on this course's
   * speech; absent is `fast`, the smaller one. Both stay in the chain, the
   * other as the fallback.
   */
  recogniser?: RecogniserLead;
  /**
   * How written forms of what this pack's voice reads are SAID, for a
   * synthesiser that would otherwise read them as letters (`SpokenForm`).
   * Applied in order by `lib/voice/read-aloud.ts`, to the text the voice is
   * handed and never to what the screen shows.
   */
  readAs?: readonly SpokenForm[];
};

/**
 * One written form and how a voice should say it.
 *
 * WHY. A synthesiser guesses at abbreviations and number formats, and its
 * guess is the general one for the language, not the one a country writes.
 * Measured with eSpeak NG's German voice (the voice Chromium on Linux
 * speaks with): «Fr. 3.20» came out as «F R, drei Punkt zwanzig» and
 * «10.02 Uhr» as «zehn Punkt null zwei Uhr». A learner who hears that learns
 * a price and a time nobody says. The rewrite is data because which forms
 * need one is a fact about how the language is written, and the engine
 * names no language.
 */
export type SpokenForm = {
  /** The written form, global so every occurrence is rewritten. */
  written: RegExp;
  /** What the voice is handed instead; `$1` and on are the form's groups. */
  said: string;
};

/**
 * The wider variety this pack is one dialect OF.
 *
 * Heidi teaches Swiss German and starts with Zurich, rather than teaching
 * "Zurich German" as if the rest did not exist. That distinction is not
 * marketing: the deterministic gate rejects Bernese forms *because* we are
 * currently teaching Zurich, not because Bernese is wrong. Naming the family
 * is what makes that coherent — and what makes a Bern pack, which will reject
 * Zurich forms, obviously the same kind of object rather than a contradiction.
 */
import type { AtlasData } from "../dialects/atlas-types.ts";
import type { PurityException } from "../dialects/purity.ts";

/**
 * One thing worth knowing about a dialect area.
 *
 * The exception to «no per-area prose» on the dialect pages, made on the
 * owner's request (2026-12-14) and kept narrow: a sentence or two, the
 * dialect forms it shows quoted from its source, and the source named. The
 * text exists in the site's languages that were written by hand; a page in
 * any other falls back to German, never to a machine translation.
 */
export type AreaFact = {
  kind: "fact" | "history";
  text: { de: string; en: string } & Partial<Record<string, string>>;
  /** An id from `lib/research/sources.ts`, opened and holding the claim. */
  source: string;
};

export type Family = {
  /** English name of the wider variety, e.g. "Swiss German". */
  name: string;
  /** What speakers call it, e.g. "Schwiizerdütsch". */
  endonym: string;
  /**
   * The roadmap: dialects we intend to add, in order, as `DialectArea` ids.
   *
   * IDS, NOT NAMES. It held display names — "Aargau", "Wallis" — and the areas
   * they refer to are called Aarau and Brig after the towns the dialects are
   * named for. Two hand-written lists matched by string, and they did not
   * match: both showed on the map as "not on the roadmap" when they were on
   * it. An id is checkable, and `family.test.ts` checks it.
   */
  planned: readonly string[];
  /**
   * Where these dialects are actually spoken, so the family can be drawn as a
   * map rather than asserted as a list.
   *
   * Optional: a pack without it simply gets no map, and the site renders the
   * names on their own. A family whose dialects do not sit inside one tidy
   * region should leave this out rather than invent a box for them.
   */
  atlas?: Atlas;
  /**
   * A dialect atlas counted per area (`AtlasData`, generated) and the links
   * from its word maps to this pack's vocabulary: the seed of the lexicon
   * grid, concept × area (`lib/dialects/grid.ts`).
   */
  /**
   * `purity`: the foreign-looking forms this course's sentences keep, each with
   * its reason (`lib/dialects/purity.ts`). A hit missing here fails the test.
   */
  wordAtlas?: { data: AtlasData; links: Readonly<Record<string, string>>; purity?: readonly PurityException[] };
  /**
   * Per area, a few things worth knowing: short, surprising, each from one
   * source that was opened and holds it word for word (`AreaFact`).
   */
  facts?: Readonly<Record<string, readonly AreaFact[]>>;
  /**
   * Every dialect area of the family, whether or not Heidi teaches it or can
   * detect it.
   *
   * Deliberately separate from `planned`, which is a ROADMAP — the dialects we
   * intend to add, in order. Conflating the two is what made the map answer
   * "where is Swiss German spoken?" with a product decision, and left a reader
   * wondering why Graubünden was missing from a map of Switzerland.
   */
  areas?: readonly DialectArea[];
  /**
   * The branches those areas fall into, where the field has established some.
   *
   * Absent for a family with no settled internal division — which is a fact
   * about the family, not a gap in this file, and the page renders the areas
   * as a flat list rather than inventing headings for them.
   */
  dialectGroups?: readonly DialectGroup[];
  /**
   * The same everyday words across the family's areas: what the dialects
   * page compares, recognises and narrows down. See `DialectRegister`.
   * Absent for a family nobody has compared yet, and the page then shows no
   * comparison rather than an empty one.
   */
  register?: DialectRegister;
};

/**
 * Where a form in the register was read: a source id from
 * `lib/research/sources.ts` and the place in it (the map and its survey
 * number, or the section), written in the source's own language.
 */
export type RegisterCite = { source: string; locator: string };

/**
 * Another form the same source shows inside the area. `rule` names a form the
 * gate already holds (`VarietyRule.match`), so it is not typed twice.
 */
export type RegisterVariant = ({ form: string } | { rule: string }) & { place?: string };

/**
 * One area's form of one item.
 *
 *   form   typed here, because nothing else in the pack holds it
 *   rule   a form the gate already rejects, named by its `match`
 *   same   the source shows the taught variety's type here
 *   none   no source that was opened gives it: rendered «not attested»,
 *          never filled in. `note` keys the reason in the dictionaries.
 */
export type RegisterCell =
  | { kind: "form"; form: string; cite: readonly RegisterCite[]; also?: readonly RegisterVariant[]; note?: string }
  | { kind: "rule"; rule: string; cite: readonly RegisterCite[]; also?: readonly RegisterVariant[]; note?: string }
  | { kind: "same"; cite: readonly RegisterCite[]; also?: readonly RegisterVariant[]; note?: string }
  | { kind: "none"; note: string };

/**
 * Where the taught variety's own form of an item is read from in this pack —
 * never typed in the register, so the comparison cannot show a form the
 * course does not teach.
 */
export type RegisterReference =
  | { vocab: string }
  | { verb: readonly [bridge: string, label: string] }
  | { suggestOf: string }
  /** A pattern rather than a word; `holds` is the pack form it must agree with. */
  | { pattern: string; holds: readonly [bridge: string, label: string]; ending: string };

export type RegisterItem = {
  /** Stable id; keys the item's name in the dictionaries. */
  id: string;
  reference: RegisterReference;
  /** Where the taught area's form was read, and what else that source shows there. */
  referenceCite: readonly RegisterCite[];
  referenceAlso?: readonly RegisterVariant[];
  /** Offered as something a listener can tick in the "which dialect" helper. */
  clue: boolean;
  /** Where the course teaches the taught form, when it does. */
  lesson?: { route: "vocabulary" } | { route: "grammar"; topic: string };
  /** Every other compared area, by `DialectArea.id`. */
  cells: Readonly<Record<string, RegisterCell>>;
};

/**
 * The family compared: the same everyday words in several areas, ONE register.
 *
 * Every form carries the source it was read in, and a cell nobody could read
 * safely stays empty. `lib/dialects/register.ts` resolves it against this
 * pack and `register.test.ts` holds it to both rules.
 */
export type DialectRegister = {
  /** The day every source cited here was opened and read (ISO date). */
  accessed: string;
  /** The areas compared, by `DialectArea.id`; the taught one among them. */
  areas: readonly string[];
  items: readonly RegisterItem[];
  /** Per area, the items by which an ear recognises it. */
  recognise: Readonly<Record<string, readonly string[]>>;
  /** Per area, what its description in the dictionaries rests on. */
  profileSources: Readonly<Record<string, readonly string[]>>;
};

/**
 * The family, placed.
 *
 * A pack states coordinates and nothing about drawing — the outline, the
 * projection and the viewBox belong to `lib/geo`, which knows about maps and
 * nothing about dialects. `region` names which outline to draw them on.
 *
 * The earlier version of the dialect figure argued, in its own comment,
 * against drawing Switzerland at all: a recognisable silhouette would be a
 * cartographic claim, and the patches were not where those dialects are. The
 * conclusion was wrong even though the worry was right. The fix for "this map
 * would be inaccurate" is an accurate map — real cities at real coordinates,
 * marking where a dialect is spoken rather than drawing a boundary around it.
 * Isoglosses genuinely do not follow cantonal borders, so we draw no borders;
 * Bernese genuinely is spoken at Bern, so we can point at Bern.
 */
/**
 * One dialect area of the family, as a place on the map and a claim we can back.
 *
 * WHY AREAS AND NOT CANTONS. A canton is an administrative boundary and a
 * dialect is not: isoglosses cross cantonal borders and always have, which is
 * why the language map (`language-map.tsx`) says under itself that its
 * canton-shaped dialect areas are a handle, not a border. Central
 * Switzerland is one dialect area across six cantons; Basel-Stadt and
 * Basel-Landschaft are one across two. Listing `cantons` gives a reader the
 * handle they actually have — they know which canton they are in — without
 * asserting that the dialect stops at the line.
 *
 * WHY THERE IS NO PROSE HERE. The same split the grammar topics use: an
 * endonym and a town are not in any language, an explanation is, and a pack is
 * English-source. The words live in the dictionaries, keyed by `id`.
 *
 * WHY THERE ARE NO EXAMPLE FORMS EITHER. They would be a second copy of what
 * the gate already knows. An area names a `ruleOrigin` instead, and its
 * distinguishing forms are READ OUT of `pack.rules` — so the page can never
 * claim a form the checker does not enforce, and adding a rule improves the
 * page for free. An area with no rules yet shows none and says so, which is
 * the honest state of "Heidi cannot tell this apart yet".
 */
/**
 * A branch of the dialect family, as the field established it.
 *
 * WHY THIS IS IN THE PACK AND NOT THE PAGE. "Swiss German is not one
 * language" is the third fact the dialect page leads with, and until now the
 * page proved it with a list of eleven names — which reads as eleven flavours
 * of one thing. The structure is the interesting part and it is not ours: the
 * Alemannic dialects divide into Low, High and Highest, the divisions are
 * drawn by specific sound changes, and an area belongs to one because of where
 * it falls relative to those lines. That is a claim about language, so it
 * lives with the language data and names the atlas that vouches for it.
 *
 * NOTHING HERE IS PROSE. `id` keys the name and the explanation in the
 * dictionaries, exactly as a grammar topic does, and `diagnostic` is a pair of
 * FORMS rather than a sentence about them — `Kind` inside the Low Alemannic
 * line, `Chind` outside it. A pair of forms is the same in seven languages and
 * is the kind of thing this product can actually be held to.
 *
 * Generic on purpose: nothing here says Alemannic. A pack for another family
 * declares its own groups, or declares none.
 */
export type DialectGroup = {
  /** Stable id, keying the name and explanation in the dictionaries. */
  id: string;
  /**
   * The contrast that draws the boundary, as forms rather than as a
   * description of forms. `inside` is what you hear within the group,
   * `outside` what you hear beyond it, and `standard` the bridge form both are
   * versions of — so a reader can see the line rather than be told about it.
   */
  diagnostic?: { inside: string; outside: string; standard: string };
  /** Ids from `lib/research/sources.ts`. A group with none fails the build. */
  sources: readonly string[];
};

export type DialectArea = {
  /** Stable, lowercase, hyphenated. A URL segment; renaming one breaks links. */
  id: string;
  /**
   * Which `pack.dialectGroups` entry it belongs to.
   *
   * ABSENT IS A REAL ANSWER and the reason this is optional. Innerschwyzer-
   * tütsch as drawn here spans Lucerne, which is High Alemannic, and Uri and
   * Unterwalden, which are Highest; Bündnerdütsch covers Chur and the Walser
   * settlements, which are likewise on two sides of the line. Assigning either
   * one a single branch would be a tidier page and a false claim, so they
   * carry none and the page says the area spans more than one.
   */
  group?: string;
  /** What speakers call it. A name, so it is not translated. */
  endonym: string;
  /**
   * Canton codes this covers. Reach, not a boundary — see above.
   */
  cantons: readonly string[];
  /** ISO code of the country when it is not Switzerland (`LI`); absent means Switzerland. */
  country?: string;
  /** The town the dialect is named after in practice, and the map point. */
  town: string;
  place: GeoPlace;
  /**
   * The `origin` value its rules carry in `pack.rules`, when the gate can
   * already place this variety. Absent means we cannot yet, and the page says
   * so rather than inventing something.
   */
  ruleOrigin?: string;
  /**
   * Who vouches for this being a distinct area. Ids from
   * `lib/research/sources.ts`. A test refuses an area that names none —
   * correctness at this scale is not a matter of being careful, it is a matter
   * of making carelessness fail the build.
   */
  sources: readonly string[];
};

export type Atlas = {
  /** Which outline to place these on. See `lib/geo/regions`. */
  region: GeoRegionId;
  /** Where the taught variety is spoken. */
  home: GeoPlace;
};

/**
 * One run of `pnpm run model:eval` for one model on this course
 * (`lib/domain/model/measured.ts` reads it; the report is
 * docs/product/model-evaluation-2026-12-14.md).
 */
export type ModelMeasurement = {
  ranAt: string;
  lines: number;
  /** Of the asked calls, the share answered with any text. */
  answered: number;
  /** Write answers with no rule finding, no other dialect's form and nothing left untranslated. */
  writeNoLeak: number;
  writeChrf: number;
  understandChrf: number;
};

/**
 * HOW A REGION WRITES ITS STANDARD LANGUAGE: conventions (spelling, quotes,
 * numbers, money, times, dates, letters) and words of its own, each with the
 * source that writes it down. A pack that has them gets the «convention»
 * questions and the writing lessons (`practice/kinds/convention.ts`,
 * `lessons/writing.ts`); the engine never names the region.
 */
export type WrittenConvention = {
  id: string;
  topic: string;
  right: readonly string[];
  wrong?: readonly string[];
  source: string;
  at: string;
  quote: string;
};
export type RegionalWord = { regional: string; elsewhere: string; category: string; source: string; at: string };
export type WrittenConventions = {
  conventions: readonly WrittenConvention[];
  words: readonly RegionalWord[];
  /** By source id: what to call it and where to read it. */
  sources: Readonly<Record<string, { title: string; url: string }>>;
};

export type VarietyPack = {
  tag: VarietyTag;
  /** English name, e.g. "Zurich German". */
  name: string;
  /** What speakers call it, e.g. "Züridütsch". */
  endonym: string;
  /** Where it is spoken, for the learner's orientation. */
  region: string;
  /** The wider variety this is a dialect of, when it is one. */
  family?: Family;
  /** How each model did on this course, by model id as the chain names it. */
  measuredModels?: Readonly<Record<string, ModelMeasurement>>;
  /** Ranked: the first `sibling` is the default correspondence source. */
  bridges: readonly Bridge[];
  learner: LearnerProfile;
  correspondences: readonly Correspondence[];
  /**
   * The handful of structural facts that make this variety hard to follow for
   * somebody who already reads the bridge. Empty for a pack that has not
   * written them yet — the page simply does not appear.
   */
  grammar?: readonly GrammarTopic[];
  /**
   * The words worth knowing first. Empty for a pack that has not chosen them
   * yet — the page simply does not appear.
   */
  vocabulary?: readonly VocabularyEntry[];
  /**
   * Words of OTHER languages a learner may know that lead to a word of this
   * vocabulary, or away from it. See `KinRegister`.
   */
  kin?: KinRegister;
  /**
   * The subject pronoun this variety puts in front of each person's verb form.
   *
   * WHY THIS IS DATA AND NOT A LABEL. A conjugation drill used to print the
   * person in the READER's language — «мы ___», «we ___», «wir ___» — and ask
   * which Zurich form belongs to it. That is the product translating the thing
   * it is teaching. A learner who answers it correctly has still never seen
   * `mir chömed`, which is the only string any of this was for, and a Russian
   * reader was being shown a Russian pronoun on a page whose entire claim is
   * that you learn the variety by meeting it.
   *
   * So the prompt is built from HERE, in the taught variety, and the reader's
   * pronoun moves underneath it as a gloss — the same shape every other
   * exercise already uses: the dialect leads, the bridge supports.
   *
   * PARTIAL ON PURPOSE. `plural` and `past` are grammatical categories rather
   * than persons and have no subject to print; they keep the dictionary label,
   * because "past tense" is a fact about the reader's understanding and not a
   * word of the variety. A pack that has not written these prints labels the
   * old way and loses nothing but the improvement.
   */
  subjects?: Partial<Record<FormLabel, string>>;
  /**
   * The person labels this variety's paradigms use, in the order a paradigm
   * is printed. A form may carry one of these or a `FORM_CATEGORIES` label
   * and nothing else; a test over every pack holds it to that.
   */
  persons?: readonly FormLabel[];
  /** Other spellings of a person's pronoun, accepted when typed: the unstressed first person. */
  subjectVariants?: Readonly<Partial<Record<FormLabel, readonly string[]>>>;
  /** The grammatical person behind each of `persons`. See `GrammaticalPerson`. */
  personOf?: Partial<Record<FormLabel, GrammaticalPerson>>;
  /** The articles, for a variety that has them. See `Articles`. */
  articles?: Articles;
  /** Whole present paradigms of the verbs worth drilling person by person. See `Paradigm`. */
  paradigms?: readonly Paradigm[];
  /**
   * The vocabulary groups, in the order the word list shows them. Every
   * entry's `group` is one of these.
   */
  vocabularyGroups?: readonly VocabularyGroup[];
  /**
   * Which grammar topic explains a question generated from the word list.
   *
   * THE GAP THIS CLOSES. A practice item says where it came from, and a
   * vocabulary item came from a WORD — so when somebody got `d Huus` wrong,
   * the panel could offer the word list and nothing else. But "which article"
   * is not a fact about `Huus`; it is a fact about this variety having three
   * articles that do not line up with the German ones, and there is a page
   * that says so. Every article question was being explained by a link to a
   * glossary.
   *
   * IN THE PACK BECAUSE IT IS A FACT ABOUT THE VARIETY. `articles` is the
   * Zurich topic id; another variety's article question is explained by
   * another topic, or by none. A map in the generator would be a Swiss fact
   * living in `lib/domain`, which is the leak AGENTS.md is about.
   *
   * Checked against `grammar` by a test, so a renamed topic is a build
   * failure rather than a silently missing explanation.
   */
  explains?: {
    /** The topic behind "which article does this noun take". */
    article?: string;
    /** The topic behind "which form goes with this person". */
    form?: string;
    /** The topic behind "which auxiliary does this verb's past take". */
    auxiliary?: string;
    /** The topic behind "what time was just said". */
    clock?: string;
  };
  /**
   * Who vouches for the vocabulary. Ids from `lib/research/sources.ts`.
   *
   * Separate from a dialect area's sources because it is a different KIND of
   * claim needing a different authority: an atlas maps where a form is spoken
   * and says nothing about what it means. Citing the SDS for a gloss would be
   * a reference that looks right and does not support the sentence above it.
   */
  vocabularySources?: readonly string[];
  /**
   * One line of the target variety that a speaker of the bridge language
   * cannot parse — the hero shows it, then answers it. Optional: a pack
   * without one simply gets a hero with no demonstration.
   *
   * Pick a sentence that FAILS honestly. "Chunnsch" and "hüt Aabig" are opaque
   * to a Standard German reader; a sentence they can half-guess proves nothing
   * and quietly tells them they do not need this.
   */
  showcase?: {
    line: string;
    /**
     * What the line means, in the bridge language, and its words one by one.
     * The chat is told both when a message uses them (`ground.ts`): the site's own example came back
     * from `/en/chat` as "Do you also still verb?", a model reading «verbi»
     * as a verb. A line the product shows as its proof must never be
     * mistranslated by the product.
     */
    bridge?: string;
    words?: readonly { target: string; bridge: string }[];
    /**
     * Shorter stretches of the line people ask about on their own, each with
     * its meaning: «Was heisst Chunnsch au no verbi?» is not the whole line,
     * and a model answered it "Are you still coming?" and "coming by
     * again" (2026-12-02), dropping «au». Known when the message contains
     * every word of the stretch.
     */
    fragments?: readonly { target: string; bridge: string }[];
  };
  /**
   * Words the check caught in live answers and the repair replaced, kept as
   * the home page's evidence that the check exists (`TrustSection`). Only
   * words actually seen, with where they were recorded beside them; the
   * replacement is never written here — the page runs the repair on them.
   */
  caught?: readonly string[];
  /**
   * Words the vocabulary teaches with ONE meaning that are also, spelled the
   * same, a different word: «si» is taught as the verb "sein" and is far more
   * often the pronoun "sie"; «mir» is "wir" and also "mir". Each maps to the
   * words that, in the line's own German, show the taught meaning; a
   * situation asks «Was heisst X hier?» about it only when one is there
   * (`wordAsksOf`). Found on 2026-11-28, when «Si hät d Nacht guet gschlafe»
   * asked for «si» and marked «sein» right.
   */
  homographs?: Readonly<Record<string, readonly string[]>>;
  /**
   * The OTHER meaning of each homograph, in the bridge language, and the
   * words that show it in a line's German: «mir» is taught as «wir» and is
   * also «mir». It is the first wrong option a question about the word
   * offers — the confusion a German reader actually makes — and the feedback
   * shows one course line of each meaning side by side
   * (`lib/domain/questions/standard.ts`). Only words in `homographs`, and
   * only the meanings the pack's own note on them names.
   */
  homographOther?: Readonly<
    Record<
      string,
      {
        means: string;
        cues: readonly string[];
        /**
         * The rule that tells the two senses apart in a line, when there is
         * one the learner can use: `role` (the verb's number and the case),
         * `modal` (the verb after a modal). The words are the dictionaries'
         * (`practice.lessons["homograph-role"]`). Without it, the feedback
         * says only that the word has the other sense, and shows a line of it.
         */
        lesson?: "homograph-role" | "homograph-modal";
      }
    >
  >;
  /**
   * The rule origins (`VarietyRule.origin`) that are Swiss German of another
   * region: a form from one of them, chosen in place of the taught one, is
   * close, not wrong (`questions/standard.ts`, `lookalikeVerdict`). An
   * origin not listed («Germany», «Standard German») stays wrong.
   */
  swissOrigins?: readonly string[];
  /** How the standard language this pack writes (as its target or its bridge) is written in its region (`WrittenConventions`). */
  writtenConventions?: WrittenConventions;
  /**
   * One message written twice in the taught variety, for the model: `wrong`
   * with a tone instruction («but friendly») leaked into the wording, `right`
   * with the tone carried by the words. An example teaches the difference
   * better than the rule above it, and it has to be in the variety, so it is
   * the pack's.
   */
  toneExample?: { wrong: string; right: string };
  /**
   * Short lines in the taught variety the CHAT prompt quotes, so no engine file
   * has to write the language itself: how Heidi says she is unsure, a
   * conversational follow-up question, and what a suggested reply looks like.
   */
  chatExamples?: { unsure: string; question: string; replies: readonly string[] };
  /** Wording and recognisers specific to this variety's correspondence. */
  correspondence?: {
    greetings: readonly string[];
    neutralGreeting: string;
    replyDecisionQuestion: string;
  };
  /**
   * «Talk with Heidi» in the taught variety, for what is written without a
   * model (`domain/chat/talk.ts`): `fix` introduces the right form of a line
   * the learner got wrong (`{line}` is the line), `heard` is said when there
   * is nothing else to say, and `followUps` are the short questions one of
   * which ends a reply that asked nothing, by the learner's level. Every line
   * passes this pack's own gate (`talk.test.ts`).
   */
  talk?: {
    fix: string;
    heard: string;
    followUps: { beginner: readonly string[]; middle: readonly string[]; advanced: readonly string[] };
  };
  rules: readonly VarietyRule[];
  /**
   * Bridge words that never occur in the target: «ist», «nicht», «Übung» in
   * a text claiming to be Zurich German.
   *
   * `rules` names NEIGHBOURING dialects, and a model asked for Zurich German
   * drifts that way; it drifts the other way too, back into the Standard
   * German it was mostly trained on, and «Mir händ hüt e Übung» passed the
   * gate clean. Kept apart from `rules` because it is a different kind of
   * claim (one word list per bridge rather than a dialect map) and a hundred
   * of them would bury the regional rules on `/method`. `check` applies both.
   *
   * ONLY words the target never uses. A word both varieties share («und»,
   * «Sie», «immer») or one the target uses in another sense does not belong
   * here, however German it looks.
   */
  leaks?: readonly VarietyRule[];
  /**
   * Small fields of meaning over the vocabulary's headwords (meals, weekdays,
   * ways of moving, the small words of time): what a word question's wrong
   * options are drawn from, so each one is something the word could plausibly
   * mean (G, 2026-12-06: «Säckli» was offered «Mann» and «Schwester»). A word
   * in no field is not asked as a meaning question. See
   * `packs/gsw-zh-semantic.ts`.
   */
  semanticFields?: Readonly<Record<string, readonly string[]>>;
  /**
   * The days of the week as a reader may type them in the variety, Sunday
   * first, every spelling a reader uses for each day: how «am Ziischtig» in
   * a question about what is on is read as a date (`domain/chat/live.ts`).
   * The engine holds the interface languages' names; the variety's are here.
   */
  weekdays?: readonly (readonly string[])[];
  /**
   * More wrong meanings for a field, in the bridge language, for the
   * gsw → reader meaning question only: the same kind of thing as the field,
   * never a meaning of a word in it, never shown as a Zurich word. See
   * `ZURICH_FIELD_DECOYS`.
   */
  fieldDecoys?: Readonly<Record<string, readonly string[]>>;
  /**
   * Bridge words the target uses too, in the same sense: «immer», «sehr».
   *
   * The purity gate (`purity.ts`) reads the vocabulary as "the target form of
   * this bridge word is that one". For a word both varieties say, the pair is
   * an alternative and not a replacement, and this is where the pack says so.
   * Only words a source shows in the target.
   */
  sharedWithBridge?: readonly string[];
  /**
   * Which persons of the verb tables (`VocabularyEntry.forms`, by label) are
   * read as "this pronoun, then the bridge's form of the verb", and the name
   * the check gives such a form. See `conjugation-leaks.ts`: the bridge's
   * first person after the pronoun is a leak the word lists cannot hold,
   * because the bare form may be part of some other word or sentence.
   */
  conjugationLeaks?: {
    persons: readonly string[];
    origin: string;
    /**
     * The variety's own form of another person after a pronoun, flagged under
     * `origin`: each pair is [pronoun, the person whose forms are wrong after
     * it]. Name only pairs whose forms cannot be another word.
     */
    agreement?: { origin: string; pairs: readonly (readonly [string, string])[] };
  };
  /**
   * Messages the owner can send to find native readers for the course
   * (`/owner`), one per place they are found. `{url}` is the review link with
   * this message's `via` code, `{min}` the readers a line needs to count as
   * confirmed. A claim in one has to be one the product keeps.
   */
  reviewInvitations?: readonly { via: string; title: string; text: string }[];
  /** What the course's own printed lines must not contain beyond `rules` and `leaks`. See `HouseMark`. */
  houseMarks?: readonly HouseMark[];
  orthography: Orthography;
  capabilities: Capabilities;
  /**
   * What the speech engine needs to work on this language. See `SpeechProfile`.
   */
  speech: SpeechProfile;
};

/** The surface this pack opens on — never assumed, always read. */
export function frontDoor(pack: VarietyPack): Skill {
  return pack.learner.priority[0];
}

/** What to print for a rule. Literal matches show themselves. */
export function ruleLabel(rule: VarietyRule): string {
  if (rule.display) return rule.display;
  return typeof rule.match === "string" ? rule.match : rule.match.source;
}

/** The sibling bridge a pack teaches from, if it has one. */
export function siblingOf(pack: Pick<VarietyPack, "bridges">): Bridge | undefined {
  return pack.bridges.find((b) => b.relation === "sibling");
}

/**
 * The language tag of the bridge a learner reads meanings in, without its
 * region: `de-CH` → `de`. The sibling when there is one, else the first
 * bridge. It is what a `lang` attribute around a meaning carries and what a
 * recogniser is asked for; nothing outside the pack spells it.
 */
/** The grammar of the bridge a learner reads, when the pack declares one (`BridgeGrammar`). */
export function bridgeGrammar(pack: Pick<VarietyPack, "bridges">): BridgeGrammar | undefined {
  return (pack.bridges.find((b) => b.relation === "sibling") ?? pack.bridges[0])?.grammar;
}

/**
 * How the pack marks a line's register: its own polite address, the bridge's
 * familiar one (`situations/lines.ts`). A language with one «you» (English)
 * declares no address and has no register to read: the «du» in a line's German
 * is the translation's choice, not something the line says.
 */
export function registerMarks(pack: Pick<VarietyPack, "bridges" | "orthography">): { polite?: RegExp; familiar?: RegExp } {
  if (!pack.orthography.polite && !pack.orthography.address) return {};
  const familiar = bridgeGrammar(pack)?.familiar;
  return { ...(pack.orthography.polite ? { polite: pack.orthography.polite } : {}), ...(familiar ? { familiar } : {}) };
}

/**
 * Whether the vocabulary's meanings are written in a standard of the taught
 * language (a `sibling` or `roof` bridge), so that a meaning can stand in a
 * line as the word a learner must not use (`lookalike.ts`, `purity.ts`). A
 * `gloss` bridge only explains: «Jau hai fever.» is not Romansh with one
 * standard word, it is English in a Romansh line.
 */
export function standardPairs(pack: Pick<VarietyPack, "bridges">): boolean {
  const first = pack.bridges[0];
  return first !== undefined && first.relation !== "gloss";
}

export function bridgeLanguageTag(pack: Pick<VarietyPack, "bridges">): string {
  const bridge = pack.bridges.find((b) => b.relation === "sibling") ?? pack.bridges[0];
  return bridge?.tag.split("-")[0] ?? "";
}

/**
 * How two spellings of this variety are compared: the part of the pack a
 * word comparison needs, and nothing else of it.
 */
export type Spelling = {
  standardised: boolean;
  locale: string;
  respellings: readonly (readonly [from: string, to: string])[];
  otherStandard?: Orthography["otherStandard"];
};

export function spellingOf(pack: Pick<VarietyPack, "orthography">): Spelling {
  const { standardised, locale, respellings, otherStandard } = pack.orthography;
  return { standardised, locale, respellings: standardised ? [] : (respellings ?? []), ...(otherStandard ? { otherStandard } : {}) };
}

/** Writing direction of the taught variety's script (`"ltr"` unless declared `"rtl"`). */
export function writingDirectionOf(pack: Pick<VarietyPack, "orthography">): WritingDirection {
  return pack.orthography.direction ?? "ltr";
}

/** How words are separated in the taught variety's script (`"space"` unless declared `"none"`). */
export function wordSeparationOf(pack: Pick<VarietyPack, "orthography">): WordSeparation {
  return pack.orthography.wordSeparation ?? "space";
}
