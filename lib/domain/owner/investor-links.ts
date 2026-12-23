import { randomBytes, randomUUID } from "node:crypto";
import type { Interest } from "../../config/investors.ts";
import type { Run } from "../../db/run.ts";

/**
 * SENDING THE PRESENTATION TO SOMEBODY (`investor_links`,
 * `/manage/investors`): a link per person, no password, an optional end date,
 * revoked at once, with a count of how often it was opened.
 */

export type InvestorLink = {
  id: string;
  label: string;
  interest: Interest;
  token: string;
  createdAt: Date;
  expiresAt: Date | null;
  revokedAt: Date | null;
  lastOpenedAt: Date | null;
  opens: number;
};

export const INTERESTS: readonly Interest[] = ["invest", "buy", "both"];
/** Days a link may be made for; null is until revoked. */
export const LINK_DAYS = [30, 90, null] as const;

const TOKEN = /^[A-Za-z0-9_-]{22}$/;
const isInterest = (v: unknown): v is Interest => (INTERESTS as readonly unknown[]).includes(v);

export type LinkInput = { label: string; interest: string; days: number | null };

/** Makes a link. Null for an empty name, an unknown interest or a duration that is not offered. */
export async function makeInvestorLink(run: Run, input: LinkInput, actorId: string, now: Date = new Date()): Promise<{ id: string; token: string } | null> {
  const label = input.label.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!label || !isInterest(input.interest) || !(LINK_DAYS as readonly (number | null)[]).includes(input.days)) return null;
  const id = randomUUID();
  const token = randomBytes(16).toString("base64url");
  const expires = input.days === null ? null : new Date(now.getTime() + input.days * 86_400_000).toISOString();
  await run(`insert into investor_links (id, label, interest, token, created_by, created_at, expires_at) values ($1, $2, $3, $4, $5, $6, $7)`, [id, label, input.interest, token, actorId, now.toISOString(), expires]);
  return { id, token };
}

const date = (v: unknown) => (v ? new Date(v as string) : null);
const linkOf = (r: Record<string, unknown>): InvestorLink => ({
  id: String(r.id),
  label: String(r.label),
  interest: isInterest(r.interest) ? r.interest : "invest",
  token: String(r.token),
  createdAt: new Date(r.created_at as string),
  expiresAt: date(r.expires_at),
  revokedAt: date(r.revoked_at),
  lastOpenedAt: date(r.last_opened_at),
  opens: Number(r.opens),
});

export const isLive = (link: InvestorLink, now: Date): boolean => !link.revokedAt && (link.expiresAt === null || link.expiresAt > now);

/** Every link, the working ones first, newest first. */
export async function listInvestorLinks(run: Run): Promise<InvestorLink[]> {
  return (await run(`select * from investor_links order by revoked_at is not null, created_at desc`, [])).map(linkOf);
}

export async function revokeInvestorLink(run: Run, id: string, now: Date = new Date()): Promise<void> {
  await run(`update investor_links set revoked_at = $2 where id = $1 and revoked_at is null`, [id, now.toISOString()]);
}

/**
 * The link behind a token, or null: no such link, revoked or expired, and the
 * reader is not told which. `count` is false for a link preview and for the
 * owner looking at their own link.
 */
export async function openInvestorLink(run: Run, token: string, count: boolean, now: Date = new Date()): Promise<InvestorLink | null> {
  if (!TOKEN.test(token)) return null;
  const rows = await run(`select * from investor_links where token = $1`, [token]);
  const link = rows[0] ? linkOf(rows[0]) : null;
  if (!link || !isLive(link, now)) return null;
  if (count) await run(`update investor_links set opens = opens + 1, last_opened_at = $2 where id = $1`, [link.id, now.toISOString()]);
  return link;
}

/**
 * Whether a request comes from an app that is only building a preview.
 * WhatsApp, iMessage, Telegram and Slack fetch a link the moment it is pasted:
 * counted, every link would read "opened" before anybody opened it.
 */
export const isPreviewFetch = (userAgent: string | null): boolean =>
  !userAgent || /bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|slack|discord|skype|curl|wget/i.test(userAgent);
