import { extractJson } from "../domain/chat/parse.ts";
import { excerpt, type TranscriptLine } from "./transcript.ts";
import { decodeClip, inClip, type Clip } from "./clip.ts";
import type { QuestionScope } from "./policy.ts";
import { courseOfStored } from "../course/registry.ts";

/**
 * Questions about a video, written by the model from its transcript and
 * checked here before anybody sees them.
 *
 * THE SHAPE IS HEIDI.md's LISTENING LAB, unchanged: one gist question shown
 * BEFORE the first listen so the learner listens for something (Field 2008),
 * then three to five detail questions, multiple choice, in the bridge — the
 * variety every practice question is asked in — testing meaning and never
 * spelling. Every question names the lines that answer it, so a wrong answer
 * can replay the moment rather than say "no".
 *
 * WHAT THE MODEL IS NOT TRUSTED WITH. It writes the words; this file decides
 * whether they are a question set at all. An option index out of range, a
 * line number the transcript does not have, two identical options, a set with
 * two detail questions — each is refused, and the route tries once more
 * before telling the learner the questions could not be written. A learner
 * being told "wrong" by a question whose answer is not in the video is the
 * failure §8 exists to prevent, one level down.
 *
 * HOW MUCH IS ASKED is `policy.ts`'s decision, not the model's: under the
 * "gist" scope the text is a machine's account of speech it does not return
 * faithfully, so the set is the one question about the whole and nothing
 * keyed to a single line. Detail questions the model sends anyway are
 * discarded here.
 */

/** Bumped when the stored shape changes; an older stored set is written again on the next open. */
export const QUESTION_SET_VERSION = 2;

/** The scopes a set can be written under — "none" never produces one. */
export type SetScope = Exclude<QuestionScope, "none">;
export type Question = {
  prompt: string;
  /** Three or four, distinct. */
  options: string[];
  /** Index into `options`. */
  answer: number;
  /** Line indices into the transcript the question was written from. */
  evidence: number[];
};

export type QuestionSet = {
  version: typeof QUESTION_SET_VERSION;
  /** What `policy.ts` allowed when the set was written. */
  scope: SetScope;
  /** The course's id (`lib/course/registry.ts`): a set written for one course is not another's. */
  variety: string;
  gist: Question;
  /** Empty under the "gist" scope. */
  detail: Question[];
  /** The stretch the set is about (`clip.ts`); null when it is about the whole piece. */
  clip: Clip | null;
  /** How many of the transcript's lines the set was written from. */
  linesUsed: number;
  /** True when the transcript was longer than the excerpt the set covers. */
  truncated: boolean;
  /** Which model wrote it, for the footer and for a later re-generation. */
  model: string;
};

export const MIN_DETAIL = 3;
export const MAX_DETAIL = 5;
const MIN_OPTIONS = 3;
const MAX_OPTIONS = 4;
const MAX_PROMPT = 240;
const MAX_OPTION = 160;

/**
 * The request. `askIn` is the bridge's name from the pack — no language is
 * named here. The lines are numbered so the model can cite them.
 */
export function questionsPrompt(args: { title: string; lines: readonly TranscriptLine[]; askIn: string; rendering?: boolean; scope?: SetScope; clip?: Clip | null }): {
  system: string;
  user: string;
  linesUsed: number;
  truncated: boolean;
} {
  // With a clip the model reads the clip and nothing else, and the numbers it
  // cites are still the transcript's own, so a replay finds the line.
  const clip = args.clip ?? null;
  const cut = clip ? { lines: args.lines.slice(clip.from, clip.to), truncated: clip.to - clip.from < args.lines.length } : excerpt(args.lines);
  const offset = clip?.from ?? 0;
  const numbered = cut.lines.map((l, i) => `${offset + i}: ${l.text}`).join("\n");
  const gistOnly = args.scope === "gist";
  const system = [
    "You write listening-comprehension questions for an adult language learner from a video transcript.",
    `Write every prompt and every option in ${args.askIn}. Plain, neutral wording; no slang, no emoji.`,
    "Questions test what was SAID — facts, reasons, who did what, what happens next. Never spelling, never grammar, never the learner's opinion.",
    ...(args.rendering
      ? [`The text is a RENDERING into ${args.askIn} of speech in a dialect, made by a recogniser: ask about content only, never about wording, and skip anything the rendering leaves unclear.`]
      : []),
    "Each question is answerable from the transcript alone, and exactly one option is right. Wrong options must be plausible and must NOT be stated anywhere in the transcript.",
    "The gist question asks about the piece as a whole and can be answered after one listen.",
    ...(gistOnly
      ? [
          "Write ONLY that one question. The text is machine-made and single lines of it may be wrong, so nothing may depend on one line: no detail questions.",
          "Answer with ONE JSON object and nothing else:",
          '{"gist":{"prompt":"…","options":["…","…","…"],"answer":0,"evidence":[]}}',
        ]
      : [
          `Then ${MIN_DETAIL} to ${MAX_DETAIL} detail questions, in the order the answers occur, spread across the transcript.`,
          "For every question list the line numbers that contain its answer as `evidence` (one to three numbers).",
          "Answer with ONE JSON object and nothing else:",
          '{"gist":{"prompt":"…","options":["…","…","…"],"answer":0,"evidence":[0]},"detail":[{"prompt":"…","options":["…","…","…"],"answer":0,"evidence":[0]}]}',
        ]),
    "`answer` is the index of the right option. Use three or four options. Do not number the options.",
  ].join("\n");
  const user = `Title: ${args.title}\n\nTranscript (line number: text):\n${numbered}`;
  return { system, user, linesUsed: cut.lines.length, truncated: cut.truncated };
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function toQuestion(value: unknown, lineCount: number, clip: Clip | null = null): Question | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const prompt = str(v.prompt, MAX_PROMPT);
  if (!prompt) return null;
  if (!Array.isArray(v.options)) return null;
  const options = v.options.map((o) => str(o, MAX_OPTION)).filter(Boolean);
  const distinct = new Set(options.map((o) => o.toLowerCase()));
  if (options.length < MIN_OPTIONS || options.length > MAX_OPTIONS || distinct.size !== options.length) return null;
  const answer = typeof v.answer === "number" ? v.answer : typeof v.answer === "string" ? Number.parseInt(v.answer, 10) : NaN;
  if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) return null;
  const evidence = Array.isArray(v.evidence)
    ? [...new Set(v.evidence.map((e) => (typeof e === "number" ? e : Number.parseInt(String(e), 10))).filter((e) => Number.isInteger(e) && e >= 0 && e < lineCount && inClip(clip, e)))]
    : [];
  return { prompt, options, answer, evidence: evidence.slice(0, 3) };
}

/**
 * The model's text as a question set, or null.
 *
 * The gist may cite no line — it is about the whole. A detail question must
 * cite at least one real line, because the replay button is the point.
 */
export function parseQuestions(
  raw: string,
  context: { lineCount: number; linesUsed: number; truncated: boolean; model: string; scope: SetScope; variety: string; clip?: Clip | null },
): QuestionSet | null {
  let json: unknown;
  try {
    json = extractJson(raw);
  } catch {
    return null;
  }
  if (typeof json !== "object" || json === null) return null;
  const v = json as Record<string, unknown>;
  const clip = context.clip ?? null;
  const gist = toQuestion(v.gist, context.lineCount, clip);
  if (!gist) return null;
  const head = { version: QUESTION_SET_VERSION, scope: context.scope, variety: context.variety } as const;
  const tail = { clip, linesUsed: context.linesUsed, truncated: context.truncated, model: context.model };
  // Under "gist" whatever else the model wrote is not asked — and the one
  // question cites no line, because no single line is trusted.
  if (context.scope === "gist") return { ...head, gist: { ...gist, evidence: [] }, detail: [], ...tail };
  const detail = Array.isArray(v.detail)
    ? v.detail.map((d) => toQuestion(d, context.lineCount, clip)).filter((q): q is Question => q !== null && q.evidence.length > 0)
    : [];
  if (detail.length < MIN_DETAIL) return null;
  return { ...head, gist, detail: detail.slice(0, MAX_DETAIL), ...tail };
}

/** Lower case, letters and digits only, one space between words. */
function words(text: string): string[] {
  return text.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ").filter(Boolean);
}

/** How long a run of consecutive words two texts may share before one is a copy of the other. */
export const COPY_RUN = 4;

function sharesRun(a: readonly string[], b: readonly string[], run: number): boolean {
  if (a.length < run || b.length < run) return false;
  const seen = new Set<string>();
  for (let i = 0; i + run <= b.length; i += 1) seen.add(b.slice(i, i + run).join(" "));
  for (let i = 0; i + run <= a.length; i += 1) if (seen.has(a.slice(i, i + run).join(" "))) return true;
  return false;
}

export type CopyFault = "answer-copies-evidence" | "distractor-in-transcript";

/**
 * Does a question give itself away by its wording?
 *
 * Two ways, and both turn listening into matching strings:
 *
 *  - the RIGHT option repeats four or more consecutive words of the line it
 *    was written from — the learner picks the option that sounds like what
 *    they just heard, understood or not;
 *  - a WRONG option stands in the transcript word for word — it was said, so
 *    a learner who heard it and chose it is told "wrong" about something
 *    that is in the piece.
 *
 * Pure: `lines` is the transcript the evidence numbers index.
 */
export function copyFault(q: Question, lines: readonly TranscriptLine[], clip: Clip | null = null): CopyFault | null {
  const right = words(q.options[q.answer] ?? "");
  if (q.evidence.some((i) => sharesRun(right, words(lines[i]?.text ?? ""), COPY_RUN))) return "answer-copies-evidence";
  // What the learner hears: the clip when the set is about one.
  const heard = clip ? lines.slice(clip.from, clip.to) : lines;
  const said = ` ${words(heard.map((l) => l.text).join(" ")).join(" ")} `;
  const copied = q.options.some((option, i) => {
    if (i === q.answer) return false;
    const w = words(option);
    return w.length > 0 && said.includes(` ${w.join(" ")} `);
  });
  return copied ? "distractor-in-transcript" : null;
}

/**
 * A set with the questions that give themselves away removed.
 *
 * `dropped` is how many went; the route asks the model once more while it is
 * above zero and then keeps what is left. A gist question at fault leaves no
 * set at all — it cannot be dropped, it is the lesson — and under the full
 * scope at least one detail question has to survive.
 */
export function withoutCopies(set: QuestionSet, lines: readonly TranscriptLine[]): { set: QuestionSet | null; dropped: number } {
  const detail = set.detail.filter((q) => copyFault(q, lines, set.clip) === null);
  const dropped = set.detail.length - detail.length;
  if (copyFault(set.gist, lines, set.clip) !== null) return { set: null, dropped: dropped + 1 };
  if (set.scope === "full" && detail.length === 0) return { set: null, dropped };
  return { set: { ...set, detail }, dropped };
}

/** Of two screened attempts, the one that asks more. */
export function fuller(a: QuestionSet | null, b: QuestionSet | null): QuestionSet | null {
  if (!a || !b) return a ?? b;
  return b.detail.length > a.detail.length ? b : a;
}

/**
 * What came out of the database, checked rather than trusted.
 *
 * A set from before `version` existed, a set written under another scope
 * than the one the policy gives this transcript today, or for another
 * variety, is NOT a set: null, and the route writes a new one the next time
 * somebody opens the piece. That is the whole migration.
 */
export function decodeQuestionSet(raw: unknown, lineCount: number, expected: { scope: QuestionScope; variety: string }): QuestionSet | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (v.version !== QUESTION_SET_VERSION) return null;
  // The set names its course. Sets written until 2026-11-25 named the variety
  // pack's tag instead, which `courseOfStored` reads as the same course: they
  // cost a model call each and are not thrown away for a rename.
  if (expected.scope === "none" || v.scope !== expected.scope || (courseOfStored(v.variety) ?? v.variety) !== expected.variety) return null;
  // A set from before clips existed has no `clip` key at all: written again.
  if (!("clip" in v)) return null;
  const clip = v.clip === null ? null : decodeClip(v.clip, lineCount);
  if (v.clip !== null && !clip) return null;
  const gist = toQuestion(v.gist, lineCount, clip);
  if (!gist || !Array.isArray(v.detail)) return null;
  const detail = expected.scope === "gist" ? [] : v.detail.map((d) => toQuestion(d, lineCount, clip)).filter((q): q is Question => q !== null);
  // One is enough here: the copy screen may have dropped the others.
  if (expected.scope === "full" && detail.length === 0) return null;
  return {
    version: QUESTION_SET_VERSION,
    scope: expected.scope,
    variety: expected.variety,
    gist,
    detail,
    clip,
    linesUsed: typeof v.linesUsed === "number" ? v.linesUsed : lineCount,
    truncated: v.truncated === true,
    model: typeof v.model === "string" ? v.model : "",
  };
}
