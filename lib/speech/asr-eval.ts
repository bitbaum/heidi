import { markerVerdict, FORM_JUDGEMENT_MAX_WER, type VarietyMarkers } from "@bitbaum/speechkit";
import { corpusWer, rateOf, werCount, type WerCount } from "./wer.ts";
import { EVAL_VARIETIES } from "../config/speech-eval.ts";

export { EVAL_VARIETIES };

/**
 * The owner's speech-recognition evaluation (S01/S02), the pure half.
 * `scripts/speech-eval.ts` reads the audio and calls the recognisers; this
 * decides what each answer was and what the set adds up to, and is what the
 * scorecard's S02-asr gate reads (`asrGate`). Never run on a timer: every run
 * is a person's decision to spend recognition on a folder of reviewed clips.
 *
 * A REFERENCE IS A PERSON'S TRANSCRIPT THAT SOMEBODY REVIEWED. An entry of the
 * manifest without `reviewed` is read but not scored: a rate measured against
 * a guess is a number with nothing underneath it (`dialect-marker` in
 * speechkit says the same). The clips and their reviews are the owner's to
 * gather; nothing here invents one.
 *
 * EACH CLIP SAYS WHAT HAPPENED (S01), in one of four words:
 *
 *   not-captured  no speech came back (empty, or a silence artefact)
 *   rendered      it came back in the OTHER variety: the taught variety's
 *                 speech written as its bridge, or the reverse (`markerVerdict`)
 *   faithful      not rendered, and within FORM_JUDGEMENT_MAX_WER of the
 *                 reviewed text: the bar speechkit sets for judging forms
 *   uncertain     everything else: too far from the reference to say
 */

export type EvalVariety = (typeof EVAL_VARIETIES)[number]["id"];
/** Which side of the pack's markers a transcript is on: the taught variety, its bridge, or unclear (`markerVerdict`). */
export type CameBack = "target" | "bridge" | "unclear";
export type Outcome = "not-captured" | "rendered" | "faithful" | "uncertain";
export const OUTCOMES: readonly Outcome[] = ["not-captured", "rendered", "faithful", "uncertain"];

/**
 * Fewest reviewed clips a run needs before its rate may stand for a variety.
 * A judgement, stated here once: twenty short sentences are about a minute of
 * speech, the least a rate is worth printing for; fewer passes no gate.
 */
export const MIN_REVIEWED_CLIPS = 20;

/** One line of `<dir>/<variety>/manifest.json`. */
export type ManifestClip = {
  /** The audio file, relative to the variety's folder. */
  audio: string;
  /** What was said, written by a person, in the variety that was spoken. */
  text: string;
  /**
   * How many utterances the file joins, one after another (default 1). A
   * public test set measured under a vendor's daily request limit is sent
   * several utterances to a request; its `text` is their references in the
   * same order, and the run counts every one of them.
   */
  utterances?: number;
  /** Who reviewed the text and when; absent: read, not scored. */
  reviewed?: { by: string; at: string };
  /** A native speaker, or a learner (S01 asks for learner speech too). */
  speaker: "native" | "learner";
  /** Free tags for what the clip tests: "short", "pauses", … */
  tags?: string[];
};

/**
 * Where a set's audio comes from, when it is a published test set rather
 * than the owner's own recordings: which set, under which licence, where to
 * get it, and how the clips were picked. Copied into every run measured on
 * it, so a figure in `measured.json` carries its method with it.
 */
export type EvalSource = { set: string; licence: string; url: string; sample: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** A source with every field written, or undefined. */
function readSource(raw: unknown): EvalSource | undefined {
  const s = (raw ?? {}) as Record<string, unknown>;
  return str(s.set) && str(s.licence) && str(s.url) && str(s.sample) ? { set: s.set, licence: s.licence, url: s.url, sample: s.sample } : undefined;
}

/** The manifest as clips, its source if it names one, and a line for every entry refused (never silently dropped). */
export function readManifest(raw: unknown): { clips: ManifestClip[]; problems: string[]; source?: EvalSource } {
  const clips: ManifestClip[] = [];
  const problems: string[] = [];
  const list = Array.isArray(raw) ? raw : raw && typeof raw === "object" && Array.isArray((raw as { clips?: unknown }).clips) ? (raw as { clips: unknown[] }).clips : null;
  if (!list) return { clips, problems: ["the manifest is not a list of clips"] };
  const source = Array.isArray(raw) ? undefined : readSource((raw as { source?: unknown }).source);
  list.forEach((entry, n) => {
    const e = (entry ?? {}) as Record<string, unknown>;
    if (!str(e.audio) || e.audio.includes("..") || e.audio.startsWith("/")) return void problems.push(`#${n}: audio must be a file in the variety's folder`);
    if (!str(e.text)) return void problems.push(`#${n} ${e.audio}: no reference text`);
    if (e.speaker !== "native" && e.speaker !== "learner") return void problems.push(`#${n} ${e.audio}: speaker is "native" or "learner"`);
    const r = e.reviewed as Record<string, unknown> | undefined;
    const reviewed = r && str(r.by) && str(r.at) && DATE.test(r.at) ? { by: r.by.trim(), at: r.at } : undefined;
    if (r !== undefined && !reviewed) problems.push(`#${n} ${e.audio}: reviewed needs { by, at: YYYY-MM-DD }; read as not reviewed`);
    const tags = Array.isArray(e.tags) ? e.tags.filter(str) : [];
    const joined = Number.isInteger(e.utterances) && (e.utterances as number) > 1 ? (e.utterances as number) : undefined;
    if (e.utterances !== undefined && !joined && e.utterances !== 1) problems.push(`#${n} ${e.audio}: utterances is a whole number of at least 1; read as 1`);
    clips.push({ audio: e.audio, text: e.text.trim(), speaker: e.speaker, ...(joined ? { utterances: joined } : {}), ...(reviewed ? { reviewed } : {}), ...(tags.length ? { tags } : {}) });
  });
  return { clips, problems, ...(source ? { source } : {}) };
}

/**
 * Which variety a transcript is in, by the pack's marker words: the taught
 * variety, the bridge, or unclear. A pack with no markers (a course with one
 * written variety, French or Italian) cannot tell, and says unclear.
 */
export function cameBack(transcript: string, markers: VarietyMarkers | undefined): CameBack {
  if (!markers) return "unclear";
  const v = markerVerdict(transcript, markers).variety;
  return v === "target" || v === "bridge" ? v : "unclear";
}

export type ClipResult = {
  audio: string;
  /** Utterances in the file (`ManifestClip.utterances`). */
  utterances: number;
  speaker: ManifestClip["speaker"];
  tags?: string[];
  transcript: string;
  count: WerCount;
  wer: number | null;
  cameBack: CameBack;
  outcome: Outcome;
};

/** What one answer to one reviewed clip was (S01). `silent`: the app's own silence test. */
export function judgeClip(clip: ManifestClip, transcript: string, spoken: CameBack, markers: VarietyMarkers | undefined, silent: (text: string) => boolean): ClipResult {
  const said = transcript.trim();
  const count = werCount(clip.text, said);
  const rate = rateOf(count);
  const back = said ? cameBack(said, markers) : "unclear";
  const other: CameBack = spoken === "target" ? "bridge" : "target";
  const outcome: Outcome = !said || silent(said) ? "not-captured" : back === other ? "rendered" : rate !== null && rate <= FORM_JUDGEMENT_MAX_WER ? "faithful" : "uncertain";
  return { audio: clip.audio, utterances: clip.utterances ?? 1, speaker: clip.speaker, ...(clip.tags ? { tags: clip.tags } : {}), transcript: said, count, wer: rate, cameBack: back, outcome };
}

/**
 * One recogniser on one variety's reviewed clips, as committed to
 * `lib/speech/measured.json`. `recogniser` is the link's place in the speech
 * chain (`<provider>#<n>`, `lib/domain/model/speech.ts`), never a model name.
 */
export type AsrRun = {
  variety: EvalVariety;
  recogniser: string;
  /** The day it was measured (YYYY-MM-DD). */
  measuredAt: string;
  /** The language hint sent, as the speaking route sends it. */
  hint?: string;
  /** Reviewed utterances scored (a joined file counts each of its utterances), and clips read but not reviewed (not scored). */
  clips: number;
  unreviewed: number;
  /** Requests sent, when it differs from `clips` (utterances joined into files). */
  requests?: number;
  /** The published test set it was measured on (`EvalSource`), absent for the owner's own recordings. */
  source?: EvalSource;
  /** Corpus WER in percent over the scored clips; null when nothing was scored. */
  wer: number | null;
  /** The same, native speakers and learners apart (S01 asks for learner speech). */
  werBySpeaker: { native: number | null; learner: number | null };
  outcomes: Record<Outcome, number>;
  cameBack: Record<CameBack, number>;
};

export type Measured = { runs: AsrRun[] };

/**
 * The results of one recogniser on one variety, summed. Outcomes and markers
 * count files (what each answer was); `clips` counts utterances.
 */
export function summarise(input: { variety: EvalVariety; recogniser: string; measuredAt: string; hint?: string; unreviewed: number; source?: EvalSource }, results: readonly ClipResult[]): AsrRun {
  const outcomes = Object.fromEntries(OUTCOMES.map((o) => [o, results.filter((r) => r.outcome === o).length])) as Record<Outcome, number>;
  const back: Record<CameBack, number> = { target: 0, bridge: 0, unclear: 0 };
  for (const r of results) back[r.cameBack] += 1;
  const utterances = results.reduce((sum, r) => sum + r.utterances, 0);
  const of = (speaker: ManifestClip["speaker"]) => corpusWer(results.filter((r) => r.speaker === speaker).map((r) => r.count));
  return {
    variety: input.variety,
    recogniser: input.recogniser,
    measuredAt: input.measuredAt,
    ...(input.hint ? { hint: input.hint } : {}),
    clips: utterances,
    unreviewed: input.unreviewed,
    ...(utterances !== results.length ? { requests: results.length } : {}),
    ...(input.source ? { source: input.source } : {}),
    wer: corpusWer(results.map((r) => r.count)),
    werBySpeaker: { native: of("native"), learner: of("learner") },
    outcomes,
    cameBack: back,
  };
}

/** A new run replaces the earlier run of the same recogniser on the same variety; the rest are kept. */
export function mergeRuns(before: Measured, runs: readonly AsrRun[]): Measured {
  const key = (r: AsrRun) => `${r.variety}\n${r.recogniser}`;
  const fresh = new Set(runs.map(key));
  return { runs: [...before.runs.filter((r) => !fresh.has(key(r))), ...runs].sort((a, b) => key(a).localeCompare(key(b))) };
}

/** Only well-formed runs: a hand-edited file cannot pass a gate with a half-written row. */
export function readMeasured(raw: unknown): Measured {
  const runs = raw && typeof raw === "object" && Array.isArray((raw as Measured).runs) ? (raw as Measured).runs : [];
  return {
    runs: runs.filter(
      (r): r is AsrRun =>
        Boolean(r) &&
        EVAL_VARIETIES.some((v) => v.id === r.variety) &&
        str(r.recogniser) &&
        typeof r.measuredAt === "string" &&
        DATE.test(r.measuredAt) &&
        Number.isInteger(r.clips) &&
        r.clips >= 0 &&
        (r.wer === null || typeof r.wer === "number"),
    ),
  };
}

export type AsrGate = { passed: boolean; note?: string };

/**
 * The scorecard's S02-asr gate for one subject: passed only by a MEASURED run
 * on at least MIN_REVIEWED_CLIPS reviewed clips of that variety. A published
 * figure, a pack's `wer`, or a run on too few clips passes nothing.
 */
export function asrGate(measured: Measured, subject: string): AsrGate {
  const variety = EVAL_VARIETIES.find((v) => v.subject === subject);
  if (!variety) return { passed: false };
  const runs = measured.runs.filter((r) => r.variety === variety.id && r.wer !== null);
  const enough = runs.filter((r) => r.clips >= MIN_REVIEWED_CLIPS);
  if (enough.length > 0) {
    const best = enough.reduce((a, b) => (b.wer! < a.wer! ? b : a));
    const rendered = Math.round((best.outcomes.rendered / Math.max(1, best.requests ?? best.clips)) * 100);
    return { passed: true, note: `measured ${best.measuredAt}: ${best.wer} % WER on ${best.clips} reviewed clips, ${rendered} % rendered into the other variety` };
  }
  if (runs.length > 0) return { passed: false, note: `measured on ${Math.max(...runs.map((r) => r.clips))} reviewed clips; ${MIN_REVIEWED_CLIPS} needed` };
  return { passed: false };
}
