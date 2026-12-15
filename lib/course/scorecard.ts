import { ALL_SITUATION_PACKS } from "../situations/active.ts";
import { LADDER_PACKS } from "../lexicon/active.ts";
import { SHIPPED_PACKS, VARIETY } from "../variety/active.ts";
import { authoredFor } from "../variety/authored.ts";
import { readingFor } from "../variety/reading.ts";
import { fieldsFor } from "../variety/fields.ts";
import { guidedFor } from "../variety/guided.ts";
import type { VarietyPack } from "../variety/pack.ts";
import { COURSES, offered } from "./registry.ts";
import { CATALOGUE } from "./catalogue.ts";
import { LOCALES } from "../i18n/locales.ts";
import { existsSync, readdirSync } from "node:fs";
import { asrGate, type Measured } from "../speech/asr-eval.ts";
import { MEASURED } from "../speech/measured.ts";
import { reviewedSyntheticFor } from "../speech/synthetic-voices.ts";
import { contentFor } from "../variety/content.ts";
import { bandComplete, bandForms } from "./bands.ts";
import { CHECKS, PACK_ITEMS, ASKED_ITEMS } from "../domain/practice/published.ts";
import { askedAlone, meetsAlone } from "../domain/questions/bank.ts";

/**
 * HOW FAR IS EACH COURSE, counted from the repository, never estimated.
 *
 * Asked by the owner on 2026-12-14: "how do you measure good … how full it is
 * for different dialects, for different languages … objective measures so I
 * know how far ahead we are". Two numbers per subject, because "complete" has
 * two meanings and mixing them hides the answer:
 *
 *   PARITY — how much of what the Zurich course ships this subject has, part
 *   by part (situation lines, words, grammar, checks, lessons, reading, …),
 *   each part capped at Zurich's count, averaged with equal weight over the
 *   parts that apply. Zurich is 100 % by definition: parity says how far a
 *   course is from what we ALREADY built once, not from what we want.
 *
 *   GATES — the evidence the product requirements ask before a course is what
 *   we want (`docs/product/heidi-product-requirements.md` §6, A07–A12, and
 *   S01/S02, L10). Yes or no, from the repository; Zurich passes only some of
 *   them, which is the honest distance to the goal even for the best course.
 *
 * EQUAL WEIGHTS ON PURPOSE. Any other weighting is a judgement this file would
 * be inventing; equal weights are the one choice a reader can check by hand.
 * A part that cannot apply (a dialect atlas for French) is left out of that
 * subject's average rather than counted as zero.
 *
 * WHAT IT CANNOT SEE: anything only the database knows (native reviews of
 * lines, approved recordings, learner results). Those gates say "not in the
 * repository" instead of guessing.
 *
 * Run: `pnpm run course:scorecard`. Server only: it imports every pack.
 */

export type SubjectKind = "dialect" | "language";

export type Subject = {
  id: string;
  /** In English, for the owner and the docs. */
  name: string;
  kind: SubjectKind;
  /** BCP 47 tag of the variety pack that would teach it. */
  pack: string;
  /** Its area in the Swiss German atlas grid, for a Swiss German dialect. */
  area?: string;
  /** Interface locale whose dictionary is in its language, if any. */
  locale?: string;
};

/**
 * Every subject the owner asked about, in the order of the question: the
 * eleven Swiss German areas of the atlas grid, Liechtenstein, then the
 * languages. Tags for courses not in the catalogue follow its pattern.
 */
export const SUBJECTS: readonly Subject[] = [
  { id: "gsw-zh", name: "Zurich German", kind: "dialect", pack: "gsw-u-sd-chzh", area: "zueriduetsch", locale: "gsw" },
  { id: "gsw-be", name: "Bernese German", kind: "dialect", pack: "gsw-u-sd-chbe", area: "baerndueuetsch" },
  { id: "gsw-vs", name: "Valais German", kind: "dialect", pack: "gsw-u-sd-chvs", area: "wallisertitsch" },
  { id: "gsw-bs", name: "Basel German", kind: "dialect", pack: "gsw-u-sd-chbs", area: "baseldytsch" },
  { id: "gsw-in", name: "Central Swiss German", kind: "dialect", pack: "gsw-u-sd-chsz", area: "innerschwyzertuetsch" },
  { id: "gsw-os", name: "Eastern Swiss German", kind: "dialect", pack: "gsw-u-sd-chsg", area: "ostschwiizertuetsch" },
  { id: "gsw-ag", name: "Aargau German", kind: "dialect", pack: "gsw-u-sd-chag", area: "aargauerdueuetsch" },
  { id: "gsw-gl", name: "Glarus German", kind: "dialect", pack: "gsw-u-sd-chgl", area: "glarnertueuetsch" },
  { id: "gsw-so", name: "Solothurn German", kind: "dialect", pack: "gsw-u-sd-chso", area: "solothurnerdueuetsch" },
  { id: "gsw-fr", name: "Sense German", kind: "dialect", pack: "gsw-u-sd-chfr", area: "seyslerdueuetsch" },
  { id: "gsw-gr", name: "Graubünden German", kind: "dialect", pack: "gsw-u-sd-chgr", area: "buendnerdueuetsch" },
  { id: "gsw-li", name: "Liechtenstein German", kind: "dialect", pack: "gsw-LI", area: "liechtensteinerisch" },
  { id: "de-ch", name: "Swiss Standard German", kind: "language", pack: "de-CH", locale: "de" },
  { id: "fr-ch", name: "Swiss French", kind: "language", pack: "fr-CH", locale: "fr" },
  { id: "it-ch", name: "Swiss Italian", kind: "language", pack: "it-CH", locale: "it" },
  { id: "rm", name: "Romansh", kind: "language", pack: "rm", locale: "rm" },
  { id: "en", name: "English", kind: "language", pack: "en", locale: "en" },
  { id: "ru", name: "Russian", kind: "language", pack: "ru", locale: "ru" },
];

export type Part = {
  id: string;
  /** What a learner gets from it, in plain words. */
  label: string;
  have: number;
  /** Zurich's count: the reference. */
  of: number;
};

export type Gate = { id: string; label: string; passed: boolean | null; note?: string };

export type Score = {
  subject: Subject;
  parts: Part[];
  /** 0–100, equal-weight mean of min(have/of, 1) over the parts. */
  parity: number;
  gates: Gate[];
  /** Gates passed, of those the repository can decide. */
  gatesPassed: number;
  gatesKnown: number;
  /**
   * What exists for it that is not yet course content: research, atlas data,
   * an interface in its language, bridge material. Listed, not scored: it is
   * the head start a course would begin from, not a part of one.
   */
  groundwork: string[];
};

const language = (tag: string) => tag.split("-")[0]!.toLowerCase();
const packFor = (tag: string): VarietyPack | undefined => SHIPPED_PACKS.find((p) => p.tag === tag);

/** What one pack tag has, counted. Zero where nothing is written for it. */
function counts(subject: Subject) {
  const pack = packFor(subject.pack);
  // Lines written for this course; another course's lines reorganised for it are groundwork (`derivedFrom`).
  const situations = ALL_SITUATION_PACKS.filter((p) => p.variety === subject.pack && !p.derivedFrom);
  const authored = pack ? authoredFor(pack) : null;
  const guided = guidedFor({ tag: subject.pack });
  // The Swiss German atlas grid rides on whichever shipped pack carries it.
  const family = SHIPPED_PACKS.find((p) => p.family?.wordAtlas)?.family;
  const atlasData = family?.wordAtlas?.data;
  const facts = (family?.facts as Record<string, readonly unknown[]> | undefined) ?? {};
  return {
    served: COURSES.some((c) => c.pack === subject.pack && offered(c)) ? 1 : 0,
    building: COURSES.some((c) => c.pack === subject.pack && !offered(c)) ? 1 : 0,
    derived: ALL_SITUATION_PACKS.filter((p) => p.variety === subject.pack && p.derivedFrom).reduce((n, p) => n + p.situations.reduce((m, s) => m + s.phrases.length, 0), 0),
    scenes: situations.reduce((n, p) => n + p.situations.length, 0),
    lines: situations.reduce((n, p) => n + p.situations.reduce((m, s) => m + (s.phrases?.length ?? 0), 0), 0),
    words: pack?.vocabulary?.length ?? 0,
    grammar: (pack?.grammar?.length ?? 0) + (pack?.paradigms?.length ?? 0),
    checks: (pack?.rules?.length ?? 0) + (pack?.leaks?.length ?? 0),
    exercises: authored ? authored.reply.length + authored.gist.length + authored.transform.length + authored.clock.length : 0,
    lessons: guided.paths.length + Object.keys(guided.lessons).length + Object.keys(guided.checkpoints).length,
    checkpoints: Object.keys(guided.checkpoints).length,
    bands: completeBands(subject.pack),
    reading: pack ? readingFor(pack).sourced.length : 0,
    fields: pack ? Object.keys(fieldsFor(pack)).length + Object.keys(pack.semanticFields ?? {}).length : 0,
    ladders: LADDER_PACKS.filter((p) => p.variety === subject.pack || p.variety === language(subject.pack)).reduce((n, p) => n + p.ladders.length, 0),
    atlas: subject.area && atlasData ? atlasData.words.filter((w) => (w.areas as Record<string, unknown>)[subject.area!]).length : 0,
    facts: subject.area ? (facts[subject.area]?.length ?? 0) : 0,
    measured: pack?.measuredModels && Object.keys(pack.measuredModels).length > 0 ? 1 : 0,
    recognition: typeof pack?.capabilities?.recognition?.wer === "number" ? 1 : 0,
    voice: pack?.capabilities?.tts || pack?.capabilities?.licensedAudio ? 1 : 0,
  };
}

type Counts = ReturnType<typeof counts>;

const PARTS: readonly { id: keyof Counts; label: string }[] = [
  { id: "served", label: "a learner can enrol" },
  { id: "scenes", label: "real-life scenes (care, work, everyday …)" },
  { id: "lines", label: "lines written in the taught language" },
  { id: "words", label: "vocabulary entries" },
  { id: "grammar", label: "grammar notes and verb tables" },
  { id: "checks", label: "rules that check and correct answers" },
  { id: "exercises", label: "authored exercise templates" },
  { id: "lessons", label: "guided paths, lessons and checkpoints" },
  { id: "reading", label: "sourced reading texts" },
  { id: "fields", label: "word fields for practice" },
  { id: "measured", label: "AI models measured on this language" },
  { id: "recognition", label: "speech recognition measured" },
];

/** `measured`: the speech evaluation's committed results (`lib/speech/measured.json`); a test hands in its own. */
export function scorecard(measured: Measured = MEASURED): Score[] {
  const reference = counts(SUBJECTS[0]!);
  return SUBJECTS.map((subject) => {
    const c = counts(subject);
    const parts: Part[] = PARTS.map((p) => ({ id: p.id, label: p.label, have: c[p.id], of: reference[p.id] }))
      .filter((p) => p.of > 0);
    const parity = Math.round((parts.reduce((n, p) => n + Math.min(p.have / p.of, 1), 0) / parts.length) * 1000) / 10;
    const gates: Gate[] = [
      { id: "A-served", label: "Course can be served to learners", passed: c.served === 1 },
      {
        id: "L10-path",
        label: "Guided path with checkpoints a beginner can follow, in level bands with placement and exit forms",
        passed: c.lessons > 0 && c.checkpoints > 0 && c.bands > 0,
        note: c.lessons > 0 && c.bands === 0 ? "guided lessons, but no band with exit forms" : undefined,
      },
      // Passed only by a run of `pnpm run speech:eval` on enough reviewed clips (`asrGate`), never by a published figure.
      asr(subject, c.recognition, measured),
      { id: "S02-voice", label: "A reviewed voice (recorded or labelled synthetic) for teaching examples", passed: c.voice === 1 || reviewedSyntheticFor(subject.pack) },
      { id: "models", label: "Text models measured on this language", passed: c.measured === 1 },
      { id: "A07-review", label: "Lines reviewed by a native speaker", passed: null, note: "lives in the database, not the repository" },
      { id: "pilot", label: "Learner pilot: independent use observed (PRD first milestone)", passed: null, note: "an observation, not in the repository" },
    ];
    const groundwork: string[] = [];
    const listed = CATALOGUE.find((x) => x.pack === subject.pack);
    if (listed && !c.served) groundwork.push(`in the course catalogue (${listed.status})`);
    if (subject.locale && (LOCALES as readonly string[]).includes(subject.locale)) groundwork.push("the interface is translated into it");
    if (c.atlas) groundwork.push(`${c.atlas} dialect atlas maps for its area`);
    if (c.facts) groundwork.push(`${c.facts} sourced fact${c.facts === 1 ? "" : "s"} on its dialect page`);
    if (c.ladders) groundwork.push(`${c.ladders} register ladders`);
    if (c.building) groundwork.push("a deployment can be built for it (NEXT_PUBLIC_HEIDI_COURSE), not offered to learners");
    if (c.derived) groundwork.push(`${c.derived} lines reorganised from another course's material, unreviewed as lines to learn`);
    else if (subject.pack === "de-CH") groundwork.push(`${bridgeLines()} Standard German lines, written as the bridge of the Zurich course`);
    const research = researchFor(subject);
    if (research.length) groundwork.push(`sourced research: ${research.join(", ")}`);
    const known = gates.filter((g) => g.passed !== null);
    return { subject, parts, parity, gates, groundwork, gatesPassed: known.filter((g) => g.passed).length, gatesKnown: known.length };
  });
}

function asr(subject: Subject, published: number, measured: Measured): Gate {
  const gate = asrGate(measured, subject.id);
  const note = gate.note ?? (published ? "only published figures (STT4SG-350), no audio of our own" : undefined);
  return { id: "S02-asr", label: "Speech recognition measured against reviewed audio of this variety", passed: gate.passed, ...(note ? { note } : {}) };
}

/**
 * How many of a course's level bands are complete (`bandComplete`): capability
 * statements and an exit form in listening and reading. Zero unless every
 * band is: one band without its forms is a course a learner cannot finish.
 *
 * The forms are drawn from the practice bank, which exists for the course
 * this build teaches; another course's bands cannot be checked here, and
 * count as none rather than as passed.
 */
function completeBands(pack: string): number {
  const bands = contentFor({ tag: pack }).bands ?? [];
  if (bands.length === 0 || pack !== VARIETY.tag) return 0;
  const held = new Set([...CHECKS.values()].flatMap((f) => [...f.before, ...f.after]).map((i) => i.id));
  const pool = PACK_ITEMS.filter((item) => meetsAlone(item) && askedAlone(item));
  const forms = bandForms(bands, pool, { practised: new Set(ASKED_ITEMS.map((i) => i.id)), held });
  return forms.every(bandComplete) ? forms.length : 0;
}

/** Situation lines with a Standard German bridge: material a Swiss Standard German course could start from. */
function bridgeLines(): number {
  return ALL_SITUATION_PACKS.filter((p) => !p.derivedFrom && p.variety !== "de-CH").reduce((n, p) => n + p.situations.reduce((m, s) => m + (s.phrases ?? []).filter((x) => x.bridge?.trim()).length, 0), 0);
}

/** `docs/research/<name>-…md` files whose name starts with the subject's English name. */
function researchFor(subject: Subject): string[] {
  const dir = new URL("../../docs/research/", import.meta.url);
  if (!existsSync(dir)) return [];
  const stem = subject.name.toLowerCase().replace(/\s+/g, "-");
  return readdirSync(dir).filter((f) => f.startsWith(stem)).map((f) => `docs/research/${f}`);
}
