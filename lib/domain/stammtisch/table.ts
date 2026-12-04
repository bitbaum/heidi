import { randomBytes } from "node:crypto";
import type { Rulebook } from "./rulebook.ts";

/**
 * A table, as rules with no clock and no database.
 *
 * NOTHING RUNS ON A TIMER, like a live round (`play/room.ts`): every phone
 * at a table asks what changed about once a second and a half, and whatever
 * is due is done by the request that notices. Heidi sits down when a poll
 * finds somebody has waited long enough; a table nobody has touched is gone
 * the next time anybody asks for one.
 *
 * Pure: every function is given `now`.
 */
export const KINDS = ["pair", "group"] as const;
export type Kind = (typeof KINDS)[number];

export const isKind = (value: unknown): value is Kind => value === "pair" || value === "group";

export function seatsFor(rules: Rulebook, kind: Kind): number {
  return kind === "pair" ? 2 : rules.tables.groupSeats;
}

/** How often a phone asks whether anything changed. */
export const POLL_MS = 1_500;

/** A person is written down as seen at most this often: a poll a second must not be a write a second. */
export const SEEN_EVERY_MS = 10_000;

/** Somebody not seen for this long is away: they are not waited for, and nobody new is seated with them alone. */
export const AWAY_MS = 30_000;

export function here(seat: { seenAt: number; leftAt: number | null }, now: number): boolean {
  return seat.leftAt === null && now - seat.seenAt <= AWAY_MS;
}

export function idleMs(rules: Rulebook): number {
  return rules.tables.idleMinutes * 60_000;
}

/** Whether Heidi sits down now: somebody has been alone at an open table for as long as the rulebook says. */
export function heidiSitsDown(rules: Rulebook, table: { heidi: boolean; createdAt: number }, humansHere: number, now: number): boolean {
  const after = rules.tables.heidiAfterSeconds;
  return !table.heidi && after > 0 && humansHere === 1 && now - table.createdAt >= after * 1000;
}

/** A table's id: 16 url-safe characters, 96 bits. For a table shared by link, the link is the key. */
export function tableId(): string {
  return randomBytes(12).toString("base64url");
}

export function isTableId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16}$/.test(value);
}

/** Heidi's author id on a message. No account can have it. */
export const HEIDI = "heidi";
