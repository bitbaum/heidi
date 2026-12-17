import { cleanNickname } from "./nickname.ts";
import { ROOM_IDLE_MS, isRoomCode } from "./room.ts";
import { CHALLENGE_MS, isChallengeId } from "./challenge-life.ts";

/**
 * What this browser keeps about playing together (`heidi.play.v1`): the
 * nickname it last used, and for each live room it is in, the secret that
 * proves it is the host or which player it is. The secret is what keeps a
 * reload, or a phone that locked, in the game; it is worth nothing once the
 * room is gone, so rooms older than a room can live are dropped on write.
 *
 * And the challenges this browser made (`made`): the maker's secret, which
 * marks the maker's own go, the subject, and how many players it had when
 * the maker last looked, so the Play page can say «3 new players finished
 * your challenge» with no account and no server-side list of who made what.
 * A challenge is dropped once its thirty days are over.
 */
export type PlayDevice = {
  nickname?: string;
  rooms: Record<string, { host?: string; token?: string; at: number }>;
  /**
   * Names this reader hid from their own boards (`hiddenKey`: the game and the
   * name), the block of a game where nobody has an account
   * (`social/moderation.ts`). Kept on this device only; the newest `HIDDEN_MAX`.
   */
  hidden?: string[];
  /** Challenges made on this device, by id. */
  made?: Record<string, MadeChallenge>;
};

export type MadeChallenge = {
  /** The maker's secret (`play/challenge.ts`), handed in with the maker's own go. */
  secret?: string;
  /** The subject key it was made on (`all`, `area:care`, `scene:apero`). */
  subject: string;
  /** How many had played it when the maker last looked. */
  seen: number;
  /** When it was made. */
  at: number;
  /** Made for a solo round on the Play page («Play now»), not sent to anybody yet: not listed under «Your challenges». */
  solo?: true;
};

export const HIDDEN_MAX = 200;

/** The challenges one browser remembers making: the newest few, enough for a week of play. */
export const MADE_MAX = 20;

const SUBJECT = /^[a-z0-9:_-]{1,80}$/i;

/** A name in one game: a challenge's board or a live room. */
export const hiddenKey = (game: string, nickname: string) => `${game}|${nickname}`;

export const EMPTY_DEVICE: PlayDevice = { rooms: {} };

const SECRET = /^[A-Za-z0-9_-]{32}$/;

export function decodePlayDevice(raw: string): PlayDevice | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { nickname, rooms } = value as { nickname?: unknown; rooms?: unknown };
  const out: PlayDevice = { rooms: {} };
  const name = cleanNickname(nickname);
  if (name) out.nickname = name;
  if (rooms && typeof rooms === "object" && !Array.isArray(rooms)) {
    for (const [code, entry] of Object.entries(rooms as Record<string, unknown>)) {
      if (!isRoomCode(code) || !entry || typeof entry !== "object") continue;
      const { host, token, at } = entry as { host?: unknown; token?: unknown; at?: unknown };
      if (typeof at !== "number" || !Number.isFinite(at)) continue;
      const kept: PlayDevice["rooms"][string] = { at };
      if (typeof host === "string" && SECRET.test(host)) kept.host = host;
      if (typeof token === "string" && SECRET.test(token)) kept.token = token;
      if (kept.host || kept.token) out.rooms[code] = kept;
    }
  }
  const { hidden } = value as { hidden?: unknown };
  if (Array.isArray(hidden)) {
    const keys = hidden.filter((k): k is string => typeof k === "string" && k.length <= 200).slice(-HIDDEN_MAX);
    if (keys.length) out.hidden = keys;
  }
  const { made } = value as { made?: unknown };
  if (made && typeof made === "object" && !Array.isArray(made)) {
    const kept: Record<string, MadeChallenge> = {};
    for (const [id, entry] of Object.entries(made as Record<string, unknown>)) {
      if (!isChallengeId(id) || !entry || typeof entry !== "object") continue;
      const { secret, subject, seen, at, solo } = entry as Record<string, unknown>;
      if (typeof at !== "number" || !Number.isFinite(at) || typeof subject !== "string" || !SUBJECT.test(subject)) continue;
      kept[id] = {
        ...(typeof secret === "string" && SECRET.test(secret) ? { secret } : {}),
        subject,
        seen: typeof seen === "number" && Number.isInteger(seen) && seen >= 0 ? seen : 0,
        at,
        ...(solo === true ? { solo: true as const } : {}),
      };
    }
    if (Object.keys(kept).length) out.made = kept;
  }
  return out;
}

/** The device record with one more challenge it made, and challenges past their thirty days dropped. */
export function withMade(device: PlayDevice | null, id: string, made: { secret?: string; subject: string; solo?: true }, now: number): PlayDevice {
  const kept = Object.entries(device?.made ?? {})
    .filter(([other, entry]) => other !== id && now - entry.at <= CHALLENGE_MS)
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, MADE_MAX - 1);
  return { ...(device ?? EMPTY_DEVICE), made: { [id]: { ...made, seen: 0, at: now }, ...Object.fromEntries(kept) } };
}

/** The device record after the maker has seen `players` on a challenge they made. Unchanged for one they did not make. */
export function withSeen(device: PlayDevice | null, id: string, players: number): PlayDevice | null {
  const entry = device?.made?.[id];
  if (!device || !entry || entry.seen >= players) return device;
  return { ...device, made: { ...device.made, [id]: { ...entry, seen: players } } };
}

/** The challenges this browser made that are still running, newest first. */
export function madeChallenges(device: PlayDevice | null, now: number): ({ id: string } & MadeChallenge)[] {
  return Object.entries(device?.made ?? {})
    .filter(([, entry]) => now - entry.at <= CHALLENGE_MS)
    .map(([id, entry]) => ({ id, ...entry }))
    .sort((a, b) => b.at - a.at);
}

/** Players new since the maker last looked. */
export function freshPlayers(made: Pick<MadeChallenge, "seen">, players: number): number {
  return Math.max(0, players - made.seen);
}

/** The device record with one room's secret added, and rooms past their life dropped. */
export function withRoom(device: PlayDevice | null, code: string, secret: { host?: string; token?: string }, now: number): PlayDevice {
  const rooms: PlayDevice["rooms"] = {};
  for (const [c, entry] of Object.entries(device?.rooms ?? {})) if (now - entry.at <= ROOM_IDLE_MS) rooms[c] = entry;
  rooms[code] = { ...rooms[code], ...secret, at: now };
  return { ...(device ?? EMPTY_DEVICE), rooms };
}

export function withNickname(device: PlayDevice | null, nickname: string): PlayDevice {
  return { ...(device ?? EMPTY_DEVICE), nickname };
}

/** The device record with one more name hidden in one game. */
export function withHidden(device: PlayDevice | null, key: string): PlayDevice {
  const hidden = [...(device?.hidden ?? []).filter((k) => k !== key), key].slice(-HIDDEN_MAX);
  return { ...(device ?? EMPTY_DEVICE), hidden };
}
