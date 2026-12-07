import { randomInt } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { inviteAttributions, inviteLinks, progressDevices } from "../db/schema.ts";
import { grantDays } from "./grants.ts";

/**
 * INVITING SOMEBODY INTO HEIDI: seven days of Plus for both.
 *
 * HOW IT GOES. Everybody with an account has one invite link (`linkOf`). A
 * friend opens it, makes an account and accepts the invitation (`accept`):
 * that is one row, `pending`. When the friend has finished their first real
 * session (`qualify`), both get `INVITE_DAYS` days (`grants.ts`: the end of
 * whatever each holds moves later, the plan is never lowered, so an inviter
 * on Max gets seven more days of Max).
 *
 * A FIRST REAL SESSION is one whole sitting of practice, as the server can
 * see it: the friend's own progress, synced to their account, holds at
 * least `QUALIFYING_ITEMS` asked items (a sitting is eight questions,
 * `practice/history.ts`). Opening the site, signing up or one tapped answer
 * is not it.
 *
 * WHAT GRANTS NOTHING, each with its own calm answer and never an error:
 *
 *   self               one's own link
 *   same-person        a second account of the inviter (the same address
 *                      once its `+tag` and case are removed)
 *   already-invited    a second link, later: the first one stands
 *   already-qualified  somebody who had finished a session before accepting
 *   capped             the inviter has reached `INVITE_CAP_30` rewards in
 *                      thirty days or `INVITE_CAP_LIFETIME` in all: the friend
 *                      is told thanks, the maximum is reached; nobody gets days
 *
 * An invitee who deletes their account while `pending` takes the row with
 * them (`eraseActorData`), so the inviter is granted nothing for them.
 *
 * WHAT IT COSTS IS BOUNDED TWICE: by the caps above (at most ten weeks of
 * Plus per inviter, ever), and by the franc meter, which is the same for
 * invite days as for bought ones (`config/spend.ts`). The rewards have no
 * cash value and cannot be exchanged or paid out.
 *
 * THE SWITCH: `HEIDI_INVITES_ENABLED` (`1`, `true`, `on`, `yes`). Off, which
 * is the default, no invitation is accepted and no reward is granted; links
 * that exist keep existing, and gifts and codes are not touched by it.
 */
export const INVITE_DAYS = 7;
export const INVITE_CAP_30 = 5;
export const INVITE_CAP_LIFETIME = 10;
export const QUALIFYING_ITEMS = 8;

const DAY_MS = 24 * 60 * 60_000;
const ON = new Set(["1", "true", "on", "yes"]);

export function invitesEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return ON.has(env.HEIDI_INVITES_ENABLED?.trim().toLowerCase() ?? "");
}

/** Lower case, no letters that are misread: ten characters, 50 bits, enough for a link that only names an inviter. */
const ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";
export const INVITE_CODE = /^[0-9a-hjkmnp-tv-z]{10}$/;

export function newInviteCode(): string {
  let code = "";
  for (let i = 0; i < 10; i++) code += ALPHABET[randomInt(ALPHABET.length)];
  return code;
}

/** Two addresses of one person: the same once case and a `+tag` are removed. Either missing: not known to be the same. */
export function samePerson(a: string | null | undefined, b: string | null | undefined): boolean {
  const bare = (email: string) => {
    const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
    return `${local.split("+")[0]}@${domain}`;
  };
  return Boolean(a && b && a.includes("@") && b.includes("@") && bare(a) === bare(b));
}

/** Does a synced history hold one whole sitting. */
export const isQualifyingHistory = (history: unknown): boolean => Array.isArray(history) && history.length >= QUALIFYING_ITEMS;

export type AcceptOutcome = "accepted" | "unknown" | "self" | "same-person" | "already-invited" | "already-qualified";
export type QualifyOutcome = "none" | "granted" | "capped";
export type InviteStanding = { code: string; pending: number; granted: number; grantedIn30: number; left: number };

/** The invites on a given database: the app's own, or a test's. */
export function invitesOn(database: typeof db) {
  const grantedOf = async (reader: Pick<typeof database, "select">, inviterId: string, now: Date) => {
    const [row] = await reader
      .select({
        all: sql<number>`count(*) filter (where ${inviteAttributions.outcome} = 'granted')::int`,
        recent: sql<number>`count(*) filter (where ${inviteAttributions.outcome} = 'granted' and ${inviteAttributions.qualifiedAt} > ${new Date(now.getTime() - 30 * DAY_MS).toISOString()}::timestamptz)::int`,
        pending: sql<number>`count(*) filter (where ${inviteAttributions.outcome} = 'pending')::int`,
      })
      .from(inviteAttributions)
      .where(eq(inviteAttributions.inviterId, inviterId));
    return { all: Number(row?.all ?? 0), recent: Number(row?.recent ?? 0), pending: Number(row?.pending ?? 0) };
  };
  const leftOf = (g: { all: number; recent: number }) => Math.max(0, Math.min(INVITE_CAP_30 - g.recent, INVITE_CAP_LIFETIME - g.all));

  return {
    /** This person's link code, made on first asking. */
    async linkOf(inviterId: string): Promise<string> {
      const [mine] = await database.select({ code: inviteLinks.code }).from(inviteLinks).where(eq(inviteLinks.inviterId, inviterId));
      if (mine) return mine.code;
      await database.insert(inviteLinks).values({ code: newInviteCode(), inviterId }).onConflictDoNothing();
      const [made] = await database.select({ code: inviteLinks.code }).from(inviteLinks).where(eq(inviteLinks.inviterId, inviterId));
      return made!.code;
    },

    async inviterOf(code: unknown): Promise<string | null> {
      if (typeof code !== "string" || !INVITE_CODE.test(code)) return null;
      const [row] = await database.select({ inviterId: inviteLinks.inviterId }).from(inviteLinks).where(eq(inviteLinks.code, code));
      return row?.inviterId ?? null;
    },

    /** Has this person already finished a first real session, as far as their synced progress says. */
    async hasQualified(actorId: string): Promise<boolean> {
      const rows = await database.select({ value: progressDevices.value }).from(progressDevices).where(and(eq(progressDevices.actorId, actorId), eq(progressDevices.key, "history")));
      return rows.some((row) => isQualifyingHistory(row.value));
    },

    /** The friend accepts: one pending row, or the reason there is none. `sameAsInviter`: the two accounts are one person's. */
    async accept(inviteeId: string, code: unknown, facts: { sameAsInviter: (inviterId: string) => Promise<boolean> | boolean }, now: Date = new Date()): Promise<AcceptOutcome> {
      const inviterId = await this.inviterOf(code);
      if (!inviterId) return "unknown";
      if (inviterId === inviteeId) return "self";
      if (await facts.sameAsInviter(inviterId)) return "same-person";
      const [mine] = await database.select({ inviterId: inviteAttributions.inviterId }).from(inviteAttributions).where(eq(inviteAttributions.inviteeId, inviteeId));
      // The first link stands: the same one again is simply still accepted, another one is too late.
      if (mine) return mine.inviterId === inviterId ? "accepted" : "already-invited";
      if (await this.hasQualified(inviteeId)) return "already-qualified";
      const made = await database.insert(inviteAttributions).values({ inviteeId, inviterId, createdAt: now }).onConflictDoNothing().returning({ inviteeId: inviteAttributions.inviteeId });
      return made.length ? "accepted" : "already-invited";
    },

    /** Where this friend's invitation stands, or null when they accepted none. */
    async stateOf(inviteeId: string): Promise<"pending" | "granted" | "capped" | null> {
      const [row] = await database.select({ outcome: inviteAttributions.outcome }).from(inviteAttributions).where(eq(inviteAttributions.inviteeId, inviteeId));
      return row ? (row.outcome as "pending" | "granted" | "capped") : null;
    },

    /**
     * The friend finished their first real session. One transaction: their
     * pending row is claimed, the inviter is locked so two friends finishing
     * together are counted one after the other, and both get their days or,
     * past a cap, neither does.
     */
    async qualify(inviteeId: string, now: Date = new Date()): Promise<QualifyOutcome> {
      return database.transaction(async (tx) => {
        const [row] = await tx
          .select()
          .from(inviteAttributions)
          .where(and(eq(inviteAttributions.inviteeId, inviteeId), eq(inviteAttributions.outcome, "pending")))
          .for("update");
        if (!row) return "none" as const;
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`invite:${row.inviterId}`}, 0))`);
        const outcome = leftOf(await grantedOf(tx, row.inviterId, now)) > 0 ? "granted" : "capped";
        await tx.update(inviteAttributions).set({ outcome, qualifiedAt: now }).where(eq(inviteAttributions.inviteeId, inviteeId));
        if (outcome === "granted") {
          await grantDays(tx, { actorId: inviteeId, source: "invite", ref: `friend:${inviteeId}`, days: INVITE_DAYS }, now);
          await grantDays(tx, { actorId: row.inviterId, source: "invite", ref: `invited:${inviteeId}`, days: INVITE_DAYS }, now);
        }
        return outcome;
      });
    },

    /** The inviter's own view: the link, who is still on the way, how many rewards came, how many more can. */
    async standing(inviterId: string, now: Date = new Date()): Promise<InviteStanding> {
      const g = await grantedOf(database, inviterId, now);
      return { code: await this.linkOf(inviterId), pending: g.pending, granted: g.all, grantedIn30: g.recent, left: leftOf(g) };
    },

    /** Rewards counted since a day, for the owner's numbers. */
    async grantedSince(since: Date): Promise<number> {
      const [row] = await database.select({ n: sql<number>`count(*)::int` }).from(inviteAttributions).where(and(eq(inviteAttributions.outcome, "granted"), gt(inviteAttributions.qualifiedAt, since)));
      return Number(row?.n ?? 0);
    },
  };
}

export const invites = invitesOn(db);
