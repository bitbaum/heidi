import type { Answer } from "./types.ts";

/**
 * What the line under an answer may say about the dialect check: only ever a
 * FAILURE, and always which form.
 *
 * WHY. «No foreign dialect forms found» stood under replies that were never
 * a verdict on anything (QA, 2026-12-02, twice): once under a Zurich sentence
 * the detector never read, and again (0b5a523, QWEN3.8-27B) under a Standard
 * German ask whose reply carried Zurich coach lines in the `dialect` field.
 * Each time a narrower rule for "when may we say clean" was patched in, and
 * the next shape of reply walked round it. "Nothing found" is not information
 * a reader can act on, so it is never rendered; the line exists to point at a
 * form that is NOT Zurich German.
 *
 * `checkedForms` returns the flagged forms (deduplicated, in reading order:
 * the dialect line, the explanation in the variety, the suggested replies).
 * Empty means no line at all.
 */
export function checkedForms(
  a: Pick<Answer, "dialect" | "dialectClean" | "dialectFlags" | "textClean" | "textFlags" | "suggestions">,
): string[] {
  const out: string[] = [];
  if (a.dialectClean === false) out.push(...(a.dialectFlags ?? []));
  if (a.textClean === false) out.push(...(a.textFlags ?? []));
  for (const s of a.suggestions) if (s.variety !== "bridge" && !s.clean) out.push(...s.flags);
  return [...new Set(out.map((f) => f.trim()).filter(Boolean))];
}
