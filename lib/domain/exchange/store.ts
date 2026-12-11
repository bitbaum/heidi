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
 *   not suspended      `stammtisch_people.suspended_until`
 *   not blocked        either way round (`stammtisch_blocks`)
 *   not hidden         by the one asking, after they reported them
 *   not held           fewer than AUTO_HIDE distinct people have open reports on them
 *
 * Every function takes a `Run` and is given `now`, so the tests run these
 * very statements against an in-process Postgres built from the migrations.
 */

const iso = (now: number) => new Date(now).toISOString();
const ms = (value: unknown): number => (value instanceof Date ? value.getTime() : new Date(String(value)).getTime());

/** Distinct people with an open report on somebody: at this many, the profile is out of every list until reviewed. */
export const AUTO_HIDE = 3;

/**
 * Whether profile row `p` may be reached by `$1` (the asker): `$2` is the
 * latest date of birth that is 18 today, `$3` now.
 */
const REACHABLE = `
  p.visible AND p.actor_id <> $1 AND p.born <= $2::date
  AND NOT EXISTS (SELECT 1 FROM stammtisch_people sp WHERE sp.actor_id = p.actor_id AND sp.suspended_until > $3::timestamptz)
  AND NOT EXISTS (SELECT 1 FROM stammtisch_blocks b WHERE (b.actor_id = $1 AND b.blocked_id = p.actor_id) OR (b.actor_id = p.actor_id AND b.blocked_id = $1))
  AND NOT EXISTS (SELECT 1 FROM exchange_hides h WHERE h.actor_id = $1 AND h.hidden_id = p.actor_id)
  AND (SELECT count(DISTINCT r.reporter_id) FROM stammtisch_reports r WHERE r.reported_id = p.actor_id AND r.resolved_at IS NULL) < ${AUTO_HIDE}`;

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
export async function candidates(run: Run, askerId: string, now: number, limit = 300): Promise<ExchangeCandidate[]> {
  const rows = await run(`SELECT ${COLUMNS} FROM exchange_profiles p WHERE ${REACHABLE} ORDER BY p.updated_at DESC LIMIT $4`, [askerId, latestAdultBorn(now), iso(now), limit]);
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

/** Delete the profile and every conversation it is in, with their messages. A report keeps its own excerpt. */
export async function deleteProfile(run: Run, actorId: string): Promise<void> {
  await run(`DELETE FROM exchange_conversations WHERE a = $1 OR b = $1`, [actorId]);
  await run(`DELETE FROM exchange_profiles WHERE actor_id = $1`, [actorId]);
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

/** New conversations this person started since `since`. */
export async function startedSince(run: Run, actorId: string, since: number): Promise<number> {
  const [row] = await run(`SELECT count(*) AS c FROM exchange_conversations WHERE started_by = $1 AND created_at >= $2`, [actorId, iso(since)]);
  return Number(row?.c ?? 0);
}

/**
 * Open a conversation, only while the starter has started fewer than `max`
 * since `since`: the count and the insert are one statement. Null when the
 * day is full; the existing conversation when the two already have one.
 */
export async function openConversation(run: Run, starter: string, other: string, ask: { now: number; since: number; max: number }): Promise<Conversation | null> {
  const existing = await conversationBetween(run, starter, other);
  if (existing) return existing;
  const [a, b] = pair(starter, other);
  const [row] = await run(
    `INSERT INTO exchange_conversations (id, a, b, started_by, created_at, last_at)
     SELECT $1, $2, $3, $4, $5, $5
     WHERE (SELECT count(*) FROM exchange_conversations WHERE started_by = $4 AND created_at >= $6) < $7
     ON CONFLICT (a, b) DO NOTHING
     RETURNING *`,
    [conversationId(), a, b, starter, iso(ask.now), iso(ask.since), ask.max],
  );
  if (row) return conversationOfRow(row);
  // Lost a race with the other person opening the same pair, or the day is full.
  return conversationBetween(run, starter, other);
}

export type ConversationListItem = { id: string; other: { publicId: string; handle: string; avatar: Avatar }; lastAt: number; lastSeq: number };

/** The person's conversations, newest first: never one with somebody either of them blocked, or whose profile is gone. */
export async function conversationsFor(run: Run, actorId: string, limit = 50): Promise<ConversationListItem[]> {
  const rows = await run(
    `SELECT c.id, c.last_at, c.last_seq, p.public_id, p.handle, p.avatar
     FROM exchange_conversations c
     JOIN exchange_profiles p ON p.actor_id = CASE WHEN c.a = $1 THEN c.b ELSE c.a END
     WHERE (c.a = $1 OR c.b = $1)
       AND NOT EXISTS (SELECT 1 FROM stammtisch_blocks b WHERE (b.actor_id = $1 AND b.blocked_id = p.actor_id) OR (b.actor_id = p.actor_id AND b.blocked_id = $1))
     ORDER BY c.last_at DESC LIMIT $2`,
    [actorId, limit],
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
