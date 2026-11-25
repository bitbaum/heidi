import type { TranscriptLine } from "./transcript.ts";

/**
 * The part of a piece a lesson is about.
 *
 * A forty-minute programme is not a listening exercise; a minute of it is.
 * The lesson plays ONE contiguous stretch, asks about that stretch, and the
 * questions are written from its lines only — about fifteen hundred
 * characters rather than nine thousand, so the model reads what the learner
 * hears and nothing else.
 *
 * WHICH stretch: after the opening seconds (jingle, greeting, "welcome
 * back"), starting where a sentence starts and ending where one ends when the
 * text allows, at least half a minute and at most a minute and a half. Pure
 * and deterministic: the same transcript gives the same clip for everybody,
 * which is what lets the question set be written once and shared.
 */
export const CLIP_SKIP_S = 20;
export const CLIP_MIN_S = 30;
export const CLIP_MAX_S = 90;
/** About what a person says in ninety seconds. */
export const CLIP_MAX_CHARS = 1500;

export type Clip = {
  /** First line of the clip, an index into the transcript. */
  from: number;
  /** One past its last line. */
  to: number;
  /** Seconds from the start of the piece. */
  start: number;
  end: number;
};

const SENTENCE_END = /[.!?…»"”]\s*$/;

function windowFrom(lines: readonly TranscriptLine[], from: number): Clip | null {
  const start = lines[from].start;
  let to = from;
  let chars = 0;
  while (to < lines.length) {
    const line = lines[to];
    if (line.end - start > CLIP_MAX_S) break;
    const long = chars + line.text.length > CLIP_MAX_CHARS;
    // The character budget yields to the minimum length: slow speech is
    // still half a minute of listening.
    if (long && lines[Math.max(from, to - 1)].end - start >= CLIP_MIN_S && to > from) break;
    chars += line.text.length + 1;
    to += 1;
  }
  if (to === from || lines[to - 1].end - start < CLIP_MIN_S) return null;
  // End on a sentence when one ends late enough.
  for (let end = to; end > from; end -= 1) {
    if (lines[end - 1].end - start < CLIP_MIN_S) break;
    if (SENTENCE_END.test(lines[end - 1].text)) {
      to = end;
      break;
    }
  }
  return { from, to, start, end: lines[to - 1].end };
}

/**
 * The clip, or null when the piece is too short to cut one from — then the
 * lesson is about all of it.
 */
export function pickClip(lines: readonly TranscriptLine[]): Clip | null {
  const candidates = lines.map((_, i) => i).filter((i) => lines[i].start >= CLIP_SKIP_S);
  const sentenceStarts = candidates.filter((i) => i === 0 || SENTENCE_END.test(lines[i - 1].text));
  for (const group of [sentenceStarts, candidates]) {
    for (const i of group) {
      const clip = windowFrom(lines, i);
      if (clip) return clip;
    }
  }
  return null;
}

/** A stored clip, checked against the transcript it claims to cut. */
export function decodeClip(raw: unknown, lineCount: number): Clip | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  const { from, to, start, end } = v;
  if (typeof from !== "number" || typeof to !== "number" || typeof start !== "number" || typeof end !== "number") return null;
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to <= from || to > lineCount) return null;
  if (!(start >= 0) || !(end > start)) return null;
  return { from, to, start, end };
}

/** Is this line part of the clip? No clip means the whole piece. */
export function inClip(clip: Clip | null, line: number): boolean {
  return clip === null || (line >= clip.from && line < clip.to);
}

/** What a player is held to: seconds from the start of the piece. */
export type Bounds = { start: number; end: number };

/**
 * Did playback just run past the end of the clip?
 *
 * "Just", because the stop happens once, on the way through. A learner who
 * taps a later line in the transcript is already past the end, and a player
 * that paused whenever it was past the end would refuse to play it.
 */
export function crossedEnd(previous: number, now: number, bounds: Bounds | null): boolean {
  return bounds !== null && previous < bounds.end && now >= bounds.end;
}
