/**
 * A take as a bar: where sound was, and where the pauses were.
 *
 * The delivery measurement already knows WHEN each silence was
 * (`pauseSpans`). This turns that into segments a bar can draw — each with
 * where it starts and how wide it is, as fractions of the take — and turns a
 * tap on the bar back into a time. That is all the playback shows: the
 * learner's own recording and their own pauses. Nothing here rates anything,
 * and nothing compares the take with a model speaker.
 *
 * Pure. Spans arrive from a measurement, but they are clamped, ordered and
 * merged anyway: a bar drawn from overlapping segments is wider than its box.
 */
export type Span = { startMs: number; endMs: number };

export type Segment = {
  kind: "speech" | "pause";
  startMs: number;
  endMs: number;
  /** Where it begins, 0..1 of the take. */
  from: number;
  /** How wide it is, 0..1 of the take. */
  width: number;
};

function cleaned(spans: readonly Span[], totalMs: number): Span[] {
  const inside = spans
    .filter((s) => Number.isFinite(s.startMs) && Number.isFinite(s.endMs))
    .map((s) => ({ startMs: Math.max(0, Math.min(totalMs, s.startMs)), endMs: Math.max(0, Math.min(totalMs, s.endMs)) }))
    .filter((s) => s.endMs > s.startMs)
    .sort((a, b) => a.startMs - b.startMs);
  const merged: Span[] = [];
  for (const span of inside) {
    const last = merged[merged.length - 1];
    if (last && span.startMs <= last.endMs) last.endMs = Math.max(last.endMs, span.endMs);
    else merged.push({ ...span });
  }
  return merged;
}

/** The whole take, in order, with no gaps and no overlaps. Empty for a take of no length. */
export function segments(totalMs: number, pauses: readonly Span[] | undefined): Segment[] {
  if (!Number.isFinite(totalMs) || totalMs <= 0) return [];
  const out: Segment[] = [];
  const push = (kind: Segment["kind"], startMs: number, endMs: number) => {
    if (endMs > startMs) out.push({ kind, startMs, endMs, from: startMs / totalMs, width: (endMs - startMs) / totalMs });
  };
  let at = 0;
  for (const pause of cleaned(pauses ?? [], totalMs)) {
    push("speech", at, pause.startMs);
    push("pause", pause.startMs, pause.endMs);
    at = pause.endMs;
  }
  push("speech", at, totalMs);
  return out;
}

/** A tap at `x` on a bar `width` wide, as a time in the take. */
export function seekMs(x: number, width: number, totalMs: number): number {
  if (!(width > 0) || !(totalMs > 0) || !Number.isFinite(x)) return 0;
  return Math.round(Math.max(0, Math.min(1, x / width)) * totalMs);
}

/** How far playback is, 0..1, for the bar's cursor. */
export function progress(currentMs: number, totalMs: number): number {
  if (!(totalMs > 0) || !Number.isFinite(currentMs)) return 0;
  return Math.max(0, Math.min(1, currentMs / totalMs));
}

/** Where the next pause starts after `currentMs`, for "jump to the next pause"; null when there is none. */
export function nextPauseMs(currentMs: number, pauses: readonly Span[] | undefined, totalMs: number): number | null {
  const next = cleaned(pauses ?? [], totalMs).find((p) => p.startMs > currentMs + 50);
  return next ? next.startMs : null;
}
