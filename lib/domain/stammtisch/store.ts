import type { Run } from "../../db/run.ts";
import { isAdult, latestAdultBorn } from "../exchange/age.ts";
import type { Treatment } from "./decide.ts";
import type { Flag } from "./mediate.ts";
import type { Kind } from "./table.ts";
import { NOT_SHARED, shareOf, type Candidate, type Share } from "./match.ts";
import { MODERATION_RETENTION_MS } from "../exchange/moderation.ts";

/**
 * Where the Stammtisch is kept: every statement, and nothing that decides.
 *
 * Every function takes a `Run` (`lib/db/run.ts`) and is given `now`, so the
 * tests run these very statements against an in-process Postgres built from
 * the migrations, and no statement reads a clock of its own.
 *
 * THE POLL IS ONE ROW (`readTable`), like a live round's: a phone that has
 * the table's `version` is answered from it alone. The version moves when a
 * line is said, somebody sits down or leaves, or a filter changes.
 *
 * EXPIRY AT ACCESS. A table idle past the rulebook's minutes reads as gone,
 * and `sweep` (run when somebody asks for a table) deletes every such table
 * with its seats and its messages. No timer, no job.
 */

const ms = (value: unknown): number => (value instanceof Date ? value.getTime() : new Date(String(value)).getTime());
const msOrNull = (value: unknown): number | null => (value === null || value === undefined ? null : ms(value));
const iso = (now: number) => new Date(now).toISOString();

// -------------------------------------------------------------------- people

export type Person = {
  actorId: string;
  adultAt: number | null;
  /** The date of birth given with the statement (X01), as for the exchange; null on a row from before it was asked. */
  born: string | null;
  strikes: number;
  strikesAt: number | null;
  suspendedUntil: number | null;
  learned: number;
  day: string | null;
  used: number;
  tables: number;
  goals: number;
  own: number;
  helped: number;
};

const NOBODY = { adultAt: null, born: null, strikes: 0, strikesAt: null, suspendedUntil: null, learned: 0, day: null, used: 0, tables: 0, goals: 0, own: 0, helped: 0 };

/** The person's row, or what somebody who has never been here looks like. Reads only. */
export async function person(run: Run, actorId: string): Promise<Person> {
  const [row] = await run(`SELECT * FROM stammtisch_people WHERE actor_id = $1`, [actorId]);
  if (!row) return { actorId, ...NOBODY };
  return {
    actorId,
    adultAt: msOrNull(row.adult_at),
    born: typeof row.born === "string" ? row.born : null,
    strikes: Number(row.strikes),
    strikesAt: msOrNull(row.strikes_at),
    suspendedUntil: msOrNull(row.suspended_until),
    learned: Number(row.learned),
    day: row.day === null ? null : String(row.day),
    used: Number(row.used),
    tables: Number(row.tables),
    goals: Number(row.goals),
    own: Number(row.own),
    helped: Number(row.helped),
  };
}

/**
 * THE AGE GATE (X01), the exchange's (`exchange/age.ts`): a date of birth that
 * is 18 or older and the statement. Asked again on every seat through
 * `adultNow`, so a row from before the date was asked must give it once.
 */
export async function confirmAdult(run: Run, actorId: string, born: string, now: number): Promise<void> {
  await run(
    `INSERT INTO stammtisch_people (actor_id, adult_at, born, updated_at) VALUES ($1, $2, $3, $2)
     ON CONFLICT (actor_id) DO UPDATE SET adult_at = COALESCE(stammtisch_people.adult_at, $2), born = $3, updated_at = $2`,
    [actorId, iso(now), born],
  );
}

/** May this person sit with strangers now: the statement given AND a date of birth that is 18 or older today. */
export function adultNow(p: Pick<Person, "adultAt" | "born">, now: number): boolean {
  return p.adultAt !== null && isAdult(p.born, now);
}

/** Write down how many situations the person can follow now. Returns what was written down before. */
export async function setLearned(run: Run, actorId: string, learned: number, now: number): Promise<number> {
  const [row] = await run(
    `WITH before AS (SELECT learned FROM stammtisch_people WHERE actor_id = $1),
     up AS (
       INSERT INTO stammtisch_people (actor_id, learned, updated_at) VALUES ($1, $2, $3)
       ON CONFLICT (actor_id) DO UPDATE SET learned = $2, updated_at = $3
     )
     SELECT COALESCE((SELECT learned FROM before), 0) AS learned`,
    [actorId, learned, iso(now)],
  );
  return Number(row?.learned ?? 0);
}

/**
 * Count one message against the person's day, if the day has room. One
 * statement, so two tabs sending at once cannot both take the last one.
 */
export async function useMessage(run: Run, actorId: string, day: string, perDay: number, now: number): Promise<boolean> {
  const rows = await run(
    `INSERT INTO stammtisch_people (actor_id, day, used, updated_at) VALUES ($1, $2, 1, $4)
     ON CONFLICT (actor_id) DO UPDATE
       SET used = CASE WHEN stammtisch_people.day = $2 THEN stammtisch_people.used + 1 ELSE 1 END, day = $2, updated_at = $4
       WHERE stammtisch_people.day IS DISTINCT FROM $2 OR stammtisch_people.used < $3
     RETURNING used`,
    [actorId, day, perDay, iso(now)],
  );
  return rows.length === 1 && perDay > 0;
}

/** Give back the message `useMessage` took, when Heidi could not read the line and nothing was sent. */
export async function refundMessage(run: Run, actorId: string, day: string, now: number): Promise<void> {
  await run(`UPDATE stammtisch_people SET used = GREATEST(used - 1, 0), updated_at = $3 WHERE actor_id = $1 AND day = $2`, [actorId, day, iso(now)]);
}

/** Whether either of the two has blocked the other. */
export async function blockedBetween(run: Run, a: string, b: string): Promise<boolean> {
  const rows = await run(`SELECT 1 FROM stammtisch_blocks WHERE (actor_id = $1 AND blocked_id = $2) OR (actor_id = $2 AND blocked_id = $1) LIMIT 1`, [a, b]);
  return rows.length > 0;
}

/** Whether somebody sitting at the table (or moved away at it) has blocked, or been blocked by, this person. */
export async function blockedAtTable(run: Run, tableId: string, actorId: string): Promise<boolean> {
  const rows = await run(
    `SELECT 1 FROM stammtisch_seats s JOIN stammtisch_blocks b
       ON (b.actor_id = $2 AND b.blocked_id = s.actor_id) OR (b.actor_id = s.actor_id AND b.blocked_id = $2)
     WHERE s.table_id = $1 AND s.left_at IS NULL AND s.actor_id <> $2 LIMIT 1`,
    [tableId, actorId],
  );
  return rows.length > 0;
}

/** One more flagged message this week. Returns the week's count, this one included. */
export async function addStrike(run: Run, actorId: string, now: number, windowMs: number): Promise<number> {
  const [row] = await run(
    `INSERT INTO stammtisch_people (actor_id, strikes, strikes_at, updated_at) VALUES ($1, 1, $2, $2)
     ON CONFLICT (actor_id) DO UPDATE
       SET strikes = CASE WHEN stammtisch_people.strikes_at IS NULL OR stammtisch_people.strikes_at < $3 THEN 1 ELSE stammtisch_people.strikes + 1 END,
           strikes_at = CASE WHEN stammtisch_people.strikes_at IS NULL OR stammtisch_people.strikes_at < $3 THEN $2::timestamptz ELSE stammtisch_people.strikes_at END,
           updated_at = $2
     RETURNING strikes`,
    [actorId, iso(now), iso(now - windowMs)],
  );
  return Number(row?.strikes ?? 1);
}

export async function suspend(run: Run, actorId: string, until: number, now: number): Promise<void> {
  await run(
    `INSERT INTO stammtisch_people (actor_id, suspended_until, updated_at) VALUES ($1, $2, $3)
     ON CONFLICT (actor_id) DO UPDATE SET suspended_until = $2, strikes = 0, strikes_at = NULL, updated_at = $3`,
    [actorId, iso(until), iso(now)],
  );
}

export async function addTotals(run: Run, actorId: string, add: { tables?: number; goals?: number; own?: number; helped?: number }, now: number): Promise<void> {
  await run(
    `INSERT INTO stammtisch_people (actor_id, tables, goals, own, helped, updated_at) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (actor_id) DO UPDATE SET tables = stammtisch_people.tables + $2, goals = stammtisch_people.goals + $3,
       own = stammtisch_people.own + $4, helped = stammtisch_people.helped + $5, updated_at = $6`,
    [actorId, add.tables ?? 0, add.goals ?? 0, add.own ?? 0, add.helped ?? 0, iso(now)],
  );
}

// ------------------------------------------------------------- suggestions

/**
 * What a person shares for suggestions (`match.ts`), written as given: on
 * with interests, level and handle, or off with all three emptied. Creates
 * the row if this person has never opened the Stammtisch.
 */
export async function setShare(run: Run, actorId: string, share: Share, now: number): Promise<void> {
  await run(
    `INSERT INTO stammtisch_people (actor_id, meet, interests, level, handle, updated_at) VALUES ($1, $2, $3::jsonb, $4, $5, $6)
     ON CONFLICT (actor_id) DO UPDATE SET meet = $2, interests = $3::jsonb, level = $4, handle = $5, updated_at = $6`,
    [actorId, share.meet, JSON.stringify(share.meet ? share.interests : []), share.meet ? share.level : null, share.meet ? share.handle : null, iso(now)],
  );
}

/** What this person shares now; off for somebody without a row. */
export async function shareOfPerson(run: Run, actorId: string): Promise<Share> {
  const [row] = await run(`SELECT meet, interests, level, handle FROM stammtisch_people WHERE actor_id = $1`, [actorId]);
  return row ? shareOf(row.meet === true, { interests: row.interests, level: row.level === null ? null : Number(row.level), handle: row.handle }) : NOT_SHARED;
}

/**
 * The people who switched suggestions on, for this person: never themselves,
 * never somebody either of them blocked, never somebody suspended or who has
 * not confirmed they are an adult. With the open table of this course each
 * sits at now (seen within `awayMs`), if any. Reads nothing else of a person.
 */
export async function meetPeople(run: Run, ask: { actorId: string; course: string; now: number; awayMs: number; limit?: number }): Promise<Candidate[]> {
  const rows = await run(
    `SELECT p.actor_id, p.interests, p.level, p.handle,
       (SELECT s.table_id FROM stammtisch_seats s JOIN stammtisch_tables t ON t.id = s.table_id
         WHERE s.actor_id = p.actor_id AND s.left_at IS NULL AND s.seen_at >= $3 AND t.open AND t.course = $2
         ORDER BY s.seen_at DESC LIMIT 1) AS table_id
     FROM stammtisch_people p
     WHERE p.meet AND p.actor_id <> $1 AND p.adult_at IS NOT NULL AND p.born IS NOT NULL AND p.born <= $6
       AND (p.suspended_until IS NULL OR p.suspended_until <= $4)
       AND NOT EXISTS (SELECT 1 FROM stammtisch_blocks b WHERE (b.actor_id = $1 AND b.blocked_id = p.actor_id) OR (b.actor_id = p.actor_id AND b.blocked_id = $1))
     ORDER BY p.updated_at DESC
     LIMIT $5`,
    [ask.actorId, ask.course, iso(ask.now - ask.awayMs), iso(ask.now), ask.limit ?? 200, latestAdultBorn(ask.now)],
  );
  return rows.map((row) => ({
    actorId: String(row.actor_id),
    ...shareOf(true, { interests: row.interests, level: row.level === null ? null : Number(row.level), handle: row.handle }),
    tableId: row.table_id === null || row.table_id === undefined ? null : String(row.table_id),
  }));
}

// -------------------------------------------------------------------- tables

export type StoredTable = {
  id: string;
  course: string;
  kind: Kind;
  seats: number;
  open: boolean;
  topic: unknown;
  heidi: boolean;
  meter: number;
  version: number;
  lastSeq: number;
  createdAt: number;
  touchedAt: number;
};

export type Seat = {
  actorId: string;
  n: number;
  name: string;
  mouth: boolean;
  ears: boolean;
  shadowSeq: number | null;
  flagged: number;
  misses: number;
  mutedUntil: number | null;
  own: number;
  helped: number;
  points: number;
  joinedAt: number;
  seenAt: number;
  leftAt: number | null;
};

/** Delete every table nobody has touched for `idleMs`, with its seats and messages. */
export async function sweep(run: Run, now: number, idleMs: number): Promise<void> {
  await run(`DELETE FROM stammtisch_tables WHERE touched_at < $1`, [iso(now - idleMs)]);
}

export async function createTable(
  run: Run,
  table: { id: string; course: string; kind: Kind; seats: number; open: boolean; topic: unknown },
  now: number,
): Promise<void> {
  await run(
    `INSERT INTO stammtisch_tables (id, course, kind, seats, open, topic, created_at, touched_at) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, $7)`,
    [table.id, table.course, table.kind, table.seats, table.open, JSON.stringify(table.topic), iso(now)],
  );
}

/** THE POLL'S ONE READ. Null when there is no such table, or it has been idle too long. */
export async function readTable(run: Run, id: string, now: number, idleMs: number): Promise<StoredTable | null> {
  const [row] = await run(`SELECT * FROM stammtisch_tables WHERE id = $1`, [id]);
  if (!row) return null;
  const touchedAt = ms(row.touched_at);
  if (now - touchedAt > idleMs) return null;
  return {
    id: String(row.id),
    course: String(row.course),
    kind: row.kind === "group" ? "group" : "pair",
    seats: Number(row.seats),
    open: Boolean(row.open),
    topic: row.topic,
    heidi: Boolean(row.heidi),
    meter: Number(row.meter),
    version: Number(row.version),
    lastSeq: Number(row.last_seq),
    createdAt: ms(row.created_at),
    touchedAt,
  };
}

const seatOf = (row: Record<string, unknown>): Seat => ({
  actorId: String(row.actor_id),
  n: Number(row.n),
  name: String(row.name),
  mouth: Boolean(row.mouth),
  ears: Boolean(row.ears),
  shadowSeq: row.shadow_seq === null || row.shadow_seq === undefined ? null : Number(row.shadow_seq),
  flagged: Number(row.flagged),
  misses: Number(row.misses),
  mutedUntil: msOrNull(row.muted_until),
  own: Number(row.own),
  helped: Number(row.helped),
  points: Number(row.points),
  joinedAt: ms(row.joined_at),
  seenAt: ms(row.seen_at),
  leftAt: msOrNull(row.left_at),
});

/** Everybody who has sat at the table, in seat order, those who left included. */
export async function seatsOf(run: Run, tableId: string): Promise<Seat[]> {
  return (await run(`SELECT * FROM stammtisch_seats WHERE table_id = $1 ORDER BY n`, [tableId])).map(seatOf);
}

export type SitOutcome = { ok: true; n: number; back: boolean } | { ok: false; reason: "full" | "gone" };

/**
 * Sit down, or come back to a seat. One statement: the seat is taken only
 * while there is one free (people who left do not hold theirs), so two
 * people tapping at once cannot both get the last chair. The table's version
 * moves, so the others see the name.
 */
async function sitOnce(run: Run, tableId: string, actorId: string, name: string, now: number): Promise<SitOutcome> {
  const [row] = await run(
    `WITH t AS (SELECT id, seats FROM stammtisch_tables WHERE id = $1),
     mine AS (SELECT n FROM stammtisch_seats WHERE table_id = $1 AND actor_id = $2),
     taken AS (SELECT count(*) AS c FROM stammtisch_seats WHERE table_id = $1 AND left_at IS NULL AND actor_id <> $2),
     up AS (
       INSERT INTO stammtisch_seats (table_id, actor_id, n, name, joined_at, seen_at)
       SELECT $1, $2, COALESCE((SELECT max(n) FROM stammtisch_seats WHERE table_id = $1), 0) + 1, $3, $4, $4
       FROM t WHERE (SELECT c FROM taken) < t.seats
       ON CONFLICT (table_id, actor_id) DO UPDATE SET left_at = NULL, seen_at = $4, name = $3
       RETURNING n
     ),
     bump AS (UPDATE stammtisch_tables SET version = version + 1, touched_at = $4 WHERE id = $1 AND EXISTS (SELECT 1 FROM up))
     SELECT (SELECT n FROM up) AS n, (SELECT n FROM mine) AS before, (SELECT count(*) FROM t) AS found`,
    [tableId, actorId, name, iso(now)],
  );
  if (Number(row?.found ?? 0) === 0) return { ok: false, reason: "gone" };
  if (row?.n === null || row?.n === undefined) return { ok: false, reason: "full" };
  return { ok: true, n: Number(row.n), back: row.before !== null && row.before !== undefined };
}

/** Postgres' «unique_violation»: two people took seat n at the same instant. */
const isSeatRace = (error: unknown) => (error as { code?: string } | null)?.code === "23505" || /stammtisch_seats_table_n_idx|duplicate key/i.test(String((error as Error | null)?.message ?? ""));

/**
 * `sitOnce`, asked again when it lost a race for the same seat number.
 *
 * One statement cannot see a seat another statement is inserting at that
 * moment, so two phones tapping together both pick the same number; the unique
 * index lets one win and this asks the loser again, now seeing the winner, so
 * the loser gets the next number or learns the table is full.
 */
export async function sit(run: Run, tableId: string, actorId: string, name: string, now: number): Promise<SitOutcome> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await sitOnce(run, tableId, actorId, name, now);
    } catch (error) {
      if (!isSeatRace(error) || attempt >= 4) throw error;
    }
  }
}

export async function leave(run: Run, tableId: string, actorId: string, now: number): Promise<boolean> {
  const rows = await run(
    `WITH gone AS (UPDATE stammtisch_seats SET left_at = $3 WHERE table_id = $1 AND actor_id = $2 AND left_at IS NULL RETURNING n)
     UPDATE stammtisch_tables SET version = version + 1 WHERE id = $1 AND EXISTS (SELECT 1 FROM gone) RETURNING id`,
    [tableId, actorId, iso(now)],
  );
  return rows.length === 1;
}

/** Write down that somebody is still here, at most every `every` ms. Says whether it wrote. */
export async function seen(run: Run, tableId: string, actorId: string, now: number, every: number): Promise<boolean> {
  const rows = await run(
    `WITH s AS (UPDATE stammtisch_seats SET seen_at = $3 WHERE table_id = $1 AND actor_id = $2 AND left_at IS NULL AND seen_at < $4 RETURNING n)
     UPDATE stammtisch_tables SET touched_at = $3 WHERE id = $1 AND EXISTS (SELECT 1 FROM s) RETURNING id`,
    [tableId, actorId, iso(now), iso(now - every)],
  );
  return rows.length === 1;
}

/** The table this person is sitting at now, if any: the newest one that is not idle. */
export async function currentTable(run: Run, actorId: string, now: number, idleMs: number): Promise<string | null> {
  const [row] = await run(
    `SELECT t.id FROM stammtisch_seats s JOIN stammtisch_tables t ON t.id = s.table_id
     WHERE s.actor_id = $1 AND s.left_at IS NULL AND t.touched_at >= $2 ORDER BY s.joined_at DESC LIMIT 1`,
    [actorId, iso(now - idleMs)],
  );
  return row ? String(row.id) : null;
}

/**
 * Open tables this person could be seated at, best first.
 *
 * A table qualifies while it has a free chair, somebody at it has been seen
 * lately (nobody is seated with a person who walked away), nobody at it was
 * moved away from the others, this person has never sat there, and neither
 * they nor anybody at it has blocked the other. A table about the scene they
 * named comes first, then the one waiting longest.
 */
export async function openTables(
  run: Run,
  ask: { course: string; kind: Kind; actorId: string; scene: string | null; now: number; awayMs: number; idleMs: number },
): Promise<string[]> {
  const rows = await run(
    `SELECT t.id FROM stammtisch_tables t
     WHERE t.open AND t.course = $1 AND t.kind = $2 AND t.touched_at >= $6
       AND (SELECT count(*) FROM stammtisch_seats s WHERE s.table_id = t.id AND s.left_at IS NULL) < t.seats
       AND EXISTS (SELECT 1 FROM stammtisch_seats s WHERE s.table_id = t.id AND s.left_at IS NULL AND s.seen_at >= $5)
       AND NOT EXISTS (SELECT 1 FROM stammtisch_seats s WHERE s.table_id = t.id AND (s.actor_id = $3 OR s.shadow_seq IS NOT NULL))
       AND NOT EXISTS (
         SELECT 1 FROM stammtisch_seats s JOIN stammtisch_blocks b
           ON (b.actor_id = $3 AND b.blocked_id = s.actor_id) OR (b.actor_id = s.actor_id AND b.blocked_id = $3)
         WHERE s.table_id = t.id
       )
     ORDER BY (CASE WHEN $4::text IS NOT NULL AND t.topic->>'kind' = 'scene' AND t.topic->>'id' = $4 THEN 0 ELSE 1 END), t.created_at
     LIMIT 5`,
    [ask.course, ask.kind, ask.actorId, ask.scene, iso(ask.now - ask.awayMs), iso(ask.now - ask.idleMs)],
  );
  return rows.map((row) => String(row.id));
}

/** How many open tables have somebody waiting at them right now: the lobby's one live number. */
export async function waiting(run: Run, course: string, now: number, awayMs: number): Promise<number> {
  const [row] = await run(
    `SELECT count(*) AS c FROM stammtisch_tables t
     WHERE t.open AND t.course = $1
       AND (SELECT count(*) FROM stammtisch_seats s WHERE s.table_id = t.id AND s.left_at IS NULL) < t.seats
       AND EXISTS (SELECT 1 FROM stammtisch_seats s WHERE s.table_id = t.id AND s.left_at IS NULL AND s.seen_at >= $2)`,
    [course, iso(now - awayMs)],
  );
  return Number(row?.c ?? 0);
}

/** Heidi sits down. True for the one request that seated her. */
export async function seatHeidi(run: Run, tableId: string, now: number): Promise<boolean> {
  const rows = await run(`UPDATE stammtisch_tables SET heidi = true, version = version + 1, touched_at = $2 WHERE id = $1 AND NOT heidi RETURNING id`, [
    tableId,
    iso(now),
  ]);
  return rows.length === 1;
}

export async function setFilters(run: Run, tableId: string, actorId: string, to: { mouth?: boolean; ears?: boolean }, now: number): Promise<void> {
  await run(
    `WITH s AS (
       UPDATE stammtisch_seats SET mouth = COALESCE($3, mouth), ears = COALESCE($4, ears)
       WHERE table_id = $1 AND actor_id = $2 AND left_at IS NULL RETURNING n
     )
     UPDATE stammtisch_tables SET version = version + 1, touched_at = $5 WHERE id = $1 AND EXISTS (SELECT 1 FROM s)`,
    [tableId, actorId, to.mouth ?? null, to.ears ?? null, iso(now)],
  );
}

// ------------------------------------------------------------------ messages

export type StoredMessage = {
  seq: number;
  authorId: string;
  body: string;
  shown: string | null;
  treatment: Treatment;
  flag: Flag;
  unhelped: boolean;
  audience: string;
  createdAt: number;
};

export type NewMessage = Omit<StoredMessage, "seq" | "createdAt">;

/**
 * Add a line. The table's row gives it its number and moves the version in
 * the same statement, so two lines sent at once get two numbers and no phone
 * can have seen the version without the line.
 *
 * @returns the line's number and the table's meter after it, or null when the table is gone
 */
export async function append(run: Run, tableId: string, message: NewMessage, meter: number, now: number): Promise<{ seq: number; meter: number } | null> {
  const [row] = await run(
    `WITH t AS (
       UPDATE stammtisch_tables SET last_seq = last_seq + 1, version = version + 1, meter = meter + $9, touched_at = $8
       WHERE id = $1 RETURNING last_seq, meter
     ),
     m AS (
       INSERT INTO stammtisch_messages (table_id, seq, author_id, body, shown, treatment, flag, unhelped, audience, created_at)
       SELECT $1, t.last_seq, $2, $3, $4, $5, $6, $7, $10, $8 FROM t
     )
     SELECT last_seq, meter FROM t`,
    [tableId, message.authorId, message.body, message.shown, message.treatment, message.flag, message.unhelped, iso(now), meter, message.audience],
  );
  return row ? { seq: Number(row.last_seq), meter: Number(row.meter) } : null;
}

const messageOf = (row: Record<string, unknown>): StoredMessage => ({
  seq: Number(row.seq),
  authorId: String(row.author_id),
  body: String(row.body),
  shown: row.shown === null || row.shown === undefined ? null : String(row.shown),
  treatment: String(row.treatment) as Treatment,
  flag: String(row.flag) as Flag,
  unhelped: Boolean(row.unhelped),
  audience: String(row.audience),
  createdAt: ms(row.created_at),
});

/** The lines after number `after`, oldest first. A table's whole life fits one page. */
export async function messagesAfter(run: Run, tableId: string, after: number, limit = 300): Promise<StoredMessage[]> {
  return (await run(`SELECT * FROM stammtisch_messages WHERE table_id = $1 AND seq > $2 ORDER BY seq LIMIT $3`, [tableId, after, limit])).map(messageOf);
}

/** The newest lines, oldest first: what Heidi reads before she answers, and what a report keeps. */
export async function lastMessages(run: Run, tableId: string, limit: number, authorId?: string): Promise<StoredMessage[]> {
  const rows = authorId
    ? await run(`SELECT * FROM stammtisch_messages WHERE table_id = $1 AND author_id = $3 ORDER BY seq DESC LIMIT $2`, [tableId, limit, authorId])
    : await run(`SELECT * FROM stammtisch_messages WHERE table_id = $1 ORDER BY seq DESC LIMIT $2`, [tableId, limit]);
  return rows.map(messageOf).reverse();
}

/** What a line did to its sender's seat. `misses` and `mutedUntil` are set, the rest are added. */
export async function updateSeat(
  run: Run,
  tableId: string,
  actorId: string,
  change: { own?: number; helped?: number; points?: number; flagged?: number; misses?: number; mutedUntil?: number | null; shadowSeq?: number },
): Promise<void> {
  await run(
    `UPDATE stammtisch_seats SET own = own + $3, helped = helped + $4, points = points + $5, flagged = flagged + $6,
       misses = COALESCE($7, misses), muted_until = CASE WHEN $8::boolean THEN $9::timestamptz ELSE muted_until END,
       shadow_seq = COALESCE(shadow_seq, $10)
     WHERE table_id = $1 AND actor_id = $2`,
    [
      tableId,
      actorId,
      change.own ?? 0,
      change.helped ?? 0,
      change.points ?? 0,
      change.flagged ?? 0,
      change.misses ?? null,
      change.mutedUntil !== undefined,
      change.mutedUntil ? iso(change.mutedUntil) : null,
      change.shadowSeq ?? null,
    ],
  );
}

/** Everybody at the table gets the bonus for reaching the goal together. */
export async function bonus(run: Run, tableId: string, points: number): Promise<void> {
  await run(`UPDATE stammtisch_seats SET points = points + $2 WHERE table_id = $1 AND left_at IS NULL AND shadow_seq IS NULL`, [tableId, points]);
}

/** Tell every phone at the table to look again, without a line having been said. */
export async function touch(run: Run, tableId: string, now: number): Promise<void> {
  await run(`UPDATE stammtisch_tables SET version = version + 1, touched_at = $2 WHERE id = $1`, [tableId, iso(now)]);
}

// ---------------------------------------------------------- blocks, reports

export async function block(run: Run, actorId: string, blockedId: string, now: number): Promise<void> {
  await run(`INSERT INTO stammtisch_blocks (actor_id, blocked_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, [actorId, blockedId, iso(now)]);
}

/** Take one's own block back. The other person's block, if there is one, stands. */
export async function unblock(run: Run, actorId: string, blockedId: string): Promise<boolean> {
  return (await run(`DELETE FROM stammtisch_blocks WHERE actor_id = $1 AND blocked_id = $2 RETURNING actor_id`, [actorId, blockedId])).length === 1;
}

export type Report = {
  id: string;
  tableId: string;
  reporterId: string;
  reportedId: string;
  reportedName: string;
  reason: string;
  excerpt: { body: string; flag: string; at: string }[];
  createdAt: number;
  resolvedAt: number | null;
  resolution: string | null;
};

export async function addReport(
  run: Run,
  report: { tableId: string; reporterId: string; reportedId: string; reportedName: string; reason: string; excerpt: Report["excerpt"] },
  now: number,
): Promise<void> {
  await run(
    `INSERT INTO stammtisch_reports (table_id, reporter_id, reported_id, reported_name, reason, excerpt, created_at) VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7)`,
    [report.tableId, report.reporterId, report.reportedId, report.reportedName, report.reason, JSON.stringify(report.excerpt), iso(now)],
  );
}

const reportOf = (row: Record<string, unknown>): Report => ({
  id: String(row.id),
  tableId: String(row.table_id),
  reporterId: String(row.reporter_id),
  reportedId: String(row.reported_id),
  reportedName: String(row.reported_name),
  reason: String(row.reason),
  excerpt: (row.excerpt as Report["excerpt"]) ?? [],
  createdAt: ms(row.created_at),
  resolvedAt: msOrNull(row.resolved_at),
  resolution: row.resolution === null || row.resolution === undefined ? null : String(row.resolution),
});

/**
 * RETENTION: a table's reports are kept as long as the exchange's
 * (`MODERATION_RETENTION_MS` in `exchange/moderation.ts`, two years: one
 * period for every report), and a decided one older than that is deleted,
 * excerpt and all. Run when somebody asks for a table (`enter`), as `sweep`
 * is: no timer, no job.
 *
 * Kept past the period: a report nobody has decided yet (an open case), one
 * about somebody kept out at the moment (`suspended_until` still ahead), and
 * every one about somebody removed for good (`exchange_bans`), which is the
 * record of why. The exchange's own reports (`table_id` `exchange…`) are left
 * to `exchange/moderation.ts`'s `purgeReports`.
 */
export async function purgeTableReports(run: Run, now: number): Promise<void> {
  await run(
    `DELETE FROM stammtisch_reports r
      WHERE r.created_at < $1 AND r.resolved_at IS NOT NULL
        AND r.table_id <> 'exchange' AND r.table_id NOT LIKE 'exchange:%'
        AND NOT EXISTS (SELECT 1 FROM exchange_bans x WHERE x.actor_id = r.reported_id)
        AND NOT EXISTS (SELECT 1 FROM stammtisch_people p WHERE p.actor_id = r.reported_id AND p.suspended_until > $2)`,
    [iso(now - MODERATION_RETENTION_MS), iso(now)],
  );
}

/** Reports nobody has decided yet, oldest first. */
export async function openReports(run: Run, limit = 50): Promise<Report[]> {
  return (await run(`SELECT * FROM stammtisch_reports WHERE resolved_at IS NULL ORDER BY created_at LIMIT $1`, [limit])).map(reportOf);
}

/** Decide a report. Returns it, or null when there is none open with that id. */
export async function resolveReport(run: Run, id: string, resolution: "dismissed" | "suspended", now: number): Promise<Report | null> {
  const [row] = await run(`UPDATE stammtisch_reports SET resolved_at = $3, resolution = $2 WHERE id = $1 AND resolved_at IS NULL RETURNING *`, [
    id,
    resolution,
    iso(now),
  ]);
  return row ? reportOf(row) : null;
}

// --------------------------------------------------------------------- rules

/** The stored rulebook as it was written, or null: the caller parses it (`parseRulebook`). */
export async function readRules(run: Run, course: string): Promise<unknown> {
  const [row] = await run(`SELECT rules FROM stammtisch_rules WHERE course = $1`, [course]);
  return row ? row.rules : null;
}

export async function saveRules(run: Run, course: string, rules: unknown, by: string, now: number): Promise<void> {
  await run(
    `INSERT INTO stammtisch_rules (course, rules, updated_at, updated_by) VALUES ($1, $2::jsonb, $3, $4)
     ON CONFLICT (course) DO UPDATE SET rules = $2::jsonb, updated_at = $3, updated_by = $4`,
    [course, JSON.stringify(rules), iso(now), by],
  );
}
