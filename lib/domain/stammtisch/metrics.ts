import type { Run } from "../../db/run.ts";

/**
 * WHAT THE STAMMTISCH IS STEERED BY.
 *
 * One number says whether it works, four say why it moves, four say what it
 * must not cost. Each has a target, so the back office can say "below" in a
 * word and name the rule to turn (`/manage/stammtisch`).
 *
 * THE NORTH STAR IS A CONVERSATION, NOT A VISIT. Heidi's own measure is how
 * much of a Zurich speaker somebody understands, not how much Heidi they
 * consumed (HEIDI.md §1), and a table somebody opened and left is
 * consumption. A GOOD TABLE is one where at least two PEOPLE each said at
 * least `GOOD_LINES` things: it needs somebody to have been there (liquidity),
 * to have answered (the match was worth something) and to have stayed
 * (it was fun). Heidi keeping one person company does not count.
 *
 * The drivers, in the order they fail:
 *
 *   matched      of the people who asked for a table, how many were sitting
 *                with another person within a minute. Below target: too few
 *                people at once. Nothing else can be fixed before this.
 *   own share    of what was said, how much was written in Zurich German by
 *                the person themselves. THE LEARNING NUMBER: it is what the
 *                whole feature is for, and the one a rule can quietly ruin
 *                (`auto` makes every table look fluent and teaches nothing).
 *   came back    of the people seated last week, how many were seated again
 *                this week.
 *   learned more of the people who asked for a table, how many had learned a
 *                new situation since they last did. "The more you learn, the
 *                more you can play" is working when playing sends people
 *                back to learn.
 *
 * The guardrails: flagged messages and reports (is it safe), held messages
 * (is Heidi answering), and the median wait.
 *
 * WHAT IS COUNTED FROM. `stammtisch_events`: a name, a detail from a closed
 * list, the account, the table, a number. Never a word anybody wrote. Kept
 * `EVENT_DAYS`, so last week is still there to compare with.
 */

/** Lines each of two people must have said for their table to count as a good one. */
export const GOOD_LINES = 4;

/** Seated with another person within this many seconds counts as matched. */
export const MATCHED_WITHIN_S = 60;

export const EVENT_DAYS = 90;

export const EVENTS = [
  "enter",
  "seated",
  "matched",
  "heidi",
  "said",
  "suggested",
  "flagged",
  "held",
  "refused",
  "muted",
  "split",
  "suspended",
  "report",
  "block",
  "goal",
  "left",
  "learned_more",
] as const;
export type EventName = (typeof EVENTS)[number];

export type EventRow = { name: EventName; detail?: string | null; actorId?: string | null; tableId?: string | null; n?: number | null };

const iso = (now: number) => new Date(now).toISOString();

export async function record(run: Run, event: EventRow, now: number): Promise<void> {
  await run(`INSERT INTO stammtisch_events (at, name, detail, actor_id, table_id, n) VALUES ($1, $2, $3, $4, $5, $6)`, [
    iso(now),
    event.name,
    event.detail ?? null,
    event.actorId ?? null,
    event.tableId ?? null,
    event.n ?? null,
  ]);
}

/** Recording is never worth failing a request for. */
export async function note(run: Run, event: EventRow, now: number): Promise<void> {
  await record(run, event, now).catch(() => undefined);
}

export async function sweepEvents(run: Run, now: number): Promise<void> {
  await run(`DELETE FROM stammtisch_events WHERE at < $1`, [iso(now - EVENT_DAYS * 24 * 60 * 60_000)]);
}

export type MetricId = "goodTables" | "matched" | "ownShare" | "cameBack" | "learnedMore" | "flagged" | "reports" | "held" | "wait";

export type MetricDef = {
  id: MetricId;
  role: "north-star" | "driver" | "guardrail";
  /** `count` a number, `share` 0..1, `per100` a rate, `seconds`. */
  unit: "count" | "share" | "per100" | "seconds";
  target: number;
  /** Which way is good. */
  better: "up" | "down";
  /** The rules that move it, as rulebook paths: where the back office points when it is off target. */
  levers: readonly string[];
};

export const METRICS: readonly MetricDef[] = [
  { id: "goodTables", role: "north-star", unit: "count", target: 25, better: "up", levers: ["tables.heidiAfterSeconds", "game.goal"] },
  { id: "matched", role: "driver", unit: "share", target: 0.5, better: "up", levers: ["tables.heidiAfterSeconds", "unlock.starterScenes", "unlock.groupAt"] },
  { id: "ownShare", role: "driver", unit: "share", target: 0.5, better: "up", levers: ["dialect.whenNot", "game.pointsOwn", "game.pointsHelped"] },
  { id: "cameBack", role: "driver", unit: "share", target: 0.3, better: "up", levers: ["game.goal", "game.goalBonus", "unlock.messagesBase"] },
  { id: "learnedMore", role: "driver", unit: "share", target: 0.2, better: "up", levers: ["unlock.messagesPerScene", "unlock.ownTopicAt", "unlock.groupAt"] },
  { id: "flagged", role: "guardrail", unit: "per100", target: 2, better: "down", levers: ["safety.splitAfter", "safety.suspendAfter"] },
  { id: "reports", role: "guardrail", unit: "per100", target: 2, better: "down", levers: ["safety.onFlag", "safety.allowUnfiltered"] },
  { id: "held", role: "guardrail", unit: "per100", target: 5, better: "down", levers: ["safety.whenUnchecked", "safety.screenUnfiltered"] },
  { id: "wait", role: "guardrail", unit: "seconds", target: 30, better: "down", levers: ["tables.heidiAfterSeconds"] },
];

/** Null where there is nothing to divide by: "no data yet" is not zero. */
export type MetricValues = Record<MetricId, number | null>;

export type Counts = {
  /** People who asked for a table; people who said something; tables somebody sat at. */
  entered: number;
  talked: number;
  tables: number;
  said: number;
};

const num = (value: unknown): number => Number(value ?? 0);
const ratio = (top: number, bottom: number): number | null => (bottom > 0 ? top / bottom : null);

/** Whether a value meets its target. Null (no data) meets nothing and fails nothing. */
export function onTarget(def: MetricDef, value: number | null): boolean | null {
  if (value === null) return null;
  return def.better === "up" ? value >= def.target : value <= def.target;
}

/** The numbers for [from, to). `before` is the window of the same length just before it, for "came back". */
export async function measure(run: Run, from: number, to: number): Promise<{ values: MetricValues; counts: Counts }> {
  const window = [iso(from), iso(to)] as const;
  const [row] = await run(
    `WITH e AS (SELECT * FROM stammtisch_events WHERE at >= $1 AND at < $2),
     lines AS (
       SELECT table_id, actor_id, count(*) AS c FROM e
       WHERE name = 'said' AND detail <> 'filtered' AND actor_id IS NOT NULL AND table_id IS NOT NULL
       GROUP BY table_id, actor_id
     ),
     good AS (SELECT table_id FROM lines WHERE c >= $3 GROUP BY table_id HAVING count(*) >= 2),
     prev AS (
       SELECT DISTINCT actor_id FROM stammtisch_events
       WHERE name = 'seated' AND at >= $4 AND at < $1 AND actor_id IS NOT NULL
     ),
     now_seated AS (SELECT DISTINCT actor_id FROM e WHERE name = 'seated' AND actor_id IS NOT NULL)
     SELECT
       (SELECT count(*) FROM good) AS good_tables,
       (SELECT count(*) FROM e WHERE name = 'enter') AS enters,
       (SELECT count(DISTINCT actor_id) FROM e WHERE name = 'enter') AS entered,
       (SELECT count(*) FROM e WHERE name = 'matched' AND n <= $5) AS matched_fast,
       (SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY n) FROM e WHERE name = 'matched') AS wait,
       (SELECT count(*) FROM e WHERE name = 'said') AS said,
       (SELECT count(*) FROM e WHERE name = 'said' AND detail <> 'filtered') AS delivered,
       (SELECT count(*) FROM e WHERE name = 'said' AND detail = 'own') AS own,
       (SELECT count(DISTINCT actor_id) FROM e WHERE name = 'said') AS talked,
       (SELECT count(*) FROM e WHERE name = 'flagged') AS flagged,
       (SELECT count(*) FROM e WHERE name = 'held') AS held,
       (SELECT count(*) FROM e WHERE name = 'report') AS reports,
       (SELECT count(DISTINCT table_id) FROM e WHERE name = 'seated') AS tables,
       (SELECT count(DISTINCT actor_id) FROM e WHERE name = 'learned_more') AS learned_more,
       (SELECT count(*) FROM prev) AS prev_people,
       (SELECT count(*) FROM prev p JOIN now_seated s ON s.actor_id = p.actor_id) AS came_back`,
    [window[0], window[1], GOOD_LINES, iso(from - (to - from)), MATCHED_WITHIN_S],
  );
  const said = num(row?.said);
  const held = num(row?.held);
  return {
    values: {
      goodTables: num(row?.good_tables),
      matched: ratio(num(row?.matched_fast), num(row?.enters)),
      ownShare: ratio(num(row?.own), num(row?.delivered)),
      cameBack: ratio(num(row?.came_back), num(row?.prev_people)),
      learnedMore: ratio(num(row?.learned_more), num(row?.entered)),
      flagged: said > 0 ? (num(row?.flagged) / said) * 100 : null,
      reports: num(row?.tables) > 0 ? (num(row?.reports) / num(row?.tables)) * 100 : null,
      held: said + held > 0 ? (held / (said + held)) * 100 : null,
      wait: row?.wait === null || row?.wait === undefined ? null : num(row.wait),
    },
    counts: { entered: num(row?.entered), talked: num(row?.talked), tables: num(row?.tables), said },
  };
}

export const WEEK_MS = 7 * 24 * 60 * 60_000;

/** The last seven days and the seven before them. */
export async function weekly(run: Run, now: number) {
  const [current, previous] = await Promise.all([measure(run, now - WEEK_MS, now), measure(run, now - 2 * WEEK_MS, now - WEEK_MS)]);
  return { current, previous };
}
