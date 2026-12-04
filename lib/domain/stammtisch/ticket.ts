import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * A SUGGESTION, SIGNED. When Heidi shows somebody their line in Zurich German
 * (`decide.ts`, `suggest`), she has already screened it. Sending exactly that
 * line should not be screened and paid for a second time, and the server
 * must not take the browser's word that a line was hers.
 *
 * So the suggestion travels with a ticket: an HMAC over the table, the
 * person and the line, good for a few minutes. A line sent with its ticket
 * is delivered as `suggested` with no model call. Any change to the line
 * breaks the ticket, and the edited line goes through the pipeline like any
 * other, which is right: retyping it is the practice.
 */
export const TICKET_MS = 5 * 60_000;

function sign(secret: string, tableId: string, actorId: string, line: string, expires: number): string {
  return createHmac("sha256", secret).update(`stammtisch\n${tableId}\n${actorId}\n${expires}\n${line}`).digest("base64url");
}

export function ticketFor(secret: string, tableId: string, actorId: string, line: string, now: number): string {
  const expires = now + TICKET_MS;
  return `${expires}.${sign(secret, tableId, actorId, line, expires)}`;
}

export function ticketValid(secret: string, tableId: string, actorId: string, line: string, ticket: unknown, now: number): boolean {
  if (!secret || typeof ticket !== "string") return false;
  const dot = ticket.indexOf(".");
  const expires = Number(ticket.slice(0, dot));
  if (dot < 1 || !Number.isFinite(expires) || expires < now || expires > now + TICKET_MS) return false;
  const given = Buffer.from(ticket.slice(dot + 1));
  const wanted = Buffer.from(sign(secret, tableId, actorId, line, expires));
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
