import type { Run } from "../../db/run.ts";
import type { VarietyPack } from "../../variety/pack.ts";
import { decide, plan, type Outcome, type Plan, type Situation } from "./decide.ts";
import { FLAGS, type Flag, type Mediation } from "./mediate.ts";
import { readMessage, type Reading } from "./reading.ts";
import { RULE_FIELDS, parseRulebook, withRule, type Rulebook } from "./rulebook.ts";
import { cleanMessage } from "./service.ts";
import * as store from "./store.ts";

/**
 * The owner's side of the Stammtisch: changing the rulebook, trying a
 * message against it, deciding a report.
 */

export type SaveResult = { ok: true; rules: Rulebook } | { ok: false; invalid: string[] };

/**
 * Save a set of changed rules (`path → value`). All or nothing: one value a
 * field does not allow, and nothing is written, so the editor never half
 * saves.
 */
export async function saveRules(run: Run, course: string, changes: Record<string, unknown>, by: string, now: number): Promise<SaveResult> {
  let rules = parseRulebook(await store.readRules(run, course));
  const invalid: string[] = [];
  for (const [path, value] of Object.entries(changes)) {
    const next = withRule(rules, path, value);
    if (next) rules = next;
    else invalid.push(path);
  }
  if (invalid.length) return { ok: false, invalid };
  await store.saveRules(run, course, rules, by, now);
  return { ok: true, rules };
}

/** Back to the defaults: the stored row is written as the defaults, so the next read is theirs. */
export async function resetRules(run: Run, course: string, by: string, now: number): Promise<Rulebook> {
  const rules = parseRulebook(null);
  await store.saveRules(run, course, rules, by, now);
  return rules;
}

export type Trial = {
  /** The message as it would be stored. */
  text: string | null;
  reading: Reading | null;
  plan: Plan | null;
  outcome: Outcome | null;
};

/**
 * WHAT WOULD HAPPEN to a message under a rulebook, without a table, a model
 * or a row: the editor's «try it». The reading is the real gate's. What
 * Heidi would have answered is the owner's to choose (`flag`, and whether a
 * rendering came back), because that is exactly the part a rule decides
 * about, and a dry run that called a model would cost what a table costs.
 */
export function tryMessage(
  rules: Rulebook,
  pack: VarietyPack,
  given: { text?: unknown; flag?: unknown; mouth?: unknown; readersFiltered?: unknown; alone?: unknown; heidiDown?: unknown },
): Trial {
  const text = cleanMessage(given.text, rules);
  if (!text) return { text: null, reading: null, plan: null, outcome: null };
  const reading = readMessage(text, pack);
  const situation: Situation = {
    rules,
    reading,
    mouth: given.mouth !== false,
    alone: given.alone === true,
    filteredReaders: given.readersFiltered !== false && given.alone !== true,
    accepted: false,
  };
  const planned = plan(situation);
  if (planned.kind !== "ask") return { text, reading, plan: planned, outcome: planned.kind === "send" ? decide(situation, null, null, "…") : null };
  const flag: Flag = (FLAGS as readonly unknown[]).includes(given.flag) ? (given.flag as Flag) : "ok";
  const mediation: Mediation | null =
    given.heidiDown === true ? null : { flag, lang: reading.kind === "own" ? "variety" : "bridge", zh: planned.ask.render && flag === "ok" ? "«…»" : null };
  return { text, reading, plan: planned, outcome: decide(situation, planned.ask, mediation, "«…»") };
}

/** Whether every path names a rule. For the route, before it touches the database. */
export function knownPaths(changes: Record<string, unknown>): boolean {
  const paths = new Set(RULE_FIELDS.map((f) => f.path));
  return Object.keys(changes).every((path) => paths.has(path));
}

/**
 * Decide a report: dismiss it, or keep the reported person out for the
 * rulebook's hours. Returns false when there is no open report with that id.
 */
export async function decideReport(run: Run, rules: Rulebook, id: string, resolution: "dismissed" | "suspended", now: number): Promise<boolean> {
  const report = await store.resolveReport(run, id, resolution, now);
  if (!report) return false;
  if (resolution === "suspended") await store.suspend(run, report.reportedId, now + rules.safety.suspendHours * 60 * 60_000, now);
  return true;
}
