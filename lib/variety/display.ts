import { VARIETY, packOf } from "./active.ts";
import type { VarietyPack } from "./pack.ts";
import type { Course } from "../course/registry.ts";
import { check } from "./check.ts";
import { repairLine } from "./repair.ts";
import { areasOf, gatesDialects, isTaught, marksFor, sourcesFor } from "./family.ts";
import { bridgeGrammar, bridgeLanguageTag, frontDoor, type BridgeGrammar, ruleLabel, spellingOf, writingDirectionOf, type Severity, type Skill, type Spelling, type WordClass, type WritingDirection } from "./pack.ts";
import { yardstickOf, type KinOf, type Yardstick } from "../domain/vocabulary/distance.ts";
import { wordClassOf } from "../domain/vocabulary/word-class.ts";
import type { Atlas } from "./pack.ts";
import { FORM_JUDGEMENT_MAX_WER } from "@bitbaum/speechkit";
import { verdicts, type MeasureId, type Verdict } from "../speech/capability.ts";
import { mayRewrite, spokenVarieties } from "../domain/speaking/varieties.ts";
import type { SpokenVarietyId } from "../domain/speaking/varieties.ts";
import { withItsArticle } from "./elision.ts";
import { courseVoice, type CourseVoice } from "../voice/read-aloud.ts";

/**
 * The pack, minus everything written in English for developers.
 *
 * A variety pack is authored in one language — ours — because it is data about
 * a language, read by whoever maintains it and by the model. Several of its
 * fields are prose: `learner.who`, `learner.because`, `rules[].reason`,
 * `correspondences[].cue`, `orthography.note`. They are correct, useful, and
 * must never reach a reader.
 *
 * They did. Three times:
 *
 *   - `orthography.note` rendered a paragraph of English at the bottom of the
 *     dialect checker, in all seven locales, including Russian.
 *   - `learner.because` rendered another on the About page, likewise.
 *   - a finding's `reason` explained a Bernese form in English to a French
 *     reader, inside the one feature whose entire job is telling a learner
 *     which regional form they are looking at.
 *
 * Each was fixed where it was found, which is why there was a third. The fix
 * that ends it is not vigilance: it is that a component cannot reach the
 * field at all. `app/**\/*.tsx` imports THIS, never `active.ts`, and
 * `display.test.ts` fails the build if that ever stops being true.
 *
 * API routes still import the full pack — they build the model's prompt, and
 * the prompt is meant to be English.
 */

export type DisplayRule = {
  /** What to print. Literal matches show themselves; regexes carry a label. */
  label: string;
  severity: Severity;
  /** A PLACE, e.g. "Bern" — not a sentence. Safe in any locale. */
  origin?: string;
  /** The form this variety uses instead. A dialect word, not prose. */
  suggest?: string;
};

export type DisplayCorrespondence = {
  bridge: string;
  target: string;
  /** e.g. `k → ch`. Letters, not prose. */
  rule: string;
};

/** A grammar topic, forms only. Its words live in the dictionaries, by id. */
export type DisplayGrammar = {
  id: string;
  /**
   * Which band it belongs to — a closed key, so it projects like every other
   * enum here and the dictionaries hold the heading it renders under.
   */
  band: string;
  examples: readonly { target: string; bridge: string }[];
};

/**
 * A dialect area, projected.
 *
 * Everything here survives because none of it is in any language: a slug, an
 * endonym (which is a NAME, and a name does not translate), canton codes, a
 * town and a point. The sentence explaining the dialect is translated and
 * lives in the dictionaries, keyed by `id` — the same split the grammar topics
 * make.
 *
 * `marks` is projected too, and it is the interesting one: it is READ from the
 * pack's rules rather than stored, so a page cannot show a form the gate does
 * not enforce. An empty list is the honest "Heidi cannot place this yet".
 */
/** A branch of the family, projected. `id` keys the words in the dictionaries. */
export type DisplayGroup = {
  id: string;
  diagnostic?: { inside: string; outside: string; standard: string };
  sources: readonly string[];
};

export type DisplayArea = {
  id: string;
  endonym: string;
  /**
   * Which branch it belongs to, or absent where it genuinely spans two. See
   * the note on `DialectArea.group` — absent is an answer, not a hole.
   */
  group?: string;
  cantons: readonly string[];
  /** ISO code when the area is in another country than Switzerland (`LI`). */
  country?: string;
  town: string;
  place: { lon: number; lat: number };
  marks: readonly { theirs: string; ours: string }[];
  /**
   * Ids into `lib/research/sources.ts`. An id is not English prose — it is a
   * key — so it survives the projection, and a page can render the citation
   * without reaching past this file for the pack.
   */
  sources: readonly string[];
  /** True for the one variety this deployment actually teaches. */
  taught: boolean;
};

export type DisplayVariety = {
  tag: string;
  /** Writing direction of the taught variety's script, for `dir` attributes. */
  dir: WritingDirection;
  /**
   * The skill this pack's learners start with (`learner.priority[0]`): one
   * word of a closed list, not prose, so it survives the projection. The
   * personal page reads it to decide whether "you have not listened yet" is
   * advice for THIS course's learner.
   */
  frontDoor: Skill;
  /**
   * The variety's own name for itself. The ONE name that survives.
   *
   * An endonym is language-neutral by definition: «Züridütsch» is what it is
   * called in Russian, in French and in Romansh, because it is what the
   * speakers call it. That is why it renders anywhere.
   *
   * WHAT WAS REMOVED BESIDE IT, and it took a reader to notice. `name` was
   * "Zurich German" and `region` was "Canton of Zürich, Switzerland" — both
   * ENGLISH SENTENCES about a place, and both rendered in the footer of every
   * page in every language, plus the About page. Reported as: there is a place
   * where it says Canton of Zurich, even though we are looking at the German
   * version.
   *
   * This file's own header lists three previous escapes of exactly this kind
   * (`orthography.note`, `learner.because`, a finding's `reason`) and says the
   * fix that ends it is that a component cannot reach the field at all. These
   * two got through because they do not LOOK like prose — a name and a region
   * read as data until you try to say them in another language. They are gone
   * from the projection, and the reader-facing versions live in the
   * dictionaries where every other sentence on the site lives.
   *
   * `prompt.ts` still uses the pack's English `name`, and should: it is
   * building a prompt for a model, and the prompt is meant to be English.
   */
  endonym: string;
  /**
   * The language a meaning is written in, as a `lang` attribute wants it
   * (`de`). A tag, not prose. Every element that prints a bridge form names
   * it from here; it was the literal `"de"` in forty components.
   */
  bridgeTag: string;
  /**
   * The bridge's grammar (`BridgeGrammar`): closed word classes and verb
   * shape, words of the bridge and patterns, no prose. What the hardness of a
   * question reads in the browser (`practice/hardness.ts`); absent for a
   * bridge the engine knows no grammar of.
   */
  bridgeGrammar?: BridgeGrammar;
  /**
   * The family, by its endonym only — «Schwiizerdütsch». `family.name` was
   * "Swiss German" and went the same way as `name` above, for the same reason.
   */
  family?: { endonym: string; planned: readonly string[]; atlas?: Atlas };
  rules: readonly DisplayRule[];
  correspondences: readonly DisplayCorrespondence[];
  /**
   * Survives the projection intact: a pair of forms is not English prose. The
   * sentence explaining each one is translated and lives in the dictionaries,
   * looked up by `id`.
   */
  grammar: readonly DisplayGrammar[];
  /** Every dialect area of the family. Empty for a pack that has not mapped one. */
  areas: readonly DisplayArea[];
  /** The branches those areas fall into. Empty where the family has none. */
  dialectGroups: readonly DisplayGroup[];
  /**
   * The words worth knowing first. A form, its bridge equivalent and a group
   * key — all three survive the projection because none is English prose; the
   * group's LABEL is translated and lives in the dictionaries.
   */
  vocabulary: readonly {
    target: string;
    bridge: string;
    group: string;
    /**
     * The article, the forms and an example all project for the same reason
     * the rest does: they are the variety's own words and a closed-set key,
     * never English prose. `FormLabel` is a key the dictionaries translate,
     * which is exactly why it was made closed rather than a free string.
     */
    article?: string;
    forms?: readonly { label: string; target: string; bridge: string }[];
    example?: { target: string; bridge: string };
    /**
     * The meaning a bridge reader would wrongly assume.
     *
     * Projects for the same reason `bridge` does: it is the BRIDGE language's
     * own words, not English prose written for maintainers. A page renders it
     * with `lang="de"` beside the bridge, which is what it is.
     */
    mistakenFor?: string;
    /** A closed key ("casual" | "rude") the dictionary renders — not prose. */
    register?: "casual" | "rude";
    /** A closed key (`WORD_CLASSES`), resolved once by `wordClassOf` so every page filters alike. */
    wordClass?: WordClass;
    /** An id into `lib/research/sources.ts`, so a page can cite per word. */
    source?: string;
  }[];
  /** Ids into `lib/research/sources.ts` — keys, not prose, so they project. */
  vocabularySources: readonly string[];
  /**
   * The words with two meanings (`VarietyPack.homographs`, `homographOther`):
   * what in a line's German shows the taught meaning, and the other one. Bridge
   * words, not prose. The feedback shows one line of each.
   */
  senses: Readonly<Record<string, { cues: readonly string[]; other: string; otherCues: readonly string[] }>>;
  /**
   * Per word, the word of another language a learner may know (`knowing` in
   * `vocabulary/distance.ts`). The other language's own word and, where it
   * misleads, its meaning in the bridge language: neither is English prose.
   */
  kin: Readonly<Record<string, KinOf>>;
  /** The languages `kin` has words of, in the order the pack first names them. */
  kinLanguages: readonly string[];
  /** `note` is deliberately absent — it is a paragraph of English. */
  orthography: { convention: string };
  /**
   * The polite and the familiar «you» (`Orthography.address`): words of the
   * variety, so they project. A register label prints them («formal, with
   * «vous»»); absent where the pack names none.
   */
  address?: { polite: string; familiar: string };
  /** How two spellings are compared, for the exercises that read what was typed. */
  spelling: Spelling;
  /** What "close to the sibling" is measured by, for the word list's ranking. */
  yardstick: Yardstick;
  /** The word groups, in the order the pack lists them. */
  vocabularyGroups: readonly string[];
  /**
   * What language technology exists for this variety.
   *
   * Three booleans, so it projects: there is no prose here to leak. A page
   * needs them because they decide which surfaces can exist at all — the
   * speaking screen explains that nothing transcribes this variety reliably,
   * which is true of Zurich German and false of Ukrainian, and a component
   * that assumed rather than read would be asserting a fact about a language
   * it is not teaching.
   */
  capabilities: { asr: boolean; tts: boolean; licensedAudio: boolean };
  /**
   * What the course's machine voice may read aloud — the line, its meaning,
   * or nothing — and how it must be told to say written forms
   * (`lib/voice/read-aloud.ts`). A closed word and patterns, no prose: every
   * control that speaks asks `readAloud` with this, so none decides it alone.
   */
  voice: CourseVoice;
  /**
   * What the speaking evaluation can honestly offer for THIS variety.
   *
   * Ids and verdicts — enum values, not prose, so they project like everything
   * else here. The page holds the labels for each verdict in seven languages
   * and renders whichever one it is handed; nobody writes "we can check your
   * grammar" in any dictionary, because the sentence would then be a claim
   * made by a translator rather than by the engine.
   *
   * The error rates come along so the page can show its working: a verdict
   * without the number behind it is exactly the unfalsifiable marketing §8
   * exists to prevent.
   */
  speech: {
    measures: readonly { id: MeasureId; verdict: Verdict }[];
    wer: { target?: number; bridge?: number };
    /** The rate above which no form is judged — a decision, stated. */
    formMaxWer: number;
    /**
     * Whether the take check names forms of OTHER DIALECTS (`gatesDialects`).
     * The speaking page's "and which words come from another dialect" is
     * true of a course whose gate places forms in dialect areas, and false of
     * a standard language with no such map.
     */
    dialectGate: boolean;
  };
  /**
   * How to count a syllable in this variety, and what it hesitates with.
   *
   * Letters and a boolean — no prose, so they project. They are here because
   * `speech/spoken.ts` computes a rate in the BROWSER, from the signal this
   * device measured and the words on screen, and it may not be handed a pack
   * to read them from. Parameterised rather than hardcoded for the reason
   * `SpeechProfile` gives: German writes diphthongs as adjacent vowels and
   * Ukrainian does not, and a merged count is wrong by a third in a language
   * nobody here reads.
   */
  speechRule: { vowels: string; adjacentVowelsMerge: boolean };
  /** `äh`, `ähm` — counted, never judged. Words, not prose. */
  fillers: readonly string[];
  /**
   * The varieties a learner may practise SPEAKING in, projected.
   *
   * Ids, names, tags and booleans — no prose, so it crosses into components
   * like everything else here. The practice screen renders one entry or a
   * choice between two entirely from this, which is what lets a pack turn
   * dialect practice-with-words on by editing one `recognition` object.
   */
  practice: readonly {
    id: SpokenVarietyId;
    /** A NAME. Not in any language, so it reads correctly in all seven. */
    name: string;
    tag: string;
    /** May a machine transcript be shown as what the learner said? */
    transcribable: boolean;
    /** Whether a grammar service covers it, WITHOUT naming the vendor code. */
    grammar: boolean;
    /**
     * The language a recogniser is asked for (`de`, `fr`): a tag, not prose.
     * What the situation run's «did a machine understand me?» sends.
     */
    recognitionLang: string;
    /** Whether any recogniser hears it at all, even one that writes another variety (`transcribable` says which). */
    recognised: boolean;
    /** May «Check it» rewrite the words on screen (`mayRewrite`)? Else it asks only whether the meaning got across. */
    rewrites: boolean;
  }[];
  /**
   * One line of the variety itself, for the hero to show and then answer.
   * Only the line — its meaning is language, so it lives in the dictionaries.
   * Nothing here is English prose, which is the whole point of this file.
   */
  showcase?: { line: string };
  /** Words the check caught live, and what the repair makes of each (`VarietyPack.caught`). */
  caught: readonly { from: string; to: string }[];
  /** Messages for finding native readers, shown on the owner page (`VarietyPack.reviewInvitations`). */
  reviewInvitations: readonly { via: string; title: string; text: string }[];
};

/**
 * Everything a page may say about the variety it teaches.
 *
 * What survives the projection is names, places and letters: `Bern`, `nöd`,
 * `k → ch`. Those read correctly in every locale because they are not in any
 * locale — which is exactly why they are the safe half.
 */
export function displayOf(pack: VarietyPack): DisplayVariety {
  return {
    tag: pack.tag,
    dir: writingDirectionOf(pack),
    frontDoor: frontDoor(pack),
    endonym: pack.endonym,
    bridgeTag: bridgeLanguageTag(pack),
    ...(bridgeGrammar(pack) ? { bridgeGrammar: bridgeGrammar(pack) } : {}),
    family: pack.family
      ? {

          endonym: pack.family.endonym,
          planned: pack.family.planned,
          atlas: pack.family.atlas,
        }
      : undefined,
    rules: pack.rules.map((rule) => ({
      label: ruleLabel(rule),
      severity: rule.severity,
      origin: rule.origin,
      suggest: rule.suggest,
    })),
    correspondences: pack.correspondences.map((c) => ({
      bridge: c.bridge,
      target: c.target,
      rule: c.rule,
    })),
    grammar: (pack.grammar ?? []).map((t) => ({
      id: t.id,
      band: t.band,
      examples: t.examples.map((e) => ({ target: e.target, bridge: e.bridge })),
    })),
    vocabulary: (pack.vocabulary ?? []).map((w) => ({
      target: w.target,
      bridge: w.bridge,
      group: w.group,
      ...(w.article ? { article: w.article } : {}),
      ...(w.mistakenFor ? { mistakenFor: w.mistakenFor } : {}),
      ...(w.register ? { register: w.register } : {}),
      ...(wordClassOf(w) ? { wordClass: wordClassOf(w) } : {}),
      ...(w.forms?.length ? { forms: w.forms.map((f) => ({ label: f.label, target: f.target, bridge: f.bridge })) } : {}),
      ...(w.example ? { example: { target: w.example.target, bridge: w.example.bridge } } : {}),
      ...(w.source ? { source: w.source } : {}),
    })),
    vocabularySources: pack.vocabularySources ?? [],
    senses: Object.fromEntries(
      Object.entries(pack.homographOther ?? {}).flatMap(([word, other]) => {
        const cues = pack.homographs?.[word];
        return cues ? [[word, { cues, other: other.means, otherCues: other.cues }]] : [];
      }),
    ),
    kin: Object.fromEntries(
      Object.entries(pack.kin?.words ?? {}).map(([target, by]) => [
        target,
        Object.fromEntries(Object.entries(by).map(([tag, k]) => [tag, { word: k.word, ...(k.misleads ? { misleads: k.misleads } : {}) }])),
      ]),
    ),
    kinLanguages: [...new Set(Object.values(pack.kin?.words ?? {}).flatMap((by) => Object.keys(by)))],
    areas: areasOf(pack).map((area) => ({
      id: area.id,
      endonym: area.endonym,
      cantons: area.cantons,
      ...(area.country ? { country: area.country } : {}),
      town: area.town,
      place: { lon: area.place.lon, lat: area.place.lat },
      marks: marksFor(pack, area),
      sources: sourcesFor(pack, area),
      taught: isTaught(pack, area),
      ...(area.group ? { group: area.group } : {}),
    })),
    dialectGroups: (pack.family?.dialectGroups ?? []).map((g) => ({
      id: g.id,
      sources: g.sources,
      ...(g.diagnostic
        ? {
            diagnostic: {
              inside: g.diagnostic.inside,
              outside: g.diagnostic.outside,
              standard: g.diagnostic.standard,
            },
          }
        : {}),
    })),
    orthography: { convention: pack.orthography.convention },
    ...(pack.orthography.address ? { address: { polite: pack.orthography.address.polite, familiar: pack.orthography.address.familiar } } : {}),
    spelling: spellingOf(pack),
    yardstick: yardstickOf(pack),
    vocabularyGroups: pack.vocabularyGroups ?? [],
    capabilities: {
      asr: pack.capabilities.recognition.available,
      tts: pack.capabilities.tts,
      licensedAudio: pack.capabilities.licensedAudio,
    },
    voice: courseVoice(pack),
    speech: {
      measures: verdicts({
        recognition: pack.capabilities.recognition,
        bridgeRecognition: pack.capabilities.bridgeRecognition,
        grammarCode: pack.speech.grammarCode,
        bridgeGrammarCode: pack.speech.bridgeGrammarCode,
      }),
      wer: {
        target: pack.capabilities.recognition.wer,
        bridge: pack.capabilities.bridgeRecognition?.wer,
      },
      formMaxWer: FORM_JUDGEMENT_MAX_WER,
      dialectGate: gatesDialects(pack),
    },
    speechRule: {
      vowels: pack.speech.vowels,
      adjacentVowelsMerge: pack.speech.adjacentVowelsMerge,
    },
    fillers: pack.speech.fillers,
    practice: spokenVarieties(pack).map((v) => ({
      id: v.id,
      name: v.name,
      tag: v.tag,
      transcribable: v.transcribable,
      // The CODE is a vendor string and belongs in the route; a page only ever
      // needs to know whether the row exists.
      grammar: v.grammarCode !== null,
      recognitionLang: v.recognitionLang,
      recognised: Boolean(v.recognition?.available),
      rewrites: mayRewrite(v),
    })),
    showcase: pack.showcase ? { line: pack.showcase.line } : undefined,
    caught: (pack.caught ?? []).map((from) => ({ from, to: repairLine(from, pack).line })).filter((pair) => pair.to !== pair.from),
    reviewInvitations: pack.reviewInvitations ?? [],
  };
}

/**
 * The default course, projected (`displayOf`): in the browser, the course the
 * page was rendered in. A page or a component never reads it directly
 * (`course/default-constants.test.ts`): a server page reads its request's
 * (`pageCourseData().display`), a client component `useDisplay()`, so the
 * server renders the course the browser will show.
 */
export const DISPLAY: DisplayVariety = displayOf(VARIETY);

/**
 * Each course's projection, built the first time a page in that course asks
 * for it and kept: one per course for the life of the process, never one per
 * request. The default course's IS `DISPLAY`, the same object.
 *
 * Client-safe, unlike `course/data.ts` (which builds practice banks): the
 * packs are already in the browser bundle, behind `active.ts`.
 */
const DISPLAYS = new Map<string, DisplayVariety>([[VARIETY.tag, DISPLAY]]);

export function displayFor(course: Course): DisplayVariety {
  let display = DISPLAYS.get(course.pack);
  if (!display) {
    display = displayOf(packOf(course));
    DISPLAYS.set(course.pack, display);
  }
  return display;
}

/**
 * A word of the course with its article, the way a German dictionary prints
 * `der` beside a noun: «s Velo», «de Strähl». Only the pack's own articles
 * (`vocabulary[].article`, each with its source); anything else — a verb, a
 * phrase, a noun with no checked article, a word saved from a chat — comes
 * back as it was. QA on 9f8de40: the word list, the saved words and the
 * review cards printed the bare noun where the pack had its article.
 */
const ARTICLES = new WeakMap<DisplayVariety, ReadonlyMap<string, string>>();

export function withArticle(target: string, display: DisplayVariety): string {
  let articles = ARTICLES.get(display);
  if (!articles) {
    articles = new Map(display.vocabulary.flatMap((w) => (w.article ? [[w.target, w.article] as const] : [])));
    ARTICLES.set(display, articles);
  }
  const article = articles.get(target.trim());
  return article ? withItsArticle(article, target.trim()) : target;
}

/**
 * The words of a learner's sentence the course would say differently here —
 * «nid» where the house form is «nöd» — each with the form it uses. Form and
 * suggestion only: the pack's reason is English prose and never reaches a
 * reader; the reader's own dictionary words the sentence around them.
 */
export function preferredForms(text: string, course: Course): { form: string; suggest: string; index: number }[] {
  if (!text.trim()) return [];
  const pack = packOf(course);
  const locale = pack.orthography.locale;
  return check(text, pack, "dispreferred")
    .findings.filter((f) => f.suggest && f.suggest.toLocaleLowerCase(locale) !== f.form.toLocaleLowerCase(locale))
    .map((f) => ({ form: f.form, suggest: f.suggest ?? "", index: f.index }));
}

/**
 * The heading over a line's meaning names the language the meaning is in:
 * the course's bridge (`DisplayVariety.bridgeTag`), not always German. A
 * course learnt from zero with an English bridge showed «По-немецки» over
 * «Hi, you must be Ana!». A bridge the dictionaries have no heading for gets
 * German's, the bridge every course had before.
 */
export function bridgeHeading(bridgeTag: string, t: { german: string; english: string }): string {
  return bridgeTag.split("-")[0] === "en" ? t.english : t.german;
}
