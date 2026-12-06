import { randomBytes } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { latestAdultBorn } from "./age.ts";
import { avatarOf, parseLearned, parseSpoken, type Avatar, type Learned, type Spoken } from "./languages.ts";
import type { ExchangeCandidate } from "./match.ts";

/**
 * Where language exchange is kept: every statement, and nothing that decides
 * beyond WHO MAY BE REACHED, which is one SQL fragment (`REACHABLE`) used by
 * the list, a single profile, a new conversation and every message, so no
 * path can forget a rule:
 *
 *   visible            the owner has not switched the profile off
 *   18 or older        by the date of birth, today, not by a flag set once
 *   in good standing   not removed for good (`exchange_bans`), not suspended
 *                      (`stammtisch_people.suspended_until`), not held (fewer
 *                      than AUTO_HIDE distinct people have open reports on them)
 *   not cut off        neither blocked the other (`stammtisch_blocks`), neither
 *                      reported the other (`exchange_hides`)
 *
 * The same two fragments (`GOOD`, `CUT`) answer for a conversation that
 * already exists (`standing`, `cut`, `conversationsFor`): somebody removed,
 * suspended or held neither writes, reads nor shows up in anybody's list.
 *
 * Every function takes a `Run` and is given `now`, so the tests run these
 * very statements against an in-process Postgres built from the migrations.
 */

const iso = (now: number) => new Date(now).toISOString();
const ms = (value: unknown): number => (value instanceof Date ? value.getTime() : new Date(String(value)).getTime());

/** Distinct people with an open report on somebody: at this many, the person is held until reviewed. */
export const AUTO_HIDE = 3;

/** The most profiles one list read looks at: every row costs the standing checks below. */
export const CANDIDATES_MAX = 120;

const banned = (id: string) => `EXISTS (SELECT 1 FROM exchange_bans x WHERE x.actor_id = ${id})`;
const suspendedNow = (id: string, now: string) => `EXISTS (SELECT 1 FROM stammtisch_people sp WHERE sp.actor_id = ${id} AND sp.suspended_until > ${now}::timestamptz)`;
const held = (id: string) => `(SELECT count(DISTINCT r.reporter_id) FROM stammtisch_reports r WHERE r.reported_id = ${id} AND r.resolved_at IS NULL) >= ${AUTO_HIDE}`;

/** Account `id` (an SQL expression) is in good standing at `now` (a parameter). */
const GOOD = (id: string, now: string) => `NOT ${banned(id)} AND NOT ${suspendedNow(id, now)} AND NOT ${held(id)}`;

/** Accounts `x` and `y` (SQL expressions) are cut off from each other: a block or a report, either way round. */
const CUT = (x: string, y: string) => `(
  EXISTS (SELECT 1 FROM stammtisch_blocks b WHERE (b.actor_id = ${x} AND b.blocked_id = ${y}) OR (b.actor_id = ${y} AND b.blocked_id = ${x}))
  OR EXISTS (SELECT 1 FROM exchange_hides h WHERE (h.actor_id = ${x} AND h.hidden_id = ${y}) OR (h.actor_id = ${y} AND h.hidden_id = ${x})))`;

/**
 * Whether profile row `p` may be reached by `$1` (the asker): `$2` is the
 * latest date of birth that is 18 today, `$3` now. Exported for the tutors'
 * list, which is the same rule over a join.
 */
export const REACHABLE = `
  p.visible AND p.actor_id <> $1 AND p.born <= $2::date
  AND ${GOOD("p.actor_id", "$3")}
  AND NOT ${CUT("$1", "p.actor_id")}`;

const COLUMNS = `p.actor_id, p.public_id, p.handle, p.avatar, p.city, to_char(p.born, 'YYYY-MM-DD') AS born, p.speaks, p.learns, p.visible`;

export type Profile = {
  actorId: string;
  publicId: string;
  handle: string;
  avatar: Avatar;
  city: string | null;
  born: string;
  speaks: Spoken[];
  learns: Learned[];
  visible: boolean;
};

const profileOfRow = (row: Record<string, unknown>): Profile => ({
  actorId: String(row.actor_id),
  publicId: String(row.public_id),
  handle: String(row.handle),
  avatar: avatarOf(row.avatar),
  city: row.city === null || row.city === undefined ? null : String(row.city),
  born: String(row.born),
  speaks: parseSpoken(row.speaks),
  learns: parseLearned(row.learns),
  visible: Boolean(row.visible),
});

export const publicId = () => randomBytes(9).toString("base64url");
export const isPublicId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{12}$/.test(value);
export const conversationId = () => randomBytes(12).toString("base64url");
export const isConversationId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{16}$/.test(value);

/** The person's own profile, whatever its state. */
export async function profileOf(run: Run, actorId: string): Promise<Profile | null> {
  const [row] = await run(`SELECT ${COLUMNS} FROM exchange_profiles p WHERE p.actor_id = $1`, [actorId]);
  return row ? profileOfRow(row) : null;
}

/** A profile by its public id, whatever its state: for a report, which must reach a hidden profile too. */
export async function profileByPublicId(run: Run, id: string): Promise<Profile | null> {
  const [row] = await run(`SELECT ${COLUMNS} FROM exchange_profiles p WHERE p.public_id = $1`, [id]);
  return row ? profileOfRow(row) : null;
}

/** A profile by public id, only if the asker may reach it now (`REACHABLE`). */
export async function reachableProfile(run: Run, askerId: string, id: string, now: number): Promise<Profile | null> {
  const [row] = await run(`SELECT ${COLUMNS} FROM exchange_profiles p WHERE p.public_id = $4 AND ${REACHABLE}`, [askerId, latestAdultBorn(now), iso(now), id]);
  return row ? profileOfRow(row) : null;
}

/** Whether account `targetId` may be reached by the asker now. */
export async function reachable(run: Run, askerId: string, targetId: string, now: number): Promise<boolean> {
  const rows = await run(`SELECT 1 FROM exchange_profiles p WHERE p.actor_id = $4 AND ${REACHABLE}`, [askerId, latestAdultBorn(now), iso(now), targetId]);
  return rows.length === 1;
}

/** Everybody the asker may reach, newest first: the match function picks and orders. */
export async function candidates(run: Run, askerId: string, now: number, limit = CANDIDATES_MAX): Promise<ExchangeCandidate[]> {
  const rows = await run(`SELECT ${COLUMNS} FROM exchange_profiles p WHERE ${REACHABLE} ORDER BY p.updated_at DESC LIMIT $4`, [
    askerId,
    latestAdultBorn(now),
    iso(now),
    Math.max(1, Math.min(CANDIDATES_MAX, Math.floor(limit) || CANDIDATES_MAX)),
  ]);
  return rows.map((row) => {
    const p = profileOfRow(row);
    return { publicId: p.publicId, handle: p.handle, avatar: p.avatar, city: p.city, speaks: p.speaks, learns: p.learns };
  });
}

/** Write the profile as given; a new one gets its public id. */
export async function saveProfile(
  run: Run,
  actorId: string,
  p: { handle: string; avatar: Avatar; city: string | null; born: string; speaks: Spoken[]; learns: Learned[] },
  now: number,
): Promise<Profile> {
  const [row] = await run(
    `INSERT INTO exchange_profiles (actor_id, public_id, handle, avatar, city, born, adult_at, speaks, learns, visible, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6::date, $7, $8::jsonb, $9::jsonb, true, $7, $7)
     ON CONFLICT (actor_id) DO UPDATE SET handle = $3, avatar = $4, city = $5, born = $6::date, adult_at = $7, speaks = $8::jsonb, learns = $9::jsonb, updated_at = $7
     RETURNING ${COLUMNS.replaceAll("p.", "")}`,
    [actorId, publicId(), p.handle, p.avatar, p.city, p.born, iso(now), JSON.stringify(p.speaks), JSON.stringify(p.learns)],
  );
  return profileOfRow(row!);
}

/** One tap: out of every list at once (or back). */
export async function setVisible(run: Run, actorId: string, visible: boolean, now: number): Promise<boolean> {
  const rows = await run(`UPDATE exchange_profiles SET visible = $2, updated_at = $3 WHERE actor_id = $1 RETURNING actor_id`, [actorId, visible, iso(now)]);
  return rows.length === 1;
}

/**
 * Delete the profile and everything that hangs on it: every conversation it
 * is in with their messages, and the tutor rows (the tutor profile, their
 * tables with the seats at them, their own seats elsewhere, reviews by and
 * about them), so opting in again starts from nothing and a tutor has to tick
 * 18+ and the code of conduct afresh. A report keeps its own excerpt; the
 * day's count of new conversations (`exchange_starts`) and a removal
 * (`exchange_bans`) stay, on purpose.
 */
export async function deleteProfile(run: Run, actorId: string): Promise<void> {
  await run(`DELETE FROM exchange_conversations WHERE a = $1 OR b = $1`, [actorId]);
  await run(`UPDATE tutor_tables t SET accepted = GREATEST(0, t.accepted - 1) FROM tutor_seats s WHERE s.table_id = t.id AND s.learner_id = $1 AND s.status = 'accepted'`, [actorId]);
  await run(`DELETE FROM tutor_seats WHERE learner_id = $1`, [actorId]);
  await run(`DELETE FROM tutor_tables WHERE tutor_id = $1`, [actorId]);
  await run(`DELETE FROM tutor_reviews WHERE tutor_id = $1 OR reviewer_id = $1`, [actorId]);
  await run(`DELETE FROM tutor_profiles WHERE actor_id = $1`, [actorId]);
  await run(`DELETE FROM exchange_profiles WHERE actor_id = $1`, [actorId]);
}

export type Standing = { adult: boolean; banned: boolean; suspended: boolean; held: boolean };

/** Where somebody with a profile stands right now. Null: no profile. */
export async function standing(run: Run, actorId: string, now: number): Promise<Standing | null> {
  const [row] = await run(
    `SELECT (p.born <= $2::date) AS adult, ${banned("p.actor_id")} AS banned, ${suspendedNow("p.actor_id", "$3")} AS suspended, ${held("p.actor_id")} AS held
     FROM exchange_profiles p WHERE p.actor_id = $1`,
    [actorId, latestAdultBorn(now), iso(now)],
  );
  return row ? { adult: row.adult === true, banned: row.banned === true, suspended: row.suspended === true, held: row.held === true } : null;
}

/** An adult who is not removed, suspended or held: may write, read and be shown in a conversation. */
export const inGoodStanding = (s: Standing | null): s is Standing => s !== null && s.adult && !s.banned && !s.suspended && !s.held;

/** Whether the two are cut off from each other: a block or a report, either way round. */
export async function cut(run: Run, x: string, y: string): Promise<boolean> {
  const [row] = await run(`SELECT ${CUT("$1", "$2")} AS cut`, [x, y]);
  return row?.cut === true;
}

/** Removed for good by the owner. Asked at opt-in, where there is no profile left to ask about. */
export async function isBanned(run: Run, actorId: string): Promise<boolean> {
  return (await run(`SELECT 1 FROM exchange_bans WHERE actor_id = $1`, [actorId])).length === 1;
}

export async function ban(run: Run, actorId: string, now: number): Promise<void> {
  await run(`INSERT INTO exchange_bans (actor_id, at) VALUES ($1, $2) ON CONFLICT DO NOTHING`, [actorId, iso(now)]);
}

/** An open report from the exchange (`table_id` `exchange` or `exchange:<conversation>`), by its id. */
export async function openExchangeReport(run: Run, id: string): Promise<{ reportedId: string } | null> {
  const [row] = await run(`SELECT reported_id FROM stammtisch_reports WHERE id = $1 AND resolved_at IS NULL AND (table_id = 'exchange' OR table_id LIKE 'exchange:%')`, [id]);
  return row ? { reportedId: String(row.reported_id) } : null;
}

/** Every open report about somebody is decided as `removed`: there is nothing left to decide once they are gone. */
export async function resolveReportsAbout(run: Run, reportedId: string, now: number): Promise<void> {
  await run(`UPDATE stammtisch_reports SET resolved_at = $2, resolution = 'removed' WHERE reported_id = $1 AND resolved_at IS NULL`, [reportedId, iso(now)]);
}

/** Distinct people with an open report on this account (`AUTO_HIDE`). */
export async function openReporters(run: Run, targetId: string): Promise<number> {
  const [row] = await run(`SELECT count(DISTINCT reporter_id) AS c FROM stammtisch_reports WHERE reported_id = $1 AND resolved_at IS NULL`, [targetId]);
  return Number(row?.c ?? 0);
}

export async function hide(run: Run, actorId: string, hiddenId: string, now: number): Promise<void> {
  await run(`INSERT INTO exchange_hides (actor_id, hidden_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, [actorId, hiddenId, iso(now)]);
}

// ------------------------------------------------------------ conversations

export type Conversation = { id: string; a: string; b: string; startedBy: string; lastSeq: number; createdAt: number; lastAt: number };

const conversationOfRow = (row: Record<string, unknown>): Conversation => ({
  id: String(row.id),
  a: String(row.a),
  b: String(row.b),
  startedBy: String(row.started_by),
  lastSeq: Number(row.last_seq),
  createdAt: ms(row.created_at),
  lastAt: ms(row.last_at),
});

const pair = (x: string, y: string): [string, string] => (x < y ? [x, y] : [y, x]);

export async function conversationOf(run: Run, id: string): Promise<Conversation | null> {
  const [row] = await run(`SELECT * FROM exchange_conversations WHERE id = $1`, [id]);
  return row ? conversationOfRow(row) : null;
}

export async function conversationBetween(run: Run, x: string, y: string): Promise<Conversation | null> {
  const [a, b] = pair(x, y);
  const [row] = await run(`SELECT * FROM exchange_conversations WHERE a = $1 AND b = $2`, [a, b]);
  return row ? conversationOfRow(row) : null;
}

/** New conversations this person started since `since`: the ledger (`exchange_starts`), which outlives the profile. */
export async function startedSince(run: Run, actorId: string, since: number): Promise<number> {
  const [row] = await run(`SELECT count(*) AS c FROM exchange_starts WHERE actor_id = $1 AND at >= $2`, [actorId, iso(since)]);
  return Number(row?.c ?? 0);
}

/**
 * Take one of the starter's `max` slots for a new conversation, or null when
 * all of them were taken since `since`. A person never has more than `max`
 * rows (the primary key is `actor_id, slot`), and a slot is overwritten only
 * once it is older than `since`, so however many requests arrive at once, at
 * most `max` of them get one. Two that pick the same free slot collide on the
 * key; the loser looks again.
 */
export async function takeStart(run: Run, starter: string, ask: { now: number; since: number; max: number }): Promise<number | null> {
  for (let attempt = 0; attempt <= ask.max; attempt++) {
    const [row] = await run(
      `INSERT INTO exchange_starts (actor_id, slot, at)
       SELECT $1, s, $2::timestamptz FROM generate_series(1, $4::int) s
       WHERE NOT EXISTS (SELECT 1 FROM exchange_starts e WHERE e.actor_id = $1 AND e.slot = s AND e.at >= $3::timestamptz)
       ORDER BY s LIMIT 1
       ON CONFLICT (actor_id, slot) DO UPDATE SET at = EXCLUDED.at WHERE exchange_starts.at < $3::timestamptz
       RETURNING slot`,
      [starter, iso(ask.now), iso(ask.since), ask.max],
    );
    if (row) return Number(row.slot);
    if ((await startedSince(run, starter, ask.since)) >= ask.max) return null;
  }
  return null;
}

/** Give a slot back: the conversation it was taken for already existed. */
export async function releaseStart(run: Run, starter: string, slot: number, now: number): Promise<void> {
  await run(`DELETE FROM exchange_starts WHERE actor_id = $1 AND slot = $2 AND at = $3::timestamptz`, [starter, slot, iso(now)]);
}

/**
 * Open a conversation, only while the starter has a slot left today
 * (`takeStart`). Null when the day is full; the existing conversation when
 * the two already have one, which costs nothing.
 */
export async function openConversation(run: Run, starter: string, other: string, ask: { now: number; since: number; max: number }): Promise<Conversation | null> {
  const existing = await conversationBetween(run, starter, other);
  if (existing) return existing;
  const slot = await takeStart(run, starter, ask);
  if (slot === null) return null;
  const [a, b] = pair(starter, other);
  const [row] = await run(
    `INSERT INTO exchange_conversations (id, a, b, started_by, created_at, last_at)
     VALUES ($1, $2, $3, $4, $5, $5)
     ON CONFLICT (a, b) DO NOTHING
     RETURNING *`,
    [conversationId(), a, b, starter, iso(ask.now)],
  );
  if (row) return conversationOfRow(row);
  // Lost a race with the other person opening the same pair: theirs is the conversation, and the slot goes back.
  await releaseStart(run, starter, slot, ask.now);
  return conversationBetween(run, starter, other);
}

/** Conversations nobody has written in since `before` go, with their messages (the foreign key cascades). */
export async function purgeIdle(run: Run, before: number): Promise<void> {
  await run(`DELETE FROM exchange_conversations WHERE last_at < $1`, [iso(before)]);
}

/** How many lines `authorId` has written in a conversation, counted no further than `upTo`. */
export async function linesBy(run: Run, id: string, authorId: string, upTo: number): Promise<number> {
  const [row] = await run(`SELECT count(*) AS c FROM (SELECT 1 FROM exchange_messages WHERE conversation_id = $1 AND author_id = $2 LIMIT $3) m`, [id, authorId, upTo]);
  return Number(row?.c ?? 0);
}

export type ConversationListItem = { id: string; other: { publicId: string; handle: string; avatar: Avatar }; lastAt: number; lastSeq: number };

/**
 * The person's conversations, newest first. The same rules as a message:
 * nothing for a reader who is not an adult in good standing, and never a
 * conversation with somebody who is not one, whose profile is gone, or who is
 * cut off from the reader (a block or a report, either way round).
 */
export async function conversationsFor(run: Run, actorId: string, now: number, limit = 50): Promise<ConversationListItem[]> {
  const rows = await run(
    `SELECT c.id, c.last_at, c.last_seq, p.public_id, p.handle, p.avatar
     FROM exchange_conversations c
     JOIN exchange_profiles p ON p.actor_id = CASE WHEN c.a = $1 THEN c.b ELSE c.a END
     JOIN exchange_profiles me ON me.actor_id = $1
     WHERE (c.a = $1 OR c.b = $1)
       AND me.born <= $2::date AND ${GOOD("me.actor_id", "$3")}
       AND p.born <= $2::date AND ${GOOD("p.actor_id", "$3")}
       AND NOT ${CUT("$1", "p.actor_id")}
     ORDER BY c.last_at DESC LIMIT $4`,
    [actorId, latestAdultBorn(now), iso(now), limit],
  );
  return rows.map((row) => ({
    id: String(row.id),
    other: { publicId: String(row.public_id), handle: String(row.handle), avatar: avatarOf(row.avatar) },
    lastAt: ms(row.last_at),
    lastSeq: Number(row.last_seq),
  }));
}

// ------------------------------------------------------------------ messages

export type Message = { seq: number; authorId: string; body: string; flags: string; createdAt: number };

const messageOfRow = (row: Record<string, unknown>): Message => ({
  seq: Number(row.seq),
  authorId: String(row.author_id),
  body: String(row.body),
  flags: String(row.flags ?? ""),
  createdAt: ms(row.created_at),
});

/** Add a message; the conversation's row numbers it in the same statement. */
export async function append(run: Run, id: string, authorId: string, body: string, flags: string, now: number): Promise<number | null> {
  const [row] = await run(
    `WITH c AS (UPDATE exchange_conversations SET last_seq = last_seq + 1, last_at = $5 WHERE id = $1 RETURNING last_seq),
     m AS (INSERT INTO exchange_messages (conversation_id, seq, author_id, body, flags, created_at) SELECT $1, c.last_seq, $2, $3, $4, $5 FROM c)
     SELECT last_seq FROM c`,
    [id, authorId, body, flags, iso(now)],
  );
  return row ? Number(row.last_seq) : null;
}

export async function messagesAfter(run: Run, id: string, after: number, limit = 200): Promise<Message[]> {
  return (await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND seq > $2 ORDER BY seq LIMIT $3`, [id, after, limit])).map(messageOfRow);
}

/** The newest messages, oldest first; only one author's when `authorId` is given (what a report keeps). */
export async function lastMessages(run: Run, id: string, limit: number, authorId?: string): Promise<Message[]> {
  const rows = authorId
    ? await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND author_id = $3 ORDER BY seq DESC LIMIT $2`, [id, limit, authorId])
    : await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 ORDER BY seq DESC LIMIT $2`, [id, limit]);
  return rows.map(messageOfRow).reverse();
}
