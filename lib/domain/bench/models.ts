import { check } from "../../variety/check.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { foreignForms, scan } from "../../dialects/purity.ts";

/**
 * Which model is good at THIS course's language, measured, not believed.
 *
 * The chat benchmark (`bench.ts`) asks whether the chat answers. This asks
 * which model to put in front of a learner, on two tasks a model must do for
 * Heidi, both against the course's own lines (target beside its bridge):
 *
 *   write       bridge → target. Scored by chrF against our line, by the
 *               course's rule check (forms that are not this variety, or are
 *               the bridge language), and by the purity guard (another
 *               area's word, `lib/dialects/purity.ts`).
 *   understand  target → bridge. Scored by chrF against our bridge: the half
 *               that says whether a model can explain what somebody wrote.
 *
 * WHAT THE NUMBERS ARE NOT. chrF against one reference is agreement with our
 * line, not correctness: a fine answer worded differently scores lower. So
 * the report gives the rule check beside it, which needs no reference, and
 * says whether the references were reviewed by a native speaker.
 *
 * Pure: the caller hands it a function that asks one model.
 */

export type Pair = { id: string; target: string; bridge: string };
export type Task = "write" | "understand";

/** A fixed, spread sample: every k-th line, so a rerun asks the same lines. */
export function samplePairs(pairs: readonly Pair[], n: number): Pair[] {
  const usable = pairs.filter((p) => p.target.trim().split(/\s+/u).length >= 3);
  if (usable.length <= n) return [...usable];
  const step = usable.length / n;
  return Array.from({ length: n }, (_, i) => usable[Math.floor(i * step)]);
}

/**
 * chrF (Popović 2015): character n-gram F-score, n = 1..6, recall weighted
 * twice (β = 2), spaces removed. 0–100. Character-based on purpose: it needs
 * no tokenizer, so it scores Japanese as readily as Bernese.
 */
export function chrF(hypothesis: string, reference: string, maxN = 6, beta = 2): number {
  const strip = (s: string) => [...s.normalize("NFC").replace(/\s+/gu, "")];
  const h = strip(hypothesis);
  const r = strip(reference);
  if (h.length === 0 || r.length === 0) return 0;
  let precision = 0;
  let recall = 0;
  let orders = 0;
  for (let n = 1; n <= maxN; n++) {
    const grams = (chars: string[]) => {
      const m = new Map<string, number>();
      for (let i = 0; i + n <= chars.length; i++) {
        const g = chars.slice(i, i + n).join("");
        m.set(g, (m.get(g) ?? 0) + 1);
      }
      return m;
    };
    const hg = grams(h);
    const rg = grams(r);
    const hTotal = Math.max(0, h.length - n + 1);
    const rTotal = Math.max(0, r.length - n + 1);
    if (hTotal === 0 || rTotal === 0) continue;
    let match = 0;
    for (const [g, c] of hg) match += Math.min(c, rg.get(g) ?? 0);
    precision += match / hTotal;
    recall += match / rTotal;
    orders++;
  }
  if (orders === 0) return 0;
  const p = precision / orders;
  const rc = recall / orders;
  if (p + rc === 0) return 0;
  const b2 = beta * beta;
  return (100 * (1 + b2) * p * rc) / (b2 * p + rc);
}

export type Answer = { ok: true; text: string; ms: number } | { ok: false; error: string; ms: number };
export type Ask = (task: Task, pair: Pair) => Promise<Answer>;

export type Scored = {
  id: string;
  task: Task;
  ok: boolean;
  ms: number;
  output?: string;
  chrf?: number;
  /** write only: rule findings at the foreign threshold, and purity hits. */
  ruleFindings?: number;
  foreign?: number;
  /**
   * write only: words taken over from the bridge sentence that our line does
   * not have — «verheiratet» left standing where the line says «verhüratet».
   * The rule check cannot see these: it knows forms that are wrong, not
   * words that were never translated.
   */
  leaked?: string[];
  error?: string;
};

/** Words of the reply that are the bridge's and not the reference's (case-folded, 3+ letters). */
export function bridgeLeaks(text: string, pair: Pair): string[] {
  const words = (s: string) => s.toLocaleLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length >= 3);
  const bridge = new Set(words(pair.bridge));
  const target = new Set(words(pair.target));
  return [...new Set(words(text).filter((w) => bridge.has(w) && !target.has(w)))];
}

/** A reply with more than the line in it: a preface, quotes, a gloss. */
export function cleanReply(text: string): string {
  let t = text.trim();
  t = t.replace(/<think>[\s\S]*?<\/think>/giu, "").trim();
  const first = t.split(/\n+/u).find((line) => line.trim()) ?? "";
  return first.replace(/^["«„“']+|["»“”']+$/gu, "").trim();
}

export async function evaluate(pairs: readonly Pair[], ask: Ask, pack: VarietyPack, tasks: readonly Task[] = ["write", "understand"]): Promise<Scored[]> {
  const atlas = pack.family?.wordAtlas?.data;
  const foreign = atlas ? foreignForms(atlas, atlas.reference) : new Map();
  const kept = new Set((pack.family?.wordAtlas?.purity ?? []).map((e) => `${e.spoken} ${e.map}`));
  const out: Scored[] = [];
  for (const task of tasks) {
    for (const pair of pairs) {
      const answer = await ask(task, pair);
      if (!answer.ok) {
        out.push({ id: pair.id, task, ok: false, ms: answer.ms, error: answer.error });
        continue;
      }
      const text = cleanReply(answer.text);
      const row: Scored = { id: pair.id, task, ok: text.length > 0, ms: answer.ms, output: text };
      if (task === "write") {
        row.chrf = chrF(text, pair.target);
        row.ruleFindings = check(text, pack).findings.filter((f) => f.severity === "foreign" || f.severity === "unattested").length;
        row.leaked = bridgeLeaks(text, pair);
        row.foreign = scan([{ path: pair.id, text }], foreign).filter((h) => !h.foreign.some((f) => kept.has(`${h.spoken} ${f.map}`))).length;
      } else {
        row.chrf = chrF(text, pair.bridge);
      }
      out.push(row);
    }
  }
  return out;
}

export type ModelSummary = {
  model: string;
  answered: number;
  asked: number;
  writeChrf: number | null;
  understandChrf: number | null;
  /** write answers with no rule finding and no purity hit, of those answered. */
  writeClean: number | null;
  /** write answers that also left no bridge word untranslated (`leaked`). */
  writeNoLeak: number | null;
  medianMs: number | null;
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function summarize(model: string, rows: readonly Scored[]): ModelSummary {
  const ok = rows.filter((r) => r.ok);
  const write = ok.filter((r) => r.task === "write");
  const under = ok.filter((r) => r.task === "understand");
  const times = ok.map((r) => r.ms).sort((a, b) => a - b);
  return {
    model,
    answered: ok.length,
    asked: rows.length,
    writeChrf: mean(write.map((r) => r.chrf ?? 0)),
    understandChrf: mean(under.map((r) => r.chrf ?? 0)),
    writeClean: write.length ? write.filter((r) => (r.ruleFindings ?? 0) === 0 && (r.foreign ?? 0) === 0).length / write.length : null,
    writeNoLeak: write.length ? write.filter((r) => (r.ruleFindings ?? 0) === 0 && (r.foreign ?? 0) === 0 && (r.leaked ?? []).length === 0).length / write.length : null,
    medianMs: times.length ? times[Math.floor(times.length / 2)] : null,
  };
}
