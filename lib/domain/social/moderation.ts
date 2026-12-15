import type { Run } from "../../db/run.ts";
import { cleanPrivate } from "../exchange/service.ts";
import { REPORT_NOTE_MAX } from "../exchange/report-note.ts";
import { logModeration } from "../exchange/moderation.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { REPORT_LINES, REPORT_REASONS, type ReportReason } from "../stammtisch/service.ts";

/**
 * REPORT AND BLOCK FOR STUDY GROUPS AND PLAYING TOGETHER (PRD T03), on the
 * patterns the Stammtisch and the exchange already use, so there is one queue
 * and one log and not three:
 *
 *   a report    goes to the owner's queue (`stammtisch_reports`), with a
 *               `table_id` that says where it came from: `group:<id>` or
 *               `play:challenge:<id>` / `play:room:<code>`; the excerpt keeps
 *               the reported person's last lines in that group (a player's
 *               only words are their name), and the reporter's own note
 *   a block     `stammtisch_blocks`, the same row the Stammtisch and the
 *               exchange read: blocked once, apart everywhere. In a group the
 *               two no longer see each other's messages, either way round
 *   the log     `exchange_moderation_log`: codes, never text
 *   a decision  the owner's `removed` takes the person out of that group
 *               (`left_at`), or deletes that name's entries in that game;
 *               `dismissed` and `suspended` are the Stammtisch's own
 *
 * Players have no account (`lib/domain/play`): a reported player is their
 * name in that game (`play:<kind>:<id>:<name>` as the reported id, which
 * matches no account), and hiding a name is the reader's own device's
 * (`play/device.ts`, `hidden`).
 */

export const GROUP_TABLE = (groupId: string) => `group:${groupId}`;
export const PLAY_TABLE = (kind: PlayKind, id: string) => `play:${kind}:${id}`;
export type PlayKind = "challenge" | "room";

const reasonOf = (raw: unknown): ReportReason | null => ((REPORT_REASONS as readonly unknown[]).includes(raw) ? (raw as ReportReason) : null);
const noteOf = (raw: unknown): string | null => {
  const written = cleanPrivate(raw);
  return written ? Array.from(written).slice(0, REPORT_NOTE_MAX).join("") : null;
};

/** Everybody this person is apart from: they blocked them, or were blocked by them. */
export async function blockedAround(run: Run, actorId: string): Promise<Set<string>> {
  const rows = await run(
    `SELECT blocked_id AS other FROM stammtisch_blocks WHERE actor_id = $1 UNION SELECT actor_id AS other FROM stammtisch_blocks WHERE blocked_id = $1`,
    [actorId],
  );
  return new Set(rows.map((r) => String(r.other)));
}

export type GroupReportResult = { ok: true; reported: boolean; blocked: boolean } | { ok: false; error: "bad" | "gone" };

/**
 * A member reports another member of the same group, blocks them, or both.
 * Both must be in the group now (an active row in `group_members`); the
 * caller checks nothing else. Nobody reports or blocks themselves, or Heidi.
 */
export async function reportGroupMember(
  run: Run,
  given: { groupId: string; reporterId: string; member: unknown; reason?: unknown; note?: unknown; block?: unknown },
  now: number,
): Promise<GroupReportResult> {
  if (typeof given.member !== "string" || given.member === given.reporterId) return { ok: false, error: "bad" };
  const reason = reasonOf(given.reason);
  const block = given.block === true;
  if (!reason && !block) return { ok: false, error: "bad" };
  const members = await run(`SELECT actor_id, display_name FROM group_members WHERE group_id = $1 AND left_at IS NULL AND actor_id = ANY($2::text[])`, [
    given.groupId,
    [given.reporterId, given.member],
  ]);
  const target = members.find((m) => String(m.actor_id) === given.member);
  if (members.length !== 2 || !target) return { ok: false, error: "gone" };
  if (reason) {
    const lines = await run(`SELECT body, created_at FROM group_messages WHERE group_id = $1 AND author_id = $2 ORDER BY created_at DESC LIMIT $3`, [
      given.groupId,
      given.member,
      REPORT_LINES,
    ]);
    const note = noteOf(given.note);
    const at = new Date(now).toISOString();
    const excerpt = [
      ...[...lines].reverse().map((l: Record<string, unknown>) => ({ body: String(l.body), flag: "ok", at: new Date(l.created_at as string | Date).toISOString() })),
      ...(note ? [{ body: note, flag: "note", at }] : []),
    ];
    await stammtisch.addReport(run, { tableId: GROUP_TABLE(given.groupId), reporterId: given.reporterId, reportedId: given.member, reportedName: String(target.display_name), reason, excerpt }, now);
    await logModeration(run, { action: "group_report", actorId: given.reporterId, targetId: given.member, detail: reason }, now);
  }
  if (block) {
    await stammtisch.block(run, given.reporterId, given.member, now);
    await logModeration(run, { action: "group_block", actorId: given.reporterId, targetId: given.member }, now);
  }
  return { ok: true, reported: reason !== null, blocked: block };
}

export type PlayReportResult = { ok: true } | { ok: false; error: "bad" | "gone" };

/**
 * Somebody reports a name on a challenge's board or in a live room. The name
 * must be in that game. `reporterId` is the account when signed in, else
 * `anonymous` (a game needs no account; the route limits by address).
 */
export async function reportPlayer(
  run: Run,
  given: { kind: unknown; id: unknown; nickname: unknown; reason: unknown; reporterId: string },
  now: number,
): Promise<PlayReportResult> {
  const kind = given.kind === "challenge" || given.kind === "room" ? given.kind : null;
  const reason = reasonOf(given.reason);
  if (!kind || !reason || typeof given.id !== "string" || typeof given.nickname !== "string" || !given.nickname.trim()) return { ok: false, error: "bad" };
  const found =
    kind === "challenge"
      ? await run(`SELECT 1 FROM play_challenge_players WHERE challenge_id = $1 AND nickname = $2 LIMIT 1`, [given.id, given.nickname])
      : await run(`SELECT 1 FROM play_room_players WHERE room_code = $1 AND nickname = $2 LIMIT 1`, [given.id, given.nickname]);
  if (found.length === 0) return { ok: false, error: "gone" };
  const table = PLAY_TABLE(kind, given.id);
  await stammtisch.addReport(
    run,
    { tableId: table, reporterId: given.reporterId, reportedId: `${table}:${given.nickname}`, reportedName: given.nickname, reason, excerpt: [{ body: given.nickname, flag: "ok", at: new Date(now).toISOString() }] },
    now,
  );
  await logModeration(run, { action: "play_report", actorId: given.reporterId, targetId: `${table}:${given.nickname}`, detail: reason }, now);
  return { ok: true };
}

/**
 * The owner confirms a report from a group or a game: the person leaves that
 * group (they can come back only through a new link), or that name's entries
 * in that game are deleted. False when the id is no open report of either
 * kind; the Stammtisch's and the exchange's own reports are decided by their
 * own functions.
 */
export async function removeReported(run: Run, reportId: string, ownerId: string, now: number): Promise<boolean> {
  const [report] = await run(`SELECT table_id, reported_id, reported_name FROM stammtisch_reports WHERE id = $1 AND resolved_at IS NULL`, [reportId]);
  if (!report) return false;
  const table = String(report.table_id);
  if (table.startsWith("group:")) {
    await run(`UPDATE group_members SET left_at = $3 WHERE group_id = $1 AND actor_id = $2 AND left_at IS NULL`, [table.slice("group:".length), String(report.reported_id), new Date(now).toISOString()]);
    await logModeration(run, { action: "group_removed", actorId: ownerId, targetId: String(report.reported_id) }, now);
  } else if (table.startsWith("play:challenge:")) {
    await run(`DELETE FROM play_challenge_players WHERE challenge_id = $1 AND nickname = $2`, [table.slice("play:challenge:".length), String(report.reported_name)]);
    await logModeration(run, { action: "play_removed", actorId: ownerId, targetId: String(report.reported_id) }, now);
  } else if (table.startsWith("play:room:")) {
    await run(`DELETE FROM play_room_players WHERE room_code = $1 AND nickname = $2`, [table.slice("play:room:".length), String(report.reported_name)]);
    await logModeration(run, { action: "play_removed", actorId: ownerId, targetId: String(report.reported_id) }, now);
  } else return false;
  await run(`UPDATE stammtisch_reports SET resolved_at = $2, resolution = 'removed' WHERE id = $1`, [reportId, new Date(now).toISOString()]);
  return true;
}
