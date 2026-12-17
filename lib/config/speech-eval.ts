/**
 * The sets the speech-recognition evaluation measures (S02, `lib/speech/
 * asr-eval.ts`): each course's spoken variety, a second dialect, and Swiss
 * German across its dialects. A fact about THIS deployment's roadmap, so it
 * is config:
 *
 *   subject  the scorecard's subject id (`course/scorecard.ts`)
 *   course   the course whose pack says how the set is heard: the language
 *            hint the routes send, and the marker words, where it has any
 *   spoken   which of that course's practice varieties the speech is in
 *            (`domain/speaking/varieties.ts`), and so which side of the
 *            pack's markers it should come back on (`CameBack`)
 */
export const EVAL_VARIETIES = [
  { id: "gsw-zh", subject: "gsw-zh", course: "gsw-zh", spoken: "target" },
  { id: "gsw-be", subject: "gsw-be", course: "gsw-zh", spoken: "target" },
  // Every dialect at once: the figure published benchmarks report, so ours can be read beside theirs.
  { id: "gsw", subject: "gsw", course: "gsw-zh", spoken: "target" },
  { id: "de-CH", subject: "de-ch", course: "gsw-zh", spoken: "bridge" },
  { id: "fr-ch", subject: "fr-ch", course: "fr-ch", spoken: "target" },
  { id: "it-ch", subject: "it-ch", course: "it-ch", spoken: "target" },
] as const;
