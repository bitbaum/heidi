import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Run } from "../../db/run.ts";
import { LENSES, type LensId } from "../../kits/metrics/lenses.ts";

/**
 * KEYS FOR OUTSIDE READERS of the metrics feed (`metric_shares`,
 * `/api/metrics/v1`, made on `/manage/money/sharing`).
 *
 * A key is 32 random bytes, shown ONCE when it is made; only its SHA-256 is
 * kept, so a copy of the database opens nothing. Each key has a reader's name
 * (`label`), the lens they see, an optional end date, and can be revoked at
 * once. One read per key every ten seconds: an investor's model polling in a
 * loop cannot make the server compute the books a hundred times a second.
 */

export const KEY_PREFIX = "mk_";
const MIN_GAP_SECONDS = 10;
const LENS_IDS = new Set<string>(LENSES.map((l) => l.id));

export type Share = { id: string; label: string; lens: LensId; createdAt: Date; expiresAt: Date | null; revokedAt: Date | null; lastUsedAt: Date | null; uses: number };

export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

/** Makes a key; returns it once, with its id. Null for an empty name, an unknown lens or an end date not in the future. */
export async function makeShare(run: Run, input: { label: string; lens: string; days: number | null }, actorId: string, now: Date = new Date()): Promise<{ id: string; key: string } | null> {
  const label = input.label.trim().slice(0, 80);
  if (!label || !LENS_IDS.has(input.lens)) return null;
  if (input.days !== null && (!Number.isInteger(input.days) || input.days < 1 || input.days > 3660)) return null;
  const id = randomUUID();
  const key = KEY_PREFIX + randomBytes(32).toString("base64url");
  const expires = input.days === null ? null : new Date(now.getTime() + input.days * 86_400_000).toISOString();
  await run(`insert into metric_shares (id, label, lens, token_hash, created_by, expires_at) values ($1, $2, $3, $4, $5, $6)`, [id, label, input.lens, hashKey(key), actorId, expires]);
  return { id, key };
}

export async function listShares(run: Run): Promise<Share[]> {
  const rows = await run(`select id, label, lens, created_at, expires_at, revoked_at, last_used_at, uses from metric_shares order by revoked_at is not null, created_at desc`, []);
  const date = (v: unknown) => (v ? new Date(v as string) : null);
  return rows.map((r) => ({ id: String(r.id), label: String(r.label), lens: r.lens as LensId, createdAt: new Date(r.created_at as string), expiresAt: date(r.expires_at), revokedAt: date(r.revoked_at), lastUsedAt: date(r.last_used_at), uses: Number(r.uses) }));
}

export async function revokeShare(run: Run, id: string, now: Date = new Date()): Promise<void> {
  await run(`update metric_shares set revoked_at = $2 where id = $1 and revoked_at is null`, [id, now.toISOString()]);
}

/**
 * The reader behind a key, counting the read, in one statement.
 * `denied`: no such key, revoked or expired (the caller cannot tell which). `wait`: read less than ten seconds ago.
 */
export async function readWithKey(run: Run, key: string, now: Date = new Date()): Promise<{ ok: true; share: { id: string; label: string; lens: LensId } } | { ok: false; reason: "denied" | "wait" }> {
  if (!key.startsWith(KEY_PREFIX) || key.length > 100) return { ok: false, reason: "denied" };
  const hash = hashKey(key);
  const at = now.toISOString();
  const rows = await run(
    `update metric_shares set uses = uses + 1, last_used_at = $2
      where token_hash = $1 and revoked_at is null and (expires_at is null or expires_at > $2::timestamptz)
        and (last_used_at is null or last_used_at <= $2::timestamptz - make_interval(secs => $3))
      returning id, label, lens`,
    [hash, at, MIN_GAP_SECONDS],
  );
  if (rows[0]) return { ok: true, share: { id: String(rows[0].id), label: String(rows[0].label), lens: rows[0].lens as LensId } };
  const live = await run(`select 1 from metric_shares where token_hash = $1 and revoked_at is null and (expires_at is null or expires_at > $2::timestamptz)`, [hash, at]);
  return { ok: false, reason: live.length ? "wait" : "denied" };
}
