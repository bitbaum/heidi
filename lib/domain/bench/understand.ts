import type { Run } from "../../db/run.ts";

/**
 * The understanding test: does the chat get the MEANING of a Zurich German
 * message right?
 *
 * WHY. The benchmark (`bench.ts`) says whether the chat answers and whether
 * its Zurich German passes the rule check. Neither says whether it understood
 * what somebody wrote, which is the first thing a person pastes a message
 * for, and the first thing an investor asks. The check grading the chat's own
 * output is the product marking its own homework; this asks something with a
 * known answer.
 *
 * THE ANSWERS COME FROM THE COURSE. Each case is a line of Heidi's own
 * situations that the other person says, with the meaning the course gives
 * it. Lines were written from sources and are being read by native speakers
 * (`/situations/review`); until enough have been, the meanings are the
 * course's, and the page says so.
 *
 * HELD OUT. Before every answer the chat is told the meaning of any course
 * line in the message (`variety/ground.ts`). Asked a course line, it would be
 * handed the answer. So each case is asked with that one line held back; the
 * vocabulary help stays, as it would for a message the course does not hold.
 *
 * BESIDE THE SAME MODELS WITHOUT HEIDI. Each line also goes to the same free
 * chain with nothing but "what does this mean", so the number has something
 * to stand beside.
 *
 * JUDGED BY A MODEL, SAID PLAINLY. A third call compares both explanations
 * with the known meaning and says same, partly or wrong for each. It is a
 * model of the same free chain, it does not know which explanation is
 * Heidi's (they are shown as A and B, in an order that alternates), and every
 * verdict is shown beside its line, so anyone can disagree with one.
 *
 * Pure, apart from the three ways of asking it is handed.
 */

export type Verdict = "same" | "partly" | "wrong";
/** No answer came back, so nothing could be judged. */
export type Outcome = Verdict | "none";

export type UnderstandCase = { line: string; meaning: string; scene: string };

export type UnderstandResult = {
  line: string;
  meaning: string;
  scene: string;
  heidi: Outcome;
  raw: Outcome;
  /** What each side said, kept so a verdict can be checked by a person. */
  heidiSaid?: string;
  rawSaid?: string;
};

export type UnderstandRun = { ranAt: string; results: UnderstandResult[] };

/** Ten lines: enough to say something, few enough for the free allowance (three calls each). */
export const UNDERSTAND_CASES = 10;

type Phrase = { target: string; bridge: string; direction?: string; speaker?: string };
type Scene = { id: string; phrases: readonly Phrase[] };

/**
 * The cases: lines the OTHER person says (what a learner receives), of at
 * least five words (a greeting proves nothing), the least German-looking of
 * each situation, one per situation in turn,
 * so the set spreads across the course instead of sitting in one scene.
 * Fixed for a given course, so runs compare; it moves only when the course
 * does, and the page says which lines were asked.
 */
export function understandCases(scenes: readonly Scene[], n = UNDERSTAND_CASES): UnderstandCase[] {
  const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
  const tokens = (text: string) => text.toLocaleLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  /** Share of the line's words that are also words of its meaning. */
  const likeness = (p: Phrase) => {
    const own = tokens(p.target);
    const bridge = new Set(tokens(p.bridge));
    return own.filter((w) => bridge.has(w)).length / Math.max(1, own.length);
  };
  const pools = [...scenes]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((scene) => ({
      scene: scene.id,
      lines: scene.phrases
        .filter((p) => p.direction === "hear" && p.speaker !== "learner" && words(p.target) >= 5 && p.bridge.trim())
        // Hardest first: the line sharing the fewest words with its meaning.
        // «S Tram fahrt hüt nöd bis zum Bahnhof» can be read off the German;
        // a test made of such lines would flatter any model, Heidi's or not.
        .sort((a, b) => likeness(a) - likeness(b) || a.target.localeCompare(b.target)),
    }))
    .filter((pool) => pool.lines.length > 0);
  const out: UnderstandCase[] = [];
  // Scenes evenly spaced through the list, so ten cases are not the first ten
  // scenes alphabetically; a second line of a scene only when there are
  // fewer scenes than cases.
  for (let round = 0; out.length < n && pools.some((pool) => pool.lines.length > round); round++) {
    const left = pools.filter((pool) => pool.lines.length > round);
    const want = Math.min(n - out.length, left.length);
    for (let i = 0; i < want; i++) {
      const pool = left[Math.floor((i * left.length) / want)]!;
      const line = pool.lines[round]!;
      out.push({ line: line.target, meaning: line.bridge, scene: pool.scene });
    }
  }
  return out;
}

/**
 * The judge's question. Both explanations, as A and B; which is Heidi's
 * alternates by case, so a judge that leans to the first does not lean to
 * Heidi.
 */
export function judgePrompt(c: UnderstandCase, a: string, b: string, bridgeName: string): { system: string; user: string } {
  return {
    system:
      "You check translations. You are given a message, its known meaning, and two explanations of it, A and B. " +
      "For each explanation, say whether it gives the known meaning: SAME (the meaning is right, wording may differ), " +
      "PARTLY (the gist is right but something that matters is missing or wrong) or WRONG (the meaning is wrong, or there is no explanation). " +
      "Reply with exactly two lines and nothing else:\nA: SAME|PARTLY|WRONG\nB: SAME|PARTLY|WRONG",
    user: `Message: «${c.line}»\nKnown meaning (${bridgeName}): «${c.meaning}»\n\nA: ${a.trim() || "(no explanation)"}\n\nB: ${b.trim() || "(no explanation)"}`,
  };
}

/** Read the judge's two lines; anything unreadable is "none", never a guess. */
export function readVerdicts(text: string): { a: Outcome; b: Outcome } {
  const pick = (label: "A" | "B"): Outcome => {
    const m = new RegExp(`(?:^|\\n)\\s*\\**${label}\\**\\s*[:.)-]\\s*\\**\\s*(SAME|PARTLY|WRONG)`, "i").exec(text);
    return m ? (m[1]!.toLowerCase() as Verdict) : "none";
  };
  return { a: pick("A"), b: pick("B") };
}

export type AskMeaning = (c: UnderstandCase) => Promise<string | null>;
export type Judge = (prompt: { system: string; user: string }) => Promise<string | null>;

/** Ask every case, one after another, with a pause between: free tiers count tokens per minute. */
export async function runUnderstand(
  cases: readonly UnderstandCase[],
  deps: {
    heidi: AskMeaning;
    raw: AskMeaning;
    judge: Judge;
    bridgeName: string;
    pauseMs?: number;
    sleep?: (ms: number) => Promise<void>;
  },
): Promise<UnderstandResult[]> {
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  const pause = deps.pauseMs ?? 6_000;
  const results: UnderstandResult[] = [];
  for (const [index, c] of cases.entries()) {
    if (index > 0) await sleep(pause);
    const heidiSaid = (await deps.heidi(c).catch(() => null))?.trim() || null;
    await sleep(pause);
    const rawSaid = (await deps.raw(c).catch(() => null))?.trim() || null;
    const result: UnderstandResult = { line: c.line, meaning: c.meaning, scene: c.scene, heidi: "none", raw: "none" };
    if (heidiSaid) result.heidiSaid = heidiSaid.slice(0, 600);
    if (rawSaid) result.rawSaid = rawSaid.slice(0, 600);
    if (heidiSaid || rawSaid) {
      await sleep(pause);
      const heidiFirst = index % 2 === 0;
      const [a, b] = heidiFirst ? [heidiSaid ?? "", rawSaid ?? ""] : [rawSaid ?? "", heidiSaid ?? ""];
      const said = await deps.judge(judgePrompt(c, a, b, deps.bridgeName)).catch(() => null);
      const verdicts = readVerdicts(said ?? "");
      const [forHeidi, forRaw] = heidiFirst ? [verdicts.a, verdicts.b] : [verdicts.b, verdicts.a];
      // No explanation is not something to judge: it stays "none" whatever the judge said.
      result.heidi = heidiSaid ? forHeidi : "none";
      result.raw = rawSaid ? forRaw : "none";
    }
    results.push(result);
  }
  return results;
}

export type UnderstandSummary = {
  ranAt: string;
  total: number;
  heidi: Record<Outcome, number>;
  raw: Record<Outcome, number>;
};

export function summariseUnderstand(run: UnderstandRun): UnderstandSummary {
  const tally = (side: "heidi" | "raw") => {
    const out: Record<Outcome, number> = { same: 0, partly: 0, wrong: 0, none: 0 };
    for (const r of run.results) out[r[side]] += 1;
    return out;
  };
  return { ranAt: run.ranAt, total: run.results.length, heidi: tally("heidi"), raw: tally("raw") };
}

export async function saveUnderstand(run: Run, result: UnderstandRun): Promise<void> {
  await run(`insert into understand_runs (ran_at, results) values ($1, $2) on conflict (ran_at) do nothing`, [
    result.ranAt,
    JSON.stringify(result.results),
  ]);
}

export async function lastUnderstandAt(run: Run): Promise<Date | null> {
  const [row] = await run(`select max(ran_at) as at from understand_runs`, []);
  return row?.at ? new Date(String(row.at)) : null;
}

/** The latest runs, newest first. */
export async function recentUnderstand(run: Run, limit = 5): Promise<UnderstandRun[]> {
  const rows = await run(`select ran_at, results from understand_runs order by ran_at desc limit $1`, [limit]);
  return rows.map((row) => ({
    ranAt: new Date(String(row.ran_at)).toISOString(),
    results: (typeof row.results === "string" ? JSON.parse(row.results) : row.results) as UnderstandResult[],
  }));
}
