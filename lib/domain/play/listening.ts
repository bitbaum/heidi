import { seeded, shuffled } from "../practice/random.ts";
import type { QuestionItem } from "../practice/types.ts";
import type { VoiceReads } from "../../voice/read-aloud.ts";
import type { PlayItem } from "./questions.ts";

/**
 * THE ASYNCHRONOUS LISTENING CHALLENGE (G02): the same link, the same ten
 * fixed questions for everybody who opens it, the same marking and board as a
 * challenge to read (`service.ts`), but each question is HEARD before its
 * text is shown, and what is asked is what was heard.
 *
 * WHAT A QUESTION PLAYS, decided per line and said on the screen:
 *
 *   person   an approved recording of the line (`/api/review/voices`): a
 *            person who speaks the variety saying exactly this wording. The
 *            line is heard, its meaning is asked, its text waits until the
 *            answer or a tap (`situations/hearing.ts`, listen first).
 *   machine  no recording, and the course's machine voice may read
 *            something for the line (`lib/voice/read-aloud.ts`). Where it
 *            speaks the course's language (Swiss French, Italian, Standard
 *            German), it reads the LINE, labelled as a machine voice, and
 *            every question about the line can be heard. Where it speaks only
 *            the meanings' language (Zurich German: Standard German), it reads
 *            the heard line's meaning, and only for a «which reply fits»
 *            question: for a question about the line's meaning, reading the
 *            meaning aloud would be reading out the answer. Never a synthetic
 *            voice over a dialect line, never an English gloss.
 *   text     neither: the line is read, as it always was, and the screen says
 *            that nobody has recorded it yet.
 *
 * COMPARABLE. The questions are fixed at creation, and the questions that can
 * be heard come first: lines with an approved recording at that moment, and
 * the lines the course's voice can read. Two players at different times hear the same lines the
 * same way, unless a recording was approved in between (then the later
 * player hears a person where the first read; the label says which).
 *
 * STORED IN THE SUBJECT COLUMN as `listen/<subject>`: the format is part of
 * what the challenge is, and a column for one word was not worth a migration.
 * A subject key never contains `/` (`subject.ts`), so the two cannot collide.
 */
export type ChallengeFormat = "read" | "listen";
export const FORMATS: readonly ChallengeFormat[] = ["read", "listen"];

const LISTEN_PREFIX = "listen/";

export function isFormat(value: unknown): value is ChallengeFormat {
  return typeof value === "string" && (FORMATS as readonly string[]).includes(value);
}

/** What the subject column holds for a challenge of this format on this subject. */
export function storedSubject(format: ChallengeFormat, subjectKey: string): string {
  return format === "listen" ? `${LISTEN_PREFIX}${subjectKey}` : subjectKey;
}

/** The format and the subject key back out of the column. */
export function parseStored(stored: string): { format: ChallengeFormat; subject: string } {
  return stored.startsWith(LISTEN_PREFIX) ? { format: "listen", subject: stored.slice(LISTEN_PREFIX.length) } : { format: "read", subject: stored };
}

/** The kinds a listening challenge asks: a heard line, and options in the reader's language, digits, or replies. */
const HEARD_KINDS = new Set<PlayItem["kind"]>(["gist", "clock", "reply"]);

export type Cue = { scene: string; line: number };

/** The scene line a question is about, when it is about one line. */
export function cueOf(item: PlayItem): Cue | null {
  if (!HEARD_KINDS.has(item.kind)) return null;
  const q = item as QuestionItem;
  if (!q.said) return null;
  const source = q.source;
  return source.kind === "situation" && typeof source.line === "number" ? { scene: source.scene, line: source.line } : null;
}

/** Whether a question can be asked by ear: it is about one heard line of a scene. */
export function isListenable(item: PlayItem): boolean {
  return cueOf(item) !== null;
}

export function lineKey(cue: Cue): string {
  return `${cue.scene}:${cue.line}`;
}

export type HeardBy = "person" | "machine" | "text";

/**
 * How a question is heard, given whether its line has a recording and what
 * this device's voice would read for it (`readAloud`: the line, its meaning,
 * or null for nothing). The line read by a machine is heard for any question;
 * the meaning only for a reply question (it is not the answer there); anything
 * else without a recording is read as text.
 */
export function heardBy(item: PlayItem, recorded: boolean, machine: "target" | "meaning" | null): HeardBy {
  if (recorded) return "person";
  if (machine === "target") return "machine";
  if (machine === "meaning" && item.kind === "reply") return "machine";
  return "text";
}

/**
 * Whether a question's line can be heard at all when the challenge is made,
 * in a course whose voice reads `reads` (a device is assumed to speak).
 */
export function hearable(item: PlayItem, recorded: ReadonlySet<string>, reads: VoiceReads): boolean {
  const cue = cueOf(item);
  return cue !== null && heardBy(item, recorded.has(lineKey(cue)), reads === "none" ? null : reads) !== "text";
}

/**
 * The questions of a listening challenge: the listenable ones, those that can
 * be heard first (each group in the seed's order), at most one per line, then
 * the rest, up to `size`.
 */
export function drawListening(pool: readonly PlayItem[], seed: number, size: number, recorded: ReadonlySet<string>, reads: VoiceReads): PlayItem[] {
  const random = seeded(seed);
  const listenable = shuffled(pool.filter(isListenable), random);
  const heard = (item: PlayItem) => hearable(item, recorded, reads);
  const ordered = [...listenable.filter(heard), ...listenable.filter((i) => !heard(i))];
  const lines = new Set<string>();
  const out: PlayItem[] = [];
  for (const item of ordered) {
    const key = lineKey(cueOf(item)!);
    if (lines.has(key)) continue;
    lines.add(key);
    out.push(item);
    if (out.length >= size) break;
  }
  return out;
}

/** How many different lines of a pool can be asked by ear: a challenge needs `CHALLENGE_SIZE` of them. */
export function listenableLines(pool: readonly PlayItem[]): number {
  return new Set(pool.flatMap((item) => {
    const cue = cueOf(item);
    return cue ? [lineKey(cue)] : [];
  })).size;
}

/**
 * One heard line of a scene with a fair «What did you hear?» about it: its
 * meaning among near misses that turn one detail (a number, a day, a «not»),
 * as the listening check and the run ask it (`check/listening.ts`,
 * `situations/scene.ts` `pickOf`).
 */
export type HeardLine = { scene: string; line: number; said: string; options: readonly string[]; answer: number };

/**
 * The heard lines as questions of a listening challenge, one per line (the
 * first given wins), for a course whose voice reads its lines: there no
 * person has to have recorded a line for it to be heard. `id` makes the
 * course's id for a line, so a question is found again in its own course only.
 *
 * Asked as «What did you hear?» (a `gist`), options in the meanings'
 * language. No rule to teach (`word`, which `ruleOf` shows as none): what
 * the answer teaches is the line in its scene with its meaning
 * (`explanationFor`), against the detail the wrong option turned.
 */
export function heardLineItems(lines: readonly HeardLine[], id: (bare: string) => string): QuestionItem[] {
  const seen = new Set<string>();
  return lines.flatMap((line) => {
    const key = lineKey(line);
    if (seen.has(key)) return [];
    seen.add(key);
    return [
      {
        id: id(`heard:${key}`),
        kind: "gist",
        marking: "objective",
        said: line.said,
        options: line.options,
        optionsIn: "bridge",
        answer: line.answer,
        lesson: "word",
        source: { kind: "situation", scene: line.scene, line: line.line },
      } satisfies QuestionItem,
    ];
  });
}
