/**
 * Did the take get the task's meaning across?
 *
 * The one judgement this surface makes about CONTENT, and it is three words
 * wide: yes, partly, no — plus which of the task's points were missing. It is
 * about what was said, never about how it sounded: there is no pronunciation
 * score here or anywhere, and this file would be the wrong place to add one.
 *
 * WHAT IS JUDGED is text. In the bridge that is the transcript, because the
 * recogniser returns what was spoken. In the target it is the sentence the
 * learner typed, because no recogniser writes the dialect down — and with
 * nothing typed there is nothing to judge, which the screen says in so many
 * words rather than guessing.
 *
 * WHAT THE MODEL IS NOT TRUSTED WITH. It answers inside the call the take
 * already makes (no second call). Its verdict is read here: a word outside
 * the three is no verdict; a "missing" point that is not one of the task's
 * own points is dropped, so the model cannot invent a requirement; and a
 * "yes" that also lists something missing is a "partly".
 */
export const VERDICTS = ["yes", "partly", "no"] as const;
export type Verdict = (typeof VERDICTS)[number];

export type Meaning = {
  verdict: Verdict;
  /** A subset of the task's points, in the task's order. */
  missing: string[];
};

/** Why there is no verdict: the screen has a sentence for each. */
export type NoMeaning = "no-task" | "nothing-typed";

/**
 * Can this take be judged at all?
 *
 * `text` is what there is to read: the transcript in the bridge, the typed
 * sentence in the target.
 */
export function judgeable(points: readonly string[], text: string): NoMeaning | null {
  if (points.length === 0) return "no-task";
  if (!text.trim()) return "nothing-typed";
  return null;
}

/**
 * The lines added to the take's existing prompt. Points are numbered so the
 * answer names them by number and cannot paraphrase one into a new demand.
 */
export function meaningInstructions(args: { meaning: string; points: readonly string[] }): string {
  return [
    "The learner was asked to say this (the meaning, not the wording):",
    args.meaning,
    "Its content points:",
    ...args.points.map((point, i) => `${i + 1}. ${point}`),
    "Also judge whether what they said gets that meaning across. Wording, word order, spelling and register do not matter; only whether each point is there.",
    'Add to the JSON: "meaning": "yes" | "partly" | "no", and "missing": the NUMBERS of the points that are not there (an empty list when none).',
    "Never a score, a percentage or a grade.",
  ].join("\n");
}

/**
 * The whole request where there is no other one to ride in: the bridge, where
 * the take is not rewritten and the only question is the meaning. Asked when
 * the learner presses the button, never by itself.
 */
export function meaningPrompt(args: { said: string; meaning: string; points: readonly string[] }): string {
  return [
    "A language learner recorded themselves; this is the transcript of what they said:",
    "",
    args.said,
    "",
    meaningInstructions(args).replace('Add to the JSON: "meaning"', 'Answer with "meaning"'),
    "Do not correct, rewrite or comment on the wording.",
    'Answer as JSON and nothing else: { "meaning": "…", "missing": [] }',
  ].join("\n");
}

function isVerdict(value: unknown): value is Verdict {
  return typeof value === "string" && (VERDICTS as readonly string[]).includes(value);
}

/** The model's answer, held to the task's own points. Null when it is not a verdict. */
export function parseMeaning(raw: unknown, points: readonly string[]): Meaning | null {
  if (typeof raw !== "object" || raw === null || points.length === 0) return null;
  const v = raw as Record<string, unknown>;
  const said = typeof v.meaning === "string" ? v.meaning.trim().toLowerCase() : v.meaning;
  if (!isVerdict(said)) return null;
  const listed = Array.isArray(v.missing) ? v.missing : [];
  const indices = new Set<number>();
  for (const entry of listed) {
    // By number, as asked; by the point's own text, if the model wrote it out.
    const n = typeof entry === "number" ? entry : typeof entry === "string" && /^\d+$/.test(entry.trim()) ? Number(entry) : NaN;
    if (Number.isInteger(n) && n >= 1 && n <= points.length) indices.add(n - 1);
    else if (typeof entry === "string") {
      const at = points.findIndex((p) => p.toLocaleLowerCase() === entry.trim().toLocaleLowerCase());
      if (at >= 0) indices.add(at);
    }
  }
  const missing = points.filter((_, i) => indices.has(i));
  if (said === "yes") return { verdict: missing.length > 0 ? "partly" : "yes", missing };
  if (said === "partly" && missing.length === points.length) return { verdict: "no", missing };
  return { verdict: said, missing };
}

/** A stored verdict (`heidi.takes.v1`), checked rather than trusted. */
export function decodeMeaning(raw: unknown): Meaning | null {
  if (typeof raw !== "object" || raw === null) return null;
  const v = raw as Record<string, unknown>;
  if (!isVerdict(v.verdict)) return null;
  const missing = Array.isArray(v.missing) ? v.missing.filter((m): m is string => typeof m === "string" && m.length > 0 && m.length <= 300).slice(0, 12) : [];
  return { verdict: v.verdict, missing };
}
