import type { LadderPack } from "../ladder.ts";

/**
 * Zurich German: the same body ladders as `de-body.ts`, NOT YET FILLED.
 *
 * Why empty rather than guessed. A Zurich form on the polite rung of a ladder
 * is a claim about register in a variety the reader cannot audit (the product's
 * own §2 argument), and the Idiotikon API reached from this build answers
 * "does a headword exist", not "what does it mean and how coarse is it". So
 * each concept below carries only the CANDIDATES — headwords the Idiotikon
 * register lists, with volume and column — and no entry until a Zurich speaker
 * confirms the form, its house spelling and its rung. A ladder with no entries
 * does not render; the candidates are the work queue.
 *
 * Candidates opened 2026-12-10 (digital.idiotikon.ch/api/lemmata):
 * huste 2,1765 · niese 4,817 · rülpse 6,882 · furze 1,1047 · chotze 3,599 ·
 * bisle 4,1701 · (no headword at all for «Schluckauf» as searched; the
 * Idiotikon lists «Hick» 2,1118, which may or may not be the hiccups).
 */
export const GSW_ZH_BODY: LadderPack = {
  id: "gsw-zh-body",
  variety: "gsw-u-sd-chzh",
  accessed: "2026-12-10",
  provenance: { nativeReviewed: false },
  ladders: [],
};

export type Candidate = { ladder: string; headword: string; ref: string; note?: string };

/** What to confirm with a speaker next: concept → Idiotikon headword and place. */
export const GSW_ZH_BODY_CANDIDATES: readonly Candidate[] = [
  { ladder: "cough", headword: "husteⁿ", ref: "2,1765" },
  { ladder: "sneeze", headword: "nieseⁿ", ref: "4,817" },
  { ladder: "burp", headword: "rülpseⁿ", ref: "6,882" },
  { ladder: "fart", headword: "furzeⁿ", ref: "1,1047" },
  { ladder: "vomit", headword: "chotzeⁿ", ref: "3,599" },
  { ladder: "urinate", headword: "bisleⁿ I", ref: "4,1701", note: "meaning not read" },
  { ladder: "hiccup", headword: "Hick", ref: "2,1118", note: "meaning not read; «Schluckauf» has no headword" },
];
