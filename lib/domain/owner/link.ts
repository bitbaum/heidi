import { createHmac, timingSafeEqual } from "node:crypto";
import type { Run } from "../../db/run.ts";

/**
 * Making a signed-in account an owner by mail, with no change on the server.
 *
 * WHY. The owner signs in through OrangeCat, which gives Heidi an address of
 * its own making (`…@orangecat.invalid`), so `OWNER_EMAILS` can never match
 * them, and the only other way in was a line in the server's env file: a
 * terminal, the box's address and a key, from a phone. On 2026-11-29 that
 * page met the owner, and it was the wrong thing to ask of anybody.
 *
 * HOW. The account asks; a link goes to every address in `OWNER_EMAILS`;
 * whoever opens it in that mailbox makes THAT account an owner. Holding the
 * owner mailbox is what `OWNER_EMAILS` already trusts, so nothing is trusted
 * that was not before. The link names the account and expires in an hour; it
 * is signed with the session secret under its own label, so no other token of
 * this site is one.
 */
const LABEL = "owner-link";
export const LINK_TTL_MS = 60 * 60 * 1000;

function sign(payload: string, secret: string): string {
  return createHmac("sha256", `${secret}:${LABEL}`).update(payload).digest("base64url");
}

export function linkToken(actorId: string, now: Date, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ a: actorId, e: now.getTime() + LINK_TTL_MS })).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** The account a genuine, unexpired link names; null for anything else. */
export function readLinkToken(token: string | null | undefined, now: Date, secret: string): string | null {
  if (!token || !secret) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const want = Buffer.from(sign(payload, secret));
  const got = Buffer.from(mac);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try {
    const { a, e } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { a?: unknown; e?: unknown };
    if (typeof a !== "string" || !a || typeof e !== "number" || now.getTime() > e) return null;
    return a;
  } catch {
    return null;
  }
}

export async function isLinkedOwner(run: Run, actorId: string): Promise<boolean> {
  const rows = await run(`select 1 from owner_links where actor_id = $1`, [actorId]);
  return rows.length > 0;
}

export async function linkOwner(run: Run, actorId: string, confirmedBy: string): Promise<void> {
  await run(`insert into owner_links (actor_id, confirmed_by) values ($1, $2) on conflict (actor_id) do nothing`, [actorId, confirmedBy]);
}

/** «c•••@example.org» from «cato@example.org»: enough for the owner to know which mailbox to open, not enough to read it off the page. */
export function maskAddress(address: string): string {
  const [name, domain] = address.split("@");
  if (!name || !domain) return "•••";
  return `${name[0]}•••@${domain}`;
}
