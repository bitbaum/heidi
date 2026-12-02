import { decodeBridgeLevel, type BridgeLevel } from "../meaning/meaning.ts";
import { decodeDifficulty, type Difficulty } from "../practice/difficulty.ts";
import { decodeFocus, type Focus } from "../practice/focus.ts";
import { decodeHistory } from "../practice/history.ts";
import { decodeMemory } from "../practice/memory.ts";
import { decodeModel } from "../practice/model.ts";
import { decodeStats } from "../practice/stats.ts";
import { decodeProfile, type ProfileRecord } from "../profile/profile.ts";
import { decode as decodeSaved } from "../saved/collection.ts";
import type { SavedCollection } from "../saved/types.ts";
import { decodeStreak } from "./streak.ts";
import { decodeOthers, newerRecord, newestSaved, type OtherDevices, type SyncKey } from "./sync.ts";

/**
 * What one pull from the server changes in this browser — decided here, as a
 * value, and applied by `SyncRunner`.
 *
 * This policy used to live inside a `useEffect`: which record is summed, which
 * is adopted only where nothing is chosen, which is replaced by a newer one.
 * It is the part of sync that can lose a learner's words or bring a deleted
 * one back, and it could not be tested without a browser. Now it is a pure
 * function of (what the server returned, what this device holds), and the
 * runner only fetches and writes.
 *
 * The rules themselves are the ones `sync.ts` states at its top; nothing here
 * invents a new one.
 */

/** What `/api/progress` returns for each OTHER device of the signed-in learner. */
export type DeviceRecord = {
  device: string;
  values: Partial<Record<SyncKey, unknown>>;
  updatedAt: Partial<Record<SyncKey, string>>;
};

/** What this device holds of the records a pull may replace. `null` is "nothing here". */
export type LocalChoices = {
  savedChangedAt: string | null;
  focus: Focus | null;
  bridge: BridgeLevel | null;
  difficulty: Difficulty | null;
  profile: ProfileRecord | null;
};

/** Every field is "write this", or null for "leave what is there". */
export type MergePlan = {
  others: OtherDevices | null;
  saved: SavedCollection | null;
  focus: Focus | null;
  bridge: BridgeLevel | null;
  difficulty: Difficulty | null;
  profile: ProfileRecord | null;
};

/**
 * The server's answer, trusted no further than local storage is: anything that
 * is not a list of device records is no devices at all.
 */
export function decodeDevices(body: unknown): DeviceRecord[] | null {
  if (!body || typeof body !== "object") return null;
  const devices = (body as { devices?: unknown }).devices;
  if (!Array.isArray(devices)) return null;
  return devices.flatMap((d): DeviceRecord[] => {
    if (!d || typeof d !== "object") return [];
    const { device, values, updatedAt } = d as Record<string, unknown>;
    if (typeof device !== "string" || !values || typeof values !== "object") return [];
    const stamps: Partial<Record<SyncKey, string>> = {};
    if (updatedAt && typeof updatedAt === "object") {
      for (const [k, v] of Object.entries(updatedAt)) if (typeof v === "string") stamps[k as SyncKey] = v;
    }
    return [{ device, values: values as DeviceRecord["values"], updatedAt: stamps }];
  });
}

/** The newest value of one key across devices, by when the server received it. */
function newestOf(devices: readonly DeviceRecord[], key: SyncKey): unknown {
  return devices
    .flatMap((d) => {
      const at = d.updatedAt[key];
      return d.values[key] !== undefined && d.values[key] !== null && at ? [{ value: d.values[key], at }] : [];
    })
    .sort((a, b) => b.at.localeCompare(a.at))[0]?.value;
}

export function planMerge(devices: readonly DeviceRecord[], local: LocalChoices): MergePlan {
  const all = (key: SyncKey) => devices.flatMap((d) => (d.values[key] ? [d.values[key]] : []));

  // Through the same decoders as local storage: what comes back from the
  // server is data another browser wrote.
  const others = decodeOthers(
    JSON.stringify({ model: all("model"), history: all("history"), memory: all("memory"), streak: all("streak"), stats: all("stats") }),
    { model: decodeModel, history: decodeHistory, memory: decodeMemory, streak: decodeStreak, stats: decodeStats },
  );

  // SAVED: the newest list wins whole, so a word removed elsewhere stays removed.
  const adopt = newestSaved(
    local.savedChangedAt,
    devices.flatMap((d) => (d.values.saved && d.updatedAt.saved ? [{ value: d.values.saved, updatedAt: d.updatedAt.saved }] : [])),
  );
  const saved = adopt ? decodeSaved(JSON.stringify(adopt)) : null;

  // FOCUS, BRIDGE, DIFFICULTY: choices. Adopted only where nothing is chosen
  // here: a second phone is not asked again, and a choice made here is never
  // overridden from elsewhere.
  const choice = <T>(own: T | null, key: SyncKey, decode: (raw: string) => T | null): T | null => {
    if (own !== null) return null;
    const value = newestOf(devices, key);
    return value === undefined ? null : decode(JSON.stringify(value));
  };

  // PROFILE: carries when it was answered, so the NEWER one is kept.
  const profiles = devices
    .map((d) => (d.values.profile ? decodeProfile(JSON.stringify(d.values.profile)) : null))
    .filter((p): p is ProfileRecord => p !== null);

  return {
    others,
    saved,
    focus: choice(local.focus, "focus", decodeFocus),
    bridge: choice(local.bridge, "bridge", decodeBridgeLevel),
    difficulty: choice(local.difficulty, "difficulty", decodeDifficulty),
    profile: newerRecord(local.profile, profiles),
  };
}

// ---------------------------------------------------------------------------
// How the last attempt went — what the personal page says under "stored"
// ---------------------------------------------------------------------------

/**
 * The state of syncing on this page view.
 *
 *   idle        nothing attempted yet
 *   ok          the last request was answered; `at` is when
 *   failed      the last request did not get through (offline, or the server
 *               answered with an error). The runner keeps trying.
 *   signed-out  the server said this browser is not signed in (401/403). The
 *               runner stops, and the page has to say so: before this state
 *               existed the profile went on saying "stored with your account"
 *               while nothing was being sent.
 */
export type SyncStatus = { state: "idle" } | { state: "ok"; at: string } | { state: "failed"; at: string | null } | { state: "signed-out" };

export const SYNC_IDLE: SyncStatus = { state: "idle" };

/** What one HTTP exchange means for the status. `status` is null when the request itself failed. */
export function statusAfter(previous: SyncStatus, status: number | null, now: string): SyncStatus {
  if (status === 401 || status === 403) return { state: "signed-out" };
  if (status !== null && status >= 200 && status < 300) return { state: "ok", at: now };
  return { state: "failed", at: previous.state === "ok" || previous.state === "failed" ? previous.at : null };
}
