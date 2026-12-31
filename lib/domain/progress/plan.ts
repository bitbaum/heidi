import { lineKey } from "../practice/model.ts";
import { nextSituation, yoursOf, type NextProfile, type NextReason, type WarmupResult } from "../situations/next.ts";
import { followedLine, progressAcross, type SituationProgress } from "../situations/progress.ts";
import type { SceneOutline } from "../situations/scene.ts";
import { missedOften, readCourse, slipped, slippingWords, vocabularyOf, type Course, type CourseArea, type KnowledgeState, type Ledger, type NodeKind, type NodeReading } from "./knowledge.ts";
import type { Drill } from "./links.ts";

/**
 * «Was du kannst», as a plan: where the learner stands, and what to do next.
 *
 * Owner, 2026-12-03, on the knowledge map this replaces: "That so-called map
 * is just random dots thrown around … Redo it in a way that is actually
 * useful: where they are, where they are going, what they should learn."
 *
 * So the page answers three questions, in this order, and this module is all
 * three answers, computed from the record and nothing else:
 *
 * 1. WHAT NEXT (`next`, `also`): one step with its reason, and at most two
 *    others. The reason is a closed id plus the learner's own numbers; the
 *    dictionaries make it a sentence.
 * 2. WHERE YOU STAND (`areas`, `untouched`): per area, its lines (or
 *    questions, or words) that sit, that wobble and that were never asked,
 *    and how many of its situations were begun.
 * 3. INSIDE AN AREA (`AreaRow.items`): every situation, topic or group with a
 *    status word and the one action that fits it, in the order to do them.
 *
 * Pure: the page and the personal page's card both call `planOf`, so the two
 * can never disagree about what comes next.
 *
 * NOTHING INVENTED. No popularity, no estimate of minutes, no percentage of
 * the person (§8). Where a new learner starts is the existing recommendation
 * (`nextSituation`): their own situations, else the course's first.
 */

/** The four words a row says about itself. */
export type Status = "sits" | "shaky" | "started" | "new";

export const STATUS_OF: Record<KnowledgeState, Status> = { mastered: "sits", solid: "sits", weak: "shaky", started: "started", new: "new" };

/**
 * What a bar is made of: lines of a situation, questions of a grammar topic,
 * words of a group. `sits` were followed and hold; `shaky` were missed too
 * often or slipped since; `open` were never asked.
 */
export type Tally = { sits: number; shaky: number; open: number };

const NONE: Tally = { sits: 0, shaky: 0, open: 0 };

export const sizeOf = (t: Tally): number => t.sits + t.shaky + t.open;

const add = (a: Tally, b: Tally): Tally => ({ sits: a.sits + b.sits, shaky: a.shaky + b.shaky, open: a.open + b.open });

/**
 * What a tap does. `run` is the guided run of a situation (`runPath`):
 * «Starten». `practise` is a sitting on the scope: «Üben». `nail` is the same
 * sitting until it holds (`goal=nail`): «Bis es sitzt».
 */
export type Action = { kind: "run"; scene: string } | { kind: "practise"; drill: Drill } | { kind: "nail"; drill: Drill };

export type Item = {
  /** `scene:apero`. */
  id: string;
  kind: NodeKind;
  ref: string;
  area: string;
  status: Status;
  tally: Tally;
  /** Followed lines of a situation that are due again: «Üben» rather than nothing. */
  due: number;
  action: Action;
};

export type AreaRow = {
  id: string;
  kind: CourseArea["kind"];
  tally: Tally;
  /** Situations, topics or groups begun, of how many. */
  started: number;
  of: number;
  /** The learner's own area: the one most of their situations are in. */
  home: boolean;
  /** In the order to do them (`itemOrder`). */
  items: Item[];
};

/**
 * Why a step is the one. `situation` carries `nextSituation`'s own reason —
 * the same one the list of situations marks — with `first` for a learner who
 * has done nothing and told nothing: the course's first situation.
 */
export type Why =
  | { kind: "shaky"; ref: string; lines: number }
  | { kind: "situation"; ref: string; reason: NextReason | "first"; done: number; of: number; due: number; area: string }
  | { kind: "topic"; ref: string; missed: number }
  | { kind: "words"; words: string[] };

export type Step = { why: Why; action: Action };

export type Plan = {
  /** Nothing answered yet: the page says what it will show, and where to begin. */
  fresh: boolean;
  next: Step | null;
  /** At most `ALSO_MAX` quieter alternatives, none about the same thing as `next`. */
  also: Step[];
  /** The areas begun, the learner's own first, in the course's order after it. */
  areas: AreaRow[];
  /** Areas with nothing begun: one line on the page, open on request. */
  untouched: AreaRow[];
};

export const ALSO_MAX = 2;

/**
 * Wobbling lines that put a situation before everything else. One missed
 * line is the ordinary state of a situation being learned — a first wrong
 * answer marks it — and a page that answered every first miss with «Bis es
 * sitzt» would never let anybody finish a run. Two is a pattern.
 */
export const SHAKY_FIRST = 2;

/** One situation, line by line: followed and holding, missed or slipped, never asked. */
export function sceneTally(outline: SceneOutline, ledger: Ledger, at: number): Tally {
  const out = { ...NONE };
  for (const { line, ids } of outline.askable) {
    const trace = ledger.model.lines[lineKey(outline.id, line)];
    const cards = ids.map((id) => ledger.memory[id]).filter((c) => c !== undefined);
    if ((!trace || trace.asked === 0) && cards.length === 0) out.open += 1;
    else if (!followedLine(trace) || cards.some((card) => slipped(card, at))) out.shaky += 1;
    else out.sits += 1;
  }
  return out;
}

function topicTally(ids: readonly string[], ledger: Ledger, at: number): Tally {
  const out = { ...NONE };
  for (const id of ids) {
    const card = ledger.memory[id];
    if (!card) out.open += 1;
    else if (slipped(card, at)) out.shaky += 1;
    else out.sits += 1;
  }
  return out;
}

function groupTally(words: readonly string[], ledger: Ledger): Tally {
  const out = { ...NONE };
  for (const word of words) {
    const trace = ledger.model.words[word];
    if (!trace || trace.asked === 0) out.open += 1;
    else if (missedOften(trace)) out.shaky += 1;
    else out.sits += 1;
  }
  return out;
}

/** The action that fits a row: what wobbles until it sits, what is new from its start, the rest a round. */
export function actionOf(kind: NodeKind, ref: string, status: Status): Action {
  const drill = { key: kind, id: ref } as const;
  if (status === "shaky") return { kind: "nail", drill };
  if (status === "new" && kind === "scene") return { kind: "run", scene: ref };
  return { kind: "practise", drill };
}

const RANK: Record<Status, number> = { shaky: 0, started: 1, new: 3, sits: 4 };

/**
 * What to do next, first: what wobbles (the most wobbling first), what was
 * begun, what sits but is due again, what is new (in the course's order), and
 * what sits last. Stable, so equal rows keep the course's order.
 */
export function itemOrder(a: Item, b: Item): number {
  const rank = (i: Item) => (i.status === "sits" && i.due > 0 ? 2 : RANK[i.status]);
  return rank(a) - rank(b) || (a.status === "shaky" ? b.tally.shaky - a.tally.shaky : 0);
}

/** The area most of the learner's own situations are in; the first such in the course's order on a tie. */
export function homeOf(yours: readonly string[], progress: readonly SituationProgress[]): string | null {
  const count = new Map<string, number>();
  const byId = new Map(progress.map((p) => [p.scene, p.domain]));
  for (const id of yours) {
    const domain = byId.get(id);
    if (domain) count.set(domain, (count.get(domain) ?? 0) + 1);
  }
  let best: string | null = null;
  for (const p of progress) {
    const n = count.get(p.domain) ?? 0;
    if (n > 0 && (best === null || n > count.get(best)!)) best = p.domain;
  }
  return best;
}

export type PlanInput = {
  course: Course;
  outlines: readonly SceneOutline[];
  ledger: Ledger;
  profile: NextProfile | null;
  warmup: WarmupResult | null;
  now: Date;
};

export function planOf({ course, outlines, ledger, profile, warmup, now }: PlanInput): Plan {
  const at = now.getTime();
  const readings = readCourse(course, outlines, ledger, now);
  const byNode = new Map(readings.map((r) => [r.id, r]));
  const outlineOf = new Map(outlines.map((o) => [o.id, o]));
  const levelOfNode = new Map(course.nodes.map((n) => [n.id, n.level]));
  const progress = progressAcross(
    course.nodes.flatMap((n) => (n.kind === "scene" && outlineOf.has(n.ref) ? [outlineOf.get(n.ref)!] : [])),
    ledger,
    now,
  );
  const progressOf = new Map(progress.map((p) => [p.scene, p]));
  const yours = yoursOf(profile, progress).ids;
  const mine = new Set(yours);
  const home = homeOf(yours, progress);
  const slipping = slippingWords(ledger.model, vocabularyOf(course));

  // Every row, read once.
  const items: Item[] = course.nodes.map((node) => {
    const reading = byNode.get(node.id) as NodeReading;
    const outline = node.kind === "scene" ? outlineOf.get(node.ref) : undefined;
    const tally =
      node.kind === "scene"
        ? outline
          ? sceneTally(outline, ledger, at)
          : NONE
        : node.kind === "topic"
          ? topicTally(node.ids ?? [], ledger, at)
          : groupTally(node.words ?? [], ledger);
    const status = STATUS_OF[reading.state];
    const due = node.kind === "scene" ? (progressOf.get(node.ref)?.due ?? 0) : 0;
    return { id: node.id, kind: node.kind, ref: node.ref, area: node.area, status, tally, due, action: actionOf(node.kind, node.ref, status) };
  });

  const rows: AreaRow[] = course.areas.map((area) => {
    const own = items.filter((i) => i.area === area.id);
    return {
      id: area.id,
      kind: area.kind,
      tally: own.reduce((sum, i) => add(sum, i.tally), NONE),
      started: own.filter((i) => i.status !== "new").length,
      of: own.length,
      home: area.id === home,
      items: [...own].sort(itemOrder),
    };
  });
  const begun = (r: AreaRow) => r.started > 0 || r.home;
  const areas = [...rows.filter((r) => r.home), ...rows.filter((r) => begun(r) && !r.home)];
  const untouched = rows.filter((r) => !begun(r));

  const fresh = readings.every((r) => r.state === "new") && slipping.length === 0;

  // The candidates, in the order they serve: a situation that wobbles in two
  // lines or more (the learner's own first, then their area, then the most
  // wobbling); the recommendation every situation screen gives; the grammar
  // topic missed most; the words that keep slipping; then a situation with
  // one wobbling line, and the situations due again.
  const scenes = items.filter((i) => i.kind === "scene");
  const shaky = scenes
    .filter((i) => i.status === "shaky")
    .sort(
      (a, b) =>
        Number(mine.has(b.ref)) - Number(mine.has(a.ref)) ||
        Number(b.area === home) - Number(a.area === home) ||
        b.tally.shaky - a.tally.shaky,
    );
  const nail = (i: Item): Step => ({ why: { kind: "shaky", ref: i.ref, lines: i.tally.shaky }, action: { kind: "nail", drill: { key: "scene", id: i.ref } } });

  const candidates: Step[] = [];
  for (const i of shaky.filter((s) => s.tally.shaky >= SHAKY_FIRST)) candidates.push(nail(i));

  // The recommendation, and the one after it: when the first is the situation
  // that wobbles (already offered above), the second is still a real step.
  const next = nextSituation(profile, progress, warmup);
  const after = next ? nextSituation(profile, progress, warmup, { after: next.scene }) : null;
  for (const n of [next, after]) {
    if (!n) continue;
    const p = progressOf.get(n.scene)!;
    // "Beside your situations" is only true of a learner who has some.
    const why = n.why === "domain" && yours.length === 0 ? "any" : n.why;
    const reason: NextReason | "first" = fresh && why === "any" && n === next ? "first" : why;
    candidates.push({
      why: { kind: "situation", ref: n.scene, reason, done: p.followed, of: p.total, due: p.due, area: p.domain },
      action: n.state === "new" ? { kind: "run", scene: n.scene } : { kind: "practise", drill: { key: "scene", id: n.scene } },
    });
  }

  // The topic: by the learner model's own trace, so a page sent the question
  // ids and a card sent none name the same one.
  const topic = course.nodes
    .filter((n) => n.kind === "topic" && missedOften(ledger.model.topics[n.ref]))
    .map((n) => ({ ref: n.ref, missed: ledger.model.topics[n.ref]!.missed }))
    .sort((a, b) => b.missed - a.missed)[0];
  if (topic) candidates.push({ why: { kind: "topic", ref: topic.ref, missed: topic.missed }, action: { kind: "nail", drill: { key: "topic", id: topic.ref } } });
  if (slipping.length > 0) candidates.push({ why: { kind: "words", words: slipping }, action: { kind: "nail", drill: { key: "words", words: slipping } } });

  for (const i of shaky.filter((s) => s.tally.shaky < SHAKY_FIRST)) candidates.push(nail(i));
  for (const p of progress.filter((p) => p.state === "due"))
    candidates.push({
      why: { kind: "situation", ref: p.scene, reason: "due", done: p.followed, of: p.total, due: p.due, area: p.domain },
      action: { kind: "practise", drill: { key: "scene", id: p.scene } },
    });

  // One step per thing: the same situation is never offered twice.
  const seen = new Set<string>();
  const steps = candidates.filter((step) => {
    const key = step.why.kind === "words" ? "words" : step.why.kind === "topic" ? `topic:${step.why.ref}` : `scene:${step.why.ref}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Inside each area, the learner's own new situations before the others, and
  // the row the next step is about first of all: the page and its first
  // button point at the same place.
  const first = steps[0] ? (steps[0].why.kind === "words" ? null : `${steps[0].why.kind === "topic" ? "topic" : "scene"}:${steps[0].why.ref}`) : null;
  for (const row of rows) {
    const untried = row.items.filter((i) => i.status === "new");
    const own = [...untried.filter((i) => mine.has(i.ref)), ...untried.filter((i) => !mine.has(i.ref))];
    let k = 0;
    // What the learner said they are past comes after what is still ahead of them.
    const start = profile?.start ?? 1;
    const past = (i: Item) => (levelOfNode.get(i.id) ?? start) < start;
    const ahead = [...own.filter((i) => !past(i)), ...own.filter(past)];
    row.items = row.items.map((i) => (i.status === "new" ? ahead[k++]! : i));
    const at = row.items.findIndex((i) => i.id === first);
    if (at > 0) row.items.unshift(...row.items.splice(at, 1));
  }

  return { fresh, next: steps[0] ?? null, also: steps.slice(1, 1 + ALSO_MAX), areas, untouched };
}
