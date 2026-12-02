import type { Answer } from "./types.ts";

/**
 * What the line under an answer may claim about the dialect check.
 *
 * WHY. «No foreign dialect forms found» stood under a Zurich German sentence
 * on a first reply (QA, 2026-12-02) that the detector never read: the sentence
 * was in the explanation, `dialect` was empty, nothing was flagged, and
 * "nothing flagged" was shown as "checked". The detector reads three things —
 * the `dialect` line, an explanation written in the variety, and the
 * variety's suggested replies — and a claim of "found none" is only true of
 * what it read.
 *
 *   none     nothing was checked: no claim at all
 *   clean    something was checked and all of it passed
 *   flagged  something checked failed
 */
export type CheckClaim = "none" | "clean" | "flagged";

export function checkClaim(a: Pick<Answer, "dialect" | "dialectClean" | "textClean" | "suggestions">): CheckClaim {
  const own = a.suggestions.filter((s) => s.variety !== "bridge");
  if (a.dialectClean === false || a.textClean === false || own.some((s) => !s.clean)) return "flagged";
  const read = (a.dialect ? a.dialectClean === true : false) || a.textClean === true || own.length > 0;
  return read ? "clean" : "none";
}
