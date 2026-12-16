import type { Run } from "../../db/run.ts";
import { CHALLENGE_MAX_PLAYERS, CHALLENGE_MS } from "./challenge.ts";
import { ROOM_IDLE_MS, ROOM_MAX_PLAYERS, isPhase, type Phase, type RoomHead } from "./room.ts";

/**
 * Where practising together is kept: five tables (and, to tell a challenge's
 * maker, a read of `push_subscriptions`), every statement here.
 *
 * Every function takes a `Run` (`lib/db/run.ts`), so the tests run these very
 * statements against an in-process Postgres built from the migrations, and
 * every function is given `now`, so no statement reads a clock of its own.
 *
 * THE POLL IS ONE ROW. `roomHead` reads `play_rooms` by its primary key and
 * nothing else; a phone that already has the room's `version` is answered
 * from that alone. Only when the version moved are the players and answers
 * read, and the version moves a handful of times per question, not per tap.
 *
 * EXPIRY AT ACCESS. A room idle for two hours reads as gone and is deleted by
 * whoever finds it; a challenge older than thirty days likewise. Making a new
 * one sweeps all the old ones at once. No timer, no job.
 *
 * `"right"` is quoted throughout: RIGHT is a reserved word in Postgres.
 */

const ms = (value: unknown): number => (value instanceof Date ? value.getTime() : new Date(String(value)).getTime());
const iso = (now: number) => new Date(now).toISOString();

// ---------------------------------------------------------------- challenges

export type StoredChallenge = {
  id: string;
  course: string;
  subject: string;
  itemIds: string[];
  seed: number;
  createdAt: number;
  /** The hash of the maker's secret, when the maker was given one. */
  creatorHash?: string | null;
  /** The maker's actor id, when they were signed in. */
  creatorActor?: string | null;
};
export type ChallengeEntry = { id: string; nickname: string; right: number; ms: number; answers: boolean[]; createdAt: number; ranked: boolean; creator?: boolean };

/** Keep a new challenge, and drop every challenge past its thirty days. */
export async function saveChallenge(run: Run, challenge: Omit<StoredChallenge, "createdAt">, now: number): Promise<void> {
  await run(`DELETE FROM play_challenges WHERE created_at < $1`, [iso(now - CHALLENGE_MS)]);
  await run(
    `INSERT INTO play_challenges (id, course, subject, item_ids, seed, created_at, creator_hash, creator_actor) VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)`,
    [challenge.id, challenge.course, challenge.subject, JSON.stringify(challenge.itemIds), challenge.seed, iso(now), challenge.creatorHash ?? null, challenge.creatorActor ?? null],
  );
}

/** The challenge, or null when there is none or it has run out (and then it is deleted). */
export async function readChallenge(run: Run, id: string, now: number): Promise<StoredChallenge | null> {
  const [row] = await run(`SELECT id, course, subject, item_ids, seed, created_at, creator_hash, creator_actor FROM play_challenges WHERE id = $1`, [id]);
  if (!row) return null;
  const createdAt = ms(row.created_at);
  if (now - createdAt > CHALLENGE_MS) {
    await run(`DELETE FROM play_challenges WHERE id = $1`, [id]);
    return null;
  }
  return {
    id: String(row.id),
    course: String(row.course),
    subject: String(row.subject),
    itemIds: (row.item_ids as string[]) ?? [],
    seed: Number(row.seed),
    createdAt,
    creatorHash: row.creator_hash ? String(row.creator_hash) : null,
    creatorActor: row.creator_actor ? String(row.creator_actor) : null,
  };
}

/** One player's go. Null when the challenge is full (or gone). */
export async function addChallengeEntry(
  run: Run,
  challengeId: string,
  entry: { nickname: string; answers: boolean[]; ms: number; ranked?: boolean; creator?: boolean },
  now: number,
): Promise<string | null> {
  const right = entry.answers.filter(Boolean).length;
  const [row] = await run(
    `INSERT INTO play_challenge_players (challenge_id, nickname, answers, "right", ms, ranked, creator, created_at)
     SELECT $1, $2, $3::jsonb, $4, $5, $8, $9, $6
     WHERE EXISTS (SELECT 1 FROM play_challenges WHERE id = $1)
       AND (SELECT count(*) FROM play_challenge_players WHERE challenge_id = $1) < $7
     RETURNING id`,
    [challengeId, entry.nickname, JSON.stringify(entry.answers), right, entry.ms, iso(now), CHALLENGE_MAX_PLAYERS, entry.ranked === true, entry.creator === true],
  );
  return row ? String(row.id) : null;
}

/**
 * Everybody who chose the board, best first: more right, then quicker, then
 * earlier. Private play (`ranked` false) is never listed (G03).
 */
export async function challengeEntries(run: Run, challengeId: string): Promise<ChallengeEntry[]> {
  const rows = await run(
    `SELECT id, nickname, "right", ms, answers, ranked, creator, created_at FROM play_challenge_players
     WHERE challenge_id = $1 AND ranked ORDER BY "right" DESC, ms ASC, created_at ASC LIMIT $2`,
    [challengeId, CHALLENGE_MAX_PLAYERS],
  );
  return rows.map(entryOf);
}

function entryOf(row: Record<string, unknown>): ChallengeEntry {
  return {
    id: String(row.id),
    nickname: String(row.nickname),
    right: Number(row.right),
    ms: Number(row.ms),
    answers: (row.answers as boolean[]) ?? [],
    createdAt: ms(row.created_at),
    ranked: row.ranked === true,
    ...(row.creator === true ? { creator: true } : {}),
  };
}

/**
 * The maker's own go, their first, on the board or not: what the maker is
 * told their players are measured against. Only the maker's notification
 * reads it when it is private; nobody else is shown a private score.
 */
export async function creatorEntry(run: Run, challengeId: string): Promise<ChallengeEntry | null> {
  const [row] = await run(
    `SELECT id, nickname, "right", ms, answers, ranked, creator, created_at FROM play_challenge_players
     WHERE challenge_id = $1 AND creator ORDER BY created_at ASC LIMIT 1`,
    [challengeId],
  );
  return row ? entryOf(row) : null;
}

/** How many have played it, on the board or not: the one number the maker's browser checks. */
export async function playerCount(run: Run, challengeId: string): Promise<number> {
  const [row] = await run(`SELECT count(*)::int AS n FROM play_challenge_players WHERE challenge_id = $1`, [challengeId]);
  return Number(row?.n ?? 0);
}

/** The browsers of the person signed in as `actorId` that asked to be told things (`push_subscriptions`). */
export async function pushSubscriptionsOf(run: Run, actorId: string): Promise<{ endpoint: string; p256dh: string; auth: string; locale: string; actorId: string }[]> {
  const rows = await run(`SELECT endpoint, p256dh, auth, locale, actor_id FROM push_subscriptions WHERE actor_id = $1`, [actorId]);
  return rows.map((r) => ({ endpoint: String(r.endpoint), p256dh: String(r.p256dh), auth: String(r.auth), locale: String(r.locale), actorId: String(r.actor_id) }));
}

/** Forget browsers whose push service said they are gone (404 or 410). */
export async function dropPushSubscriptions(run: Run, endpoints: readonly string[]): Promise<void> {
  if (endpoints.length === 0) return;
  await run(`DELETE FROM push_subscriptions WHERE endpoint = ANY($1::text[])`, [[...endpoints]]);
}

// --------------------------------------------------------------------- rooms

export type StoredRoom = RoomHead & { code: string; course: string; subject: string; itemIds: string[]; seed: number; hostHash: string };

/** Drop every room nobody has touched for two hours (its players and answers go with it). */
export async function sweepRooms(run: Run, now: number): Promise<void> {
  await run(`DELETE FROM play_rooms WHERE touched_at < $1`, [iso(now - ROOM_IDLE_MS)]);
}

/** Keep a new room. False when the code is taken: the caller draws another. */
export async function saveRoom(
  run: Run,
  room: { code: string; course: string; subject: string; itemIds: string[]; seed: number; hostHash: string },
  now: number,
): Promise<boolean> {
  const rows = await run(
    `INSERT INTO play_rooms (code, course, subject, item_ids, seed, host_hash, created_at, touched_at)
     VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $7) ON CONFLICT (code) DO NOTHING RETURNING code`,
    [room.code, room.course, room.subject, JSON.stringify(room.itemIds), room.seed, room.hostHash, iso(now)],
  );
  return rows.length === 1;
}

/**
 * THE POLL'S ONE READ: the room by its primary key. Null when there is no
 * such room, or it has been idle too long (then it is deleted here).
 */
export async function readRoom(run: Run, code: string, now: number): Promise<StoredRoom | null> {
  const [row] = await run(
    `SELECT code, course, subject, item_ids, seed, host_hash, phase, q, opened_at, version, touched_at FROM play_rooms WHERE code = $1`,
    [code],
  );
  if (!row) return null;
  const touchedAt = ms(row.touched_at);
  if (now - touchedAt > ROOM_IDLE_MS) {
    await run(`DELETE FROM play_rooms WHERE code = $1 AND touched_at = $2`, [code, row.touched_at]);
    return null;
  }
  const itemIds = (row.item_ids as string[]) ?? [];
  const phase: Phase = isPhase(row.phase) ? row.phase : "lobby";
  return {
    code: String(row.code),
    course: String(row.course),
    subject: String(row.subject),
    itemIds,
    seed: Number(row.seed),
    hostHash: String(row.host_hash),
    phase,
    q: Number(row.q),
    total: itemIds.length,
    openedAt: row.opened_at === null || row.opened_at === undefined ? null : ms(row.opened_at),
    touchedAt,
    version: Number(row.version),
  };
}

/**
 * Move the room, if it is still where the caller read it. The new version, or
 * null when somebody else moved it first (a double press, two host tabs).
 */
export async function moveRoom(
  run: Run,
  code: string,
  fromVersion: number,
  to: { phase: Phase; q: number },
  now: number,
): Promise<number | null> {
  const [row] = await run(
    `UPDATE play_rooms SET phase = $3, q = $4,
       opened_at = CASE WHEN $3 = 'question' THEN $5::timestamptz ELSE opened_at END,
       version = version + 1, touched_at = $5
     WHERE code = $1 AND version = $2 RETURNING version`,
    [code, fromVersion, to.phase, to.q, iso(now)],
  );
  return row ? Number(row.version) : null;
}

/**
 * Close question `q` because its time is up or everybody has answered. Safe to
 * call from every phone at once: only the first changes anything.
 */
export async function closeQuestion(run: Run, code: string, q: number): Promise<boolean> {
  const rows = await run(
    `UPDATE play_rooms SET phase = 'reveal', version = version + 1 WHERE code = $1 AND phase = 'question' AND q = $2 RETURNING version`,
    [code, q],
  );
  return rows.length === 1;
}

export type JoinOutcome = { ok: true; playerId: string } | { ok: false; reason: "taken" | "full" };

/**
 * A player joins with a nickname. Their secret's hash is what later proves
 * an answer is theirs. The room's version moves, so the host sees the name.
 */
export async function joinRoom(run: Run, code: string, nickname: string, tokenHash: string, now: number): Promise<JoinOutcome> {
  const [row] = await run(
    `WITH ins AS (
       INSERT INTO play_room_players (room_code, token_hash, nickname, joined_at)
       SELECT $1, $2, $3, $4
       WHERE (SELECT count(*) FROM play_room_players WHERE room_code = $1) < $5
       ON CONFLICT (room_code, nickname) DO NOTHING
       RETURNING id
     ), bump AS (
       UPDATE play_rooms SET version = version + 1, touched_at = $4 WHERE code = $1 AND EXISTS (SELECT 1 FROM ins)
     )
     SELECT (SELECT id FROM ins) AS id, (SELECT count(*) FROM play_room_players WHERE room_code = $1) AS players`,
    [code, tokenHash, nickname, iso(now), ROOM_MAX_PLAYERS],
  );
  if (row?.id) return { ok: true, playerId: String(row.id) };
  return { ok: false, reason: Number(row?.players ?? 0) >= ROOM_MAX_PLAYERS ? "full" : "taken" };
}

export type RoomPlayer = { id: string; nickname: string; score: number };

/** The player a secret belongs to, in this room. */
export async function playerByToken(run: Run, code: string, tokenHash: string): Promise<RoomPlayer | null> {
  const [row] = await run(`SELECT id, nickname, score FROM play_room_players WHERE room_code = $1 AND token_hash = $2`, [code, tokenHash]);
  return row ? { id: String(row.id), nickname: String(row.nickname), score: Number(row.score) } : null;
}

/** Everybody in the room, in the order they joined. */
export async function roomPlayers(run: Run, code: string): Promise<RoomPlayer[]> {
  const rows = await run(`SELECT id, nickname, score FROM play_room_players WHERE room_code = $1 ORDER BY joined_at, id`, [code]);
  return rows.map((row) => ({ id: String(row.id), nickname: String(row.nickname), score: Number(row.score) }));
}

export type RoomAnswer = { playerId: string; choice: number; right: boolean; points: number };

/**
 * One answer. Counted once: the key is (room, question, player), so a second
 * tap, or the same tap sent twice, adds nothing. Returns whether it counted,
 * and whether everybody in the room has now answered.
 */
export async function answer(
  run: Run,
  code: string,
  q: number,
  playerId: string,
  given: { choice: number; right: boolean; points: number; ms: number },
): Promise<{ counted: boolean; everyone: boolean }> {
  const [row] = await run(
    `WITH ins AS (
       INSERT INTO play_room_answers (room_code, q, player_id, choice, "right", points, ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING RETURNING points
     ), score AS (
       UPDATE play_room_players SET score = score + (SELECT points FROM ins) WHERE id = $3 AND EXISTS (SELECT 1 FROM ins)
     )
     SELECT (SELECT count(*) FROM ins) AS counted,
            (SELECT count(*) FROM play_room_answers WHERE room_code = $1 AND q = $2) + (SELECT count(*) FROM ins) AS answered,
            (SELECT count(*) FROM play_room_players WHERE room_code = $1) AS players`,
    [code, q, playerId, given.choice, given.right, given.points, given.ms],
  );
  const counted = Number(row?.counted ?? 0) === 1;
  return { counted, everyone: Number(row?.answered ?? 0) >= Number(row?.players ?? Infinity) };
}

/** The answers to one question. */
export async function answersTo(run: Run, code: string, q: number): Promise<RoomAnswer[]> {
  const rows = await run(`SELECT player_id, choice, "right", points FROM play_room_answers WHERE room_code = $1 AND q = $2`, [code, q]);
  return rows.map((row) => ({ playerId: String(row.player_id), choice: Number(row.choice), right: Boolean(row.right), points: Number(row.points) }));
}

/** How many have answered the open question: the one number the host's screen counts up live. */
export async function answeredCount(run: Run, code: string, q: number): Promise<{ answered: number; players: number }> {
  const [row] = await run(
    `SELECT (SELECT count(*) FROM play_room_answers WHERE room_code = $1 AND q = $2) AS answered,
            (SELECT count(*) FROM play_room_players WHERE room_code = $1) AS players`,
    [code, q],
  );
  return { answered: Number(row?.answered ?? 0), players: Number(row?.players ?? 0) };
}
