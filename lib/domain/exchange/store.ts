import { voiceOf } from "./voice-note.ts";
import { randomBytes } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { latestAdultBorn } from "./age.ts";
import { avatarOf, parseSpoken, storedLearned, type Avatar, type Learned, type Spoken } from "./languages.ts";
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
/**
 * Whether `other` is off `reader`'s screen: a block, either way round, or a
 * report BY THE READER (`exchange_hides`). A report alone works one way: the
 * person who reported sees nothing more of the other; the reported person is
 * not blocked by it. Blocking is the reporter's own, separate choice.
 */
const CUT = (reader: string, other: string) => `(
  EXISTS (SELECT 1 FROM stammtisch_blocks b WHERE (b.actor_id = ${reader} AND b.blocked_id = ${other}) OR (b.actor_id = ${other} AND b.blocked_id = ${reader}))
  OR EXISTS (SELECT 1 FROM exchange_hides h WHERE h.actor_id = ${reader} AND h.hidden_id = ${other}))`;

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
  // Reading never drops a saved language, curated or not (`languages.ts`).
  learns: storedLearned(row.learns),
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
export async function cut(run: Run, reader: string, other: string): Promise<boolean> {
  const [row] = await run(`SELECT ${CUT("$1", "$2")} AS cut`, [reader, other]);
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

/** Somebody this reader reported or blocked: who, and whether the block is on. */
export type OffListed = { publicId: string; handle: string; avatar: Avatar; blocked: boolean };

/**
 * Everybody the reader took off their own screen, newest first: the one place
 * a block can be taken back, or a reported person shown again, later. Only the reader's own rows, so
 * nobody learns here that somebody blocked or reported them.
 *
 * A block is one row for every social place (`stammtisch_blocks`). One made
 * at a table or in a group is listed only when the two also have an exchange
 * conversation: otherwise this would tell the reader which exchange handle
 * the person from the table goes by. The exchange's own blocks are known by
 * the moderation log, which the exchange alone writes as `block`.
 */
export async function offList(run: Run, actorId: string): Promise<OffListed[]> {
  const rows = await run(
    `SELECT p.public_id, p.handle, p.avatar, b.actor_id IS NOT NULL AS blocked
     FROM exchange_profiles p
     LEFT JOIN stammtisch_blocks b ON b.actor_id = $1 AND b.blocked_id = p.actor_id
     LEFT JOIN exchange_hides h ON h.actor_id = $1 AND h.hidden_id = p.actor_id
     WHERE h.actor_id IS NOT NULL
        OR (b.actor_id IS NOT NULL AND (
          EXISTS (SELECT 1 FROM exchange_moderation_log l WHERE l.action = 'block' AND l.actor_id = $1 AND l.target_id = p.actor_id)
          OR EXISTS (SELECT 1 FROM exchange_conversations c WHERE (c.a = $1 AND c.b = p.actor_id) OR (c.a = p.actor_id AND c.b = $1))))
     ORDER BY GREATEST(b.created_at, h.created_at) DESC, p.public_id`,
    [actorId],
  );
  return rows.map((row) => ({ publicId: String(row.public_id), handle: String(row.handle), avatar: avatarOf(row.avatar), blocked: row.blocked === true }));
}

export async function hide(run: Run, actorId: string, hiddenId: string, now: number): Promise<void> {
  await run(`INSERT INTO exchange_hides (actor_id, hidden_id, created_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`, [actorId, hiddenId, iso(now)]);
}

/** The reader's own hiding, ended. Whether there was one. */
export async function unhide(run: Run, actorId: string, hiddenId: string): Promise<boolean> {
  return (await run(`DELETE FROM exchange_hides WHERE actor_id = $1 AND hidden_id = $2 RETURNING hidden_id`, [actorId, hiddenId])).length > 0;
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

export type ConversationListItem = {
  id: string;
  other: { publicId: string; handle: string; avatar: Avatar };
  lastAt: number;
  lastSeq: number;
  createdAt: number;
  /** The newest line this reader can still see; null when there is none. `voice`: it is a voice note (`voice-note.ts`). */
  last: { seq: number; mine: boolean; body: string; at: number; voice?: boolean } | null;
  /** The other person's lines after this reader's read mark. */
  unread: number;
  pinned: boolean;
  muted: boolean;
  /** How far the other person has read. */
  otherRead: number;
  /** When the line each has read up to was written: what a messenger draws "read" from. Null before a first read. */
  readAt: number | null;
  otherReadAt: number | null;
};

/**
 * The person's conversations, newest first. The same rules as a message:
 * nothing for a reader who is not an adult in good standing, and never a
 * conversation with somebody who is not one, whose profile is gone, or who is
 * cut off from the reader (a block or a report, either way round). A
 * conversation the reader cleared stays off the list until a newer line
 * arrives (`clearFor`; -1 is one cleared while it was empty); a line they took off their screen is not the preview.
 */
export async function conversationsFor(run: Run, actorId: string, now: number, limit = 50): Promise<ConversationListItem[]> {
  const rows = await run(
    `SELECT c.id, c.last_at, c.last_seq, c.created_at, p.public_id, p.handle, p.avatar,
            COALESCE(r.pinned, false) AS pinned, COALESCE(r.muted, false) AS muted, COALESCE(o.read_seq, 0) AS other_read,
            (SELECT x.created_at FROM exchange_messages x WHERE x.conversation_id = c.id AND x.seq = r.read_seq) AS read_at,
            (SELECT x.created_at FROM exchange_messages x WHERE x.conversation_id = c.id AND x.seq = o.read_seq) AS other_read_at,
            l.seq AS l_seq, l.author_id AS l_author, l.body AS l_body, l.flags AS l_flags, l.created_at AS l_at,
            (SELECT count(*) FROM exchange_messages u WHERE u.conversation_id = c.id AND u.author_id <> $1
               AND u.seq > GREATEST(COALESCE(r.read_seq, 0), COALESCE(r.cleared_seq, 0))) AS unread
     FROM exchange_conversations c
     JOIN exchange_profiles p ON p.actor_id = CASE WHEN c.a = $1 THEN c.b ELSE c.a END
     JOIN exchange_profiles me ON me.actor_id = $1
     LEFT JOIN exchange_reads r ON r.conversation_id = c.id AND r.actor_id = $1
     LEFT JOIN exchange_reads o ON o.conversation_id = c.id AND o.actor_id = p.actor_id
     LEFT JOIN LATERAL (
       SELECT m.seq, m.author_id, m.body, m.flags, m.created_at FROM exchange_messages m
       WHERE m.conversation_id = c.id AND m.seq > COALESCE(r.cleared_seq, 0)
         AND NOT (COALESCE(r.hidden, '[]'::jsonb) @> to_jsonb(m.seq))
       ORDER BY m.seq DESC LIMIT 1) l ON true
     WHERE (c.a = $1 OR c.b = $1)
       AND (COALESCE(r.cleared_seq, 0) = 0 OR c.last_seq > GREATEST(r.cleared_seq, 0))
       AND me.born <= $2::date AND ${GOOD("me.actor_id", "$3")}
       AND p.born <= $2::date AND ${GOOD("p.actor_id", "$3")}
       AND NOT ${CUT("$1", "p.actor_id")}
     ORDER BY COALESCE(r.pinned, false) DESC, c.last_at DESC LIMIT $4`,
    [actorId, latestAdultBorn(now), iso(now), limit],
  );
  return rows.map((row) => ({
    id: String(row.id),
    other: { publicId: String(row.public_id), handle: String(row.handle), avatar: avatarOf(row.avatar) },
    lastAt: ms(row.last_at),
    lastSeq: Number(row.last_seq),
    createdAt: ms(row.created_at),
    last:
      row.l_seq == null
        ? null
        : { seq: Number(row.l_seq), mine: String(row.l_author) === actorId, body: String(row.l_body), at: ms(row.l_at), ...(voiceOf(String(row.l_flags ?? "")) !== null ? { voice: true } : {}) },
    unread: Number(row.unread ?? 0),
    pinned: row.pinned === true,
    muted: row.muted === true,
    otherRead: Number(row.other_read ?? 0),
    readAt: row.read_at == null ? null : ms(row.read_at),
    otherReadAt: row.other_read_at == null ? null : ms(row.other_read_at),
  }));
}

// ------------------------------------------------------------------ messages

export type Message = { seq: number; authorId: string; body: string; flags: string; createdAt: number; clientId: string | null };

const messageOfRow = (row: Record<string, unknown>): Message => ({
  seq: Number(row.seq),
  authorId: String(row.author_id),
  body: String(row.body),
  flags: String(row.flags ?? ""),
  createdAt: ms(row.created_at),
  clientId: row.client_id == null ? null : String(row.client_id),
});

/**
 * Add a message; the conversation's row numbers it in the same statement.
 * With a `clientId` a second send of the same message stores nothing: the
 * unique index refuses it, the whole statement is undone (the number too),
 * and the answer is null. The caller looks the first one up (`byClientId`).
 */
export async function append(run: Run, id: string, authorId: string, body: string, flags: string, now: number, clientId: string | null = null): Promise<number | null> {
  try {
    const [row] = await run(
      `WITH c AS (UPDATE exchange_conversations SET last_seq = last_seq + 1, last_at = $5 WHERE id = $1 RETURNING last_seq),
       m AS (INSERT INTO exchange_messages (conversation_id, seq, author_id, body, flags, created_at, client_id) SELECT $1, c.last_seq, $2, $3, $4, $5, $6 FROM c)
       SELECT last_seq FROM c`,
      [id, authorId, body, flags, iso(now), clientId],
    );
    return row ? Number(row.last_seq) : null;
  } catch (error) {
    if (clientId !== null && (await byClientId(run, id, clientId))) return null;
    throw error;
  }
}

/** The message a browser already sent under this client id, if it did. */
export async function byClientId(run: Run, id: string, clientId: string): Promise<Message | null> {
  const [row] = await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND client_id = $2`, [id, clientId]);
  return row ? messageOfRow(row) : null;
}

export async function messageAt(run: Run, id: string, seq: number): Promise<Message | null> {
  const [row] = await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND seq = $2`, [id, seq]);
  return row ? messageOfRow(row) : null;
}

export async function messagesAfter(run: Run, id: string, after: number, limit = 200): Promise<Message[]> {
  return (await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND seq > $2 ORDER BY seq LIMIT $3`, [id, after, limit])).map(messageOfRow);
}

/** One page of a conversation, oldest first: the newest `limit` lines numbered below `before` and above `floor`. */
export async function messagesBefore(run: Run, id: string, before: number, floor: number, limit: number): Promise<Message[]> {
  return (await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND seq < $2 AND seq > $3 ORDER BY seq DESC LIMIT $4`, [id, before, floor, limit])).map(messageOfRow).reverse();
}

/** Chosen lines by number (what a reply quotes). */
export async function messagesAt(run: Run, id: string, seqs: number[]): Promise<Message[]> {
  if (seqs.length === 0) return [];
  return (await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND seq = ANY($2::int[])`, [id, seqs])).map(messageOfRow);
}

/** The newest line written at or before `at`: what "read up to now" means in numbers. */
export async function seqAt(run: Run, id: string, at: number): Promise<number> {
  const [row] = await run(`SELECT COALESCE(max(seq), 0) AS s FROM exchange_messages WHERE conversation_id = $1 AND created_at <= $2`, [id, iso(at)]);
  return Number(row?.s ?? 0);
}

// ------------------------------------------------------------------ voice notes (`voice-note.ts`)

/** The audio of a voice note, stored with the line that carries it. */
export async function saveVoice(run: Run, id: string, seq: number, authorId: string, note: { mime: string; audio: Uint8Array; durationMs: number }, now: number): Promise<void> {
  await run(`INSERT INTO exchange_voice_notes (conversation_id, seq, author_id, mime, bytes, duration_ms, audio, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [
    id,
    seq,
    authorId,
    note.mime,
    note.audio.byteLength,
    Math.round(note.durationMs),
    note.audio,
    iso(now),
  ]);
}

export async function voiceAt(run: Run, id: string, seq: number): Promise<{ mime: string; audio: Uint8Array; authorId: string } | null> {
  const [row] = await run(`SELECT mime, audio, author_id FROM exchange_voice_notes WHERE conversation_id = $1 AND seq = $2`, [id, seq]);
  if (!row) return null;
  const audio = row.audio instanceof Uint8Array ? row.audio : new Uint8Array(row.audio as ArrayBuffer);
  return { mime: String(row.mime), audio, authorId: String(row.author_id) };
}

/** Which of these lines still have their audio, and its type: a note past its time says so instead of failing to play. */
export async function voiceKept(run: Run, id: string, seqs: number[]): Promise<Map<number, string>> {
  if (seqs.length === 0) return new Map();
  const rows = await run(`SELECT seq, mime FROM exchange_voice_notes WHERE conversation_id = $1 AND seq = ANY($2::int[])`, [id, seqs]);
  return new Map(rows.map((r) => [Number(r.seq), String(r.mime)]));
}

/** Voice notes older than `before` lose their audio; the line stays, and says it has expired. */
export async function purgeVoice(run: Run, before: number): Promise<void> {
  await run(`DELETE FROM exchange_voice_notes WHERE created_at < $1`, [iso(before)]);
}

// ------------------------------------------------------------------ one reader's marks

export type ReadState = { readSeq: number; pinned: boolean; muted: boolean; hidden: number[]; clearedSeq: number };
export const NO_MARKS: ReadState = { readSeq: 0, pinned: false, muted: false, hidden: [], clearedSeq: 0 };
/** No more lines than this are kept off one reader's screen in one conversation; the oldest fall off the list. */
export const HIDDEN_MAX = 500;

const stateOfRow = (row: Record<string, unknown>): ReadState => {
  const raw = typeof row.hidden === "string" ? (JSON.parse(row.hidden) as unknown) : row.hidden;
  return {
    readSeq: Number(row.read_seq ?? 0),
    pinned: row.pinned === true,
    muted: row.muted === true,
    hidden: Array.isArray(raw) ? raw.map(Number).filter(Number.isInteger) : [],
    clearedSeq: Number(row.cleared_seq ?? 0),
  };
};

export async function readState(run: Run, id: string, actorId: string): Promise<ReadState> {
  const [row] = await run(`SELECT * FROM exchange_reads WHERE conversation_id = $1 AND actor_id = $2`, [id, actorId]);
  return row ? stateOfRow(row) : NO_MARKS;
}

const SEAT = `INSERT INTO exchange_reads (conversation_id, actor_id, updated_at) VALUES ($1, $2, $3) ON CONFLICT (conversation_id, actor_id) DO NOTHING`;

/** Read up to `seq`; a mark never moves back. */
export async function markRead(run: Run, id: string, actorId: string, seq: number, now: number): Promise<void> {
  await run(SEAT, [id, actorId, iso(now)]);
  await run(`UPDATE exchange_reads SET read_seq = GREATEST(read_seq, $3), updated_at = $4 WHERE conversation_id = $1 AND actor_id = $2`, [id, actorId, seq, iso(now)]);
}

export async function setPinned(run: Run, id: string, actorId: string, pinned: boolean, now: number): Promise<void> {
  await run(SEAT, [id, actorId, iso(now)]);
  await run(`UPDATE exchange_reads SET pinned = $3, updated_at = $4 WHERE conversation_id = $1 AND actor_id = $2`, [id, actorId, pinned, iso(now)]);
}

export async function setMuted(run: Run, id: string, actorId: string, muted: boolean, now: number): Promise<void> {
  await run(SEAT, [id, actorId, iso(now)]);
  await run(`UPDATE exchange_reads SET muted = $3, updated_at = $4 WHERE conversation_id = $1 AND actor_id = $2`, [id, actorId, muted, iso(now)]);
}

/** Take one line off this reader's screen. The line itself stays, for the other person and for a report. */
export async function hideLine(run: Run, id: string, actorId: string, seq: number, now: number): Promise<void> {
  const state = await readState(run, id, actorId);
  if (state.hidden.includes(seq)) return;
  const hidden = [...state.hidden, seq].slice(-HIDDEN_MAX);
  await run(SEAT, [id, actorId, iso(now)]);
  await run(`UPDATE exchange_reads SET hidden = $3::jsonb, updated_at = $4 WHERE conversation_id = $1 AND actor_id = $2`, [id, actorId, JSON.stringify(hidden), iso(now)]);
}

/** Clear the conversation for this reader: everything so far is off their screen, and it leaves their list until a newer line arrives. An empty conversation has no line to clear up to, and 0 means «never cleared»: it is marked -1. */
export async function clearFor(run: Run, id: string, actorId: string, now: number): Promise<void> {
  await run(SEAT, [id, actorId, iso(now)]);
  await run(
    `UPDATE exchange_reads r SET cleared_seq = CASE WHEN c.last_seq = 0 THEN -1 ELSE c.last_seq END, read_seq = GREATEST(r.read_seq, c.last_seq), hidden = '[]'::jsonb, pinned = false, updated_at = $3
     FROM exchange_conversations c WHERE c.id = r.conversation_id AND r.conversation_id = $1 AND r.actor_id = $2`,
    [id, actorId, iso(now)],
  );
}

/** The newest messages, oldest first; only one author's when `authorId` is given (what a report keeps). */
export async function lastMessages(run: Run, id: string, limit: number, authorId?: string): Promise<Message[]> {
  const rows = authorId
    ? await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 AND author_id = $3 ORDER BY seq DESC LIMIT $2`, [id, limit, authorId])
    : await run(`SELECT * FROM exchange_messages WHERE conversation_id = $1 ORDER BY seq DESC LIMIT $2`, [id, limit]);
  return rows.map(messageOfRow).reverse();
}
