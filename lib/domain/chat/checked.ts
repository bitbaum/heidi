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
 * SUGGESTED REPLIES DO NOT EARN «CLEAN». A Standard German question
 * («Was heißt "Kommst du auch vorbei?"») still showed the line under every
 * reply because the two suggested answers had passed (QA, 2026-12-02): the
 * line then read as a verdict on the reply, which was never a dialect text.
 * The claim is for what the reader was shown AS dialect: the `dialect` line,
 * or an explanation written in the variety. Suggestions can still flag.
 *
 *   none     no dialect text was checked: no claim at all
 *   clean    a dialect line (or variety explanation) was checked and passed
 *   flagged  something checked failed
 */
export type CheckClaim = "none" | "clean" | "flagged";

export function checkClaim(a: Pick<Answer, "dialect" | "dialectClean" | "textClean" | "suggestions">): CheckClaim {
  const own = a.suggestions.filter((s) => s.variety !== "bridge");
  if (a.dialectClean === false || a.textClean === false || own.some((s) => !s.clean)) return "flagged";
  const read = (a.dialect ? a.dialectClean === true : false) || a.textClean === true;
  return read ? "clean" : "none";
}
