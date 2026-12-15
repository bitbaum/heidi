/**
 * The sets the speech-recognition evaluation measures (S02, `lib/speech/
 * asr-eval.ts`): the course, a second dialect, and the written standard. A
 * fact about THIS deployment's roadmap, so it is config: `subject` is the
 * scorecard's subject id, and `spoken` says which side of the pack's markers
 * the speech in that set is on (`CameBack`).
 */
export const EVAL_VARIETIES = [
  { id: "gsw-zh", subject: "gsw-zh", spoken: "target" },
  { id: "gsw-be", subject: "gsw-be", spoken: "target" },
  { id: "de-CH", subject: "de-ch", spoken: "bridge" },
] as const;
