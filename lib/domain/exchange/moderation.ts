import type { Run } from "../../db/run.ts";

/**
 * THE MODERATION LOG for language exchange and tutors
 * (`exchange_moderation_log`): what was done for safety, by whom, to whom.
 *
 * MODERATION ONLY. It holds codes, never a message's text: an action, two
 * account ids, and a detail that is a reason, a list of contact kinds or a
 * count. A report's excerpt lives with the report (`stammtisch_reports`).
 *
 * RETENTION: `MODERATION_RETENTION_MS`, two years. Rows older than that are
 * deleted by the next write (`logModeration`), the way the Stammtisch sweeps
 * its tables: no timer, no job, no outside service.
 *
 * THE EXCHANGE'S REPORTS GO THE SAME WAY (`purgeReports`), by the same write:
 * the privacy text says «reports and the moderation log are kept for up to 2
 * years», and until 2026-12-06 only the log was. Two kinds stay past the two
 * years, because they are still needed: a report nobody has decided yet (an
 * open case), and every report about somebody removed for good
 * (`exchange_bans`), which is the record of why. Deleting is enough: a ban is
 * its own row and points at no report, so nothing is left dangling.
 */
export const MODERATION_RETENTION_DAYS = 730;
export const MODERATION_RETENTION_MS = MODERATION_RETENTION_DAYS * 24 * 60 * 60_000;

export const MODERATION_ACTIONS = [
  "report",
  "block",
  // The one who blocked took it back (`service.unblock`).
  "unblock",
  // The reporter ended their own hiding of the person (`service.showAgain`); the report stands.
  "shown_again",
  "auto_hide",
  "contact_refused",
  "contact_flagged",
  "payment_refused",
  "profile_hidden",
  "profile_shown",
  "profile_deleted",
  // Heidi read a rude line and offered kind versions instead of delivering it (`tone.ts`): the code only, never either line.
  // Its detail is null, or a harm code when the softened line was a threat or self-harm (`harm.ts`, `HARM_CODES`).
  "tone_rewritten",
  // The writer sent one of Heidi's kind versions (`tone_picked`), or went back and wrote the line again (`tone_edited`). Codes only.
  "tone_picked",
  "tone_edited",
  // The owner confirmed a report: removed from the exchange for good (`service.removeForGood`).
  "removed",
  "tutor_joined",
  "tutor_stopped",
  "tutor_text_refused",
  // Study groups and playing together (`social/moderation.ts`): a report, a block, the owner's removal.
  "group_report",
  "group_block",
  "group_removed",
  "play_report",
  "play_removed",
] as const;
export type ModerationAction = (typeof MODERATION_ACTIONS)[number];

export type ModerationEntry = { action: ModerationAction; actorId: string; targetId?: string | null; detail?: string | null };

const iso = (now: number) => new Date(now).toISOString();

/**
 * Delete the exchange's decided reports made before `before`, excerpt and all
 * (`table_id` `exchange` or `exchange:<conversation>`; a table's reports are
 * the Stammtisch's). Kept: an open one, and any about a removed account.
 */
export async function purgeReports(run: Run, before: number): Promise<void> {
  await run(
    `DELETE FROM stammtisch_reports r WHERE r.created_at < $1 AND r.resolved_at IS NOT NULL AND (r.table_id = 'exchange' OR r.table_id LIKE 'exchange:%') AND NOT EXISTS (SELECT 1 FROM exchange_bans x WHERE x.actor_id = r.reported_id)`,
    [iso(before)],
  );
}

/** Write one entry, and delete every entry, and every decided exchange report, past the retention period. */
export async function logModeration(run: Run, entry: ModerationEntry, now: number): Promise<void> {
  await run(`DELETE FROM exchange_moderation_log WHERE at < $1`, [iso(now - MODERATION_RETENTION_MS)]);
  await purgeReports(run, now - MODERATION_RETENTION_MS);
  await run(`INSERT INTO exchange_moderation_log (at, action, actor_id, target_id, detail) VALUES ($1, $2, $3, $4, $5)`, [
    iso(now),
    entry.action,
    entry.actorId,
    entry.targetId ?? null,
    entry.detail ?? null,
  ]);
}

/** The entries about one account, newest first: for whoever decides a report. */
export async function moderationOf(run: Run, targetId: string, limit = 100): Promise<{ at: number; action: string; actorId: string; detail: string | null }[]> {
  const rows = await run(`SELECT at, action, actor_id, detail FROM exchange_moderation_log WHERE target_id = $1 OR actor_id = $1 ORDER BY at DESC LIMIT $2`, [targetId, limit]);
  return rows.map((row) => ({
    at: row.at instanceof Date ? row.at.getTime() : new Date(String(row.at)).getTime(),
    action: String(row.action),
    actorId: String(row.actor_id),
    detail: row.detail === null || row.detail === undefined ? null : String(row.detail),
  }));
}

export type ModerationRow = { id: number; at: number; action: string; actorId: string; targetId: string | null; detail: string | null };

/** The newest entries, for the owner's screen: ids and codes, nothing else is in the table. */
export async function recentModeration(run: Run, limit = 100): Promise<ModerationRow[]> {
  const rows = await run(`SELECT id, at, action, actor_id, target_id, detail FROM exchange_moderation_log ORDER BY at DESC, id DESC LIMIT $1`, [Math.max(1, Math.min(500, limit))]);
  return rows.map((row) => ({
    id: Number(row.id),
    at: row.at instanceof Date ? row.at.getTime() : new Date(String(row.at)).getTime(),
    action: String(row.action),
    actorId: String(row.actor_id),
    targetId: row.target_id === null || row.target_id === undefined ? null : String(row.target_id),
    detail: row.detail === null || row.detail === undefined ? null : String(row.detail),
  }));
}
