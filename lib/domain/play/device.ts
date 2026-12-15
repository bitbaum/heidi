import { cleanNickname } from "./nickname.ts";
import { ROOM_IDLE_MS, isRoomCode } from "./room.ts";

/**
 * What this browser keeps about playing together (`heidi.play.v1`): the
 * nickname it last used, and for each live room it is in, the secret that
 * proves it is the host or which player it is. The secret is what keeps a
 * reload, or a phone that locked, in the game; it is worth nothing once the
 * room is gone, so rooms older than a room can live are dropped on write.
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
};

export const HIDDEN_MAX = 200;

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
  return out;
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
