/**
 * «Say the core point in one sentence» (S06): the step after the questions of
 * a retold article, before the ending.
 *
 * The learner writes (or dictates) one sentence; it is then shown next to the
 * ORIGINAL's headline with a link to it, and they compare for themselves.
 * Nothing judges it: no model call, no score, nothing stored. The
 * sentence lives in this state and is gone with the screen.
 *
 *   write ──submit (words)──▶ compare ──continue──▶ done
 *     └────────skip──────────────────────────────▶ done
 *
 * Only a retold article has an original to compare with; a text of the shelf
 * or a situation has none and goes straight to its ending (`wantsCorePoint`).
 */

/** The original a retelling was told from: what the learner compares with. */
export type Original = { headline: string; href: string; source: string };

export type CorePoint =
  | { step: "write"; draft: string }
  | { step: "compare"; said: string }
  | { step: "done"; said: string | null };

export type CorePointEvent = { kind: "type"; text: string } | { kind: "submit" } | { kind: "skip" } | { kind: "continue" };

/** One sentence is enough; a paragraph is cut here so the comparison stays a glance. */
export const CORE_POINT_CHARS = 280;

export const CORE_POINT_START: CorePoint = { step: "write", draft: "" };

/** Whether a text gets the step: only when there is an original to set the sentence against. */
export function wantsCorePoint(original: Original | undefined): original is Original {
  return Boolean(original && original.headline.trim() && /^https:\/\//.test(original.href));
}

/** What a draft says once trimmed and folded; empty when it says nothing. */
export function said(draft: string): string {
  return draft.replace(/\s+/g, " ").trim().slice(0, CORE_POINT_CHARS);
}

/** Whether the draft can be compared: it has at least one letter. */
export function canSubmit(draft: string): boolean {
  return /\p{L}/u.test(said(draft));
}

export function corePoint(state: CorePoint, event: CorePointEvent): CorePoint {
  if (state.step === "write") {
    if (event.kind === "type") return { step: "write", draft: event.text.slice(0, CORE_POINT_CHARS * 2) };
    if (event.kind === "submit") return canSubmit(state.draft) ? { step: "compare", said: said(state.draft) } : state;
    if (event.kind === "skip") return { step: "done", said: null };
    return state;
  }
  if (state.step === "compare") {
    if (event.kind === "continue" || event.kind === "skip") return { step: "done", said: state.said };
    return state;
  }
  return state;
}
