import { createHash, randomBytes } from "node:crypto";
import { and, asc, eq, gt, inArray, isNull, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { SPEND_WINDOW_MS } from "../../config/spend.ts";
import { checks, entitlementGrants, organisations, orgMembers, orgMessages, orgRequests, spendLedger, studyGroups } from "../../db/schema.ts";
import { coveredCourses, readCourseList } from "../../pay/courses.ts";
import { grantDays } from "../../pay/grants.ts";
import { seatEnd } from "./journey.ts";
import { isHelps, teamVoice, type Helps, type TeamVoice, type Voice } from "./voice.ts";
import { PER_DOMAIN, PER_DOMAIN_DAYS, SELF_CAP_MICRO, SELF_DAYS, SELF_SEATS, SELF_STARTED, START_LINK_DAYS, START_REMIND_DAYS, domainOf } from "./self-start.ts";

/**
 * ORGANISATIONS AS CUSTOMERS (`organisations`, `org_members` in the schema).
 *
 * The owner makes an organisation in the back office and gets two links:
 *   - the ADMIN link, for the person who runs the pilot on the
 *     organisation's side. The first signed-in person to open it becomes the
 *     admin, and the link is spent (only its hash is kept);
 *   - the JOIN link, which the admin hands to staff. Joining takes a seat and
 *     gives `pass_days` of the pass, once per person and organisation. The
 *     admin sees it on their page and can replace it, as a group's invite.
 *
 * WHAT THE ADMIN SEES OF A MEMBER (said on the join page before anybody
 * joins): their name, when they joined, and whether they have done each
 * check. Scores only as averages, from three people up (`orgCheck`). Never
 * answers, chats or what anybody practised.
 *
 * Seats count members, not the admin: a trainer who runs the pilot does not
 * take a learner's place. The join link leaves an admin an admin.
 */

export const MIN_SEATS = 1;
export const MAX_SEATS = 500;
export const MIN_PASS_DAYS = 7;
export const MAX_PASS_DAYS = 400;
export const MAX_ORG_NAME = 80;
/** Averages need at least this many people, so nobody's score can be read off them (as for teams). */
export const MIN_FOR_AVERAGE = 3;

export type NewOrg = { name: string; sector: string; seats: number; passDays: number; courses?: string[] };

/**
 * `courses`: the explicit list a seat gives (AI07). `monthlyCapMicro`: the
 * admin's cap on what all members' billed model calls may cost in any thirty
 * days, in millionths of a franc; null for none.
 */
export type Org = {
  id: string;
  name: string;
  sector: string;
  seats: number;
  passDays: number;
  course: string;
  courses: string[];
  monthlyCapMicro: number | null;
  /** The owner stopped it: nobody joins any more. */
  stopped: boolean;
  /** Opened from a request without the owner (`self-start.ts`). */
  selfStarted: boolean;
  /** The lead wants the pilot's mails; only one made from a request has any (`lead-mails.ts`). */
  leadMails: boolean;
  fromRequest: boolean;
  joinToken: string;
  createdAt: string;
};

/** One course's check in an organisation: who sat which form, and the averages. */
export type CourseChecks = { done: Map<string, { before: boolean; after: boolean }>; figures: OrgCheck };

/**
 * Each course is counted on its own: a score in High German says nothing about
 * French, so the two never share an average, and the smallest group an average
 * is shown for (`orgCheck`) holds in each course separately.
 */
export function checksPerCourse<R extends Parameters<typeof orgCheck>[0][number] & { course: string }>(courses: readonly string[], rows: readonly R[]): Map<string, CourseChecks> {
  return new Map(
    courses.map((course) => {
      const own = rows.filter((row) => row.course === course);
      const done: CourseChecks["done"] = new Map();
      for (const row of own) {
        const d = done.get(row.actorId) ?? { before: false, after: false };
        if (row.form === "before") d.before = true;
        if (row.form === "after") d.after = true;
        done.set(row.actorId, d);
      }
      return [course, { done, figures: orgCheck(own) }];
    }),
  );
}

/** The largest cap an admin can set, in francs per thirty days: a typo must not read as a blank cheque. */
export const MAX_ORG_CAP_CHF = 5_000;

/**
 * The admin's form: francs per thirty days, or empty for no organisation cap.
 * `undefined` when the value is not a number in range (the form is refused).
 */
export function readOrgCap(raw: unknown): number | null | undefined {
  const text = typeof raw === "string" ? raw.trim().replace(",", ".") : raw === null || raw === undefined ? "" : String(raw);
  if (text === "") return null;
  const francs = Number(text);
  if (!Number.isFinite(francs) || francs < 0 || francs > MAX_ORG_CAP_CHF) return undefined;
  return Math.round(francs * 1_000_000);
}

export type OrgMember = { actorId: string; displayName: string; role: "admin" | "member"; joinedAt: string };

export type JoinOutcome =
  | { outcome: "joined"; org: Org; until: string | null }
  | { outcome: "already"; org: Org }
  | { outcome: "full"; org: Org }
  | { outcome: "unknown" };

/** What a request opens: the same bounded pilot whether it opens by itself or the owner said yes (`self-start.ts`). */
function pilotFrom(request: typeof orgRequests.$inferSelect, sectors: readonly string[], adminHash: string, now: Date): typeof organisations.$inferInsert {
  const courses = readCourseList(undefined);
  return {
    name: request.organisation.slice(0, MAX_ORG_NAME),
    // An area with no situations of its own starts with everyday ones, as in the back office.
    sector: sectors.includes(request.sector) ? request.sector : "everyday",
    seats: SELF_SEATS,
    passDays: SELF_DAYS,
    course: courses[0]!,
    courses,
    monthlyCapMicro: SELF_CAP_MICRO,
    adminToken: adminHash,
    joinToken: newToken(),
    requestId: request.id,
    createdBy: SELF_STARTED,
    createdAt: now,
  };
}

export type StartOutcome =
  | { outcome: "open"; first: boolean; adminToken: string; org: Org }
  | { outcome: "running"; orgId: string }
  /** The domain opened its share already: the owner decides. */
  | { outcome: "ask" }
  | { outcome: "unknown" };

export type PilotLead = { org: Org; to: string; name: string; locale: string; claimedAt: string; mailed: string[] };

/** Reads the owner's form; null when anything is missing or out of range. */
export function readNewOrg(raw: unknown, sectors: readonly string[]): NewOrg | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const name = typeof r.name === "string" ? r.name.trim().replace(/\s+/g, " ") : "";
  const sector = typeof r.sector === "string" ? r.sector : "";
  const seats = Number(r.seats);
  const passDays = Number(r.passDays);
  if (name.length < 2 || name.length > MAX_ORG_NAME) return null;
  if (!sectors.includes(sector)) return null;
  if (!Number.isInteger(seats) || seats < MIN_SEATS || seats > MAX_SEATS) return null;
  if (!Number.isInteger(passDays) || passDays < MIN_PASS_DAYS || passDays > MAX_PASS_DAYS) return null;
  return { name, sector, seats, passDays, courses: readCourseList(r.courses) };
}

/** A link secret: 192 random bits, URL-safe. */
export function newToken(): string {
  return randomBytes(24).toString("base64url");
}

/** Links are kept as hashes: a copy of the database opens nothing. */
export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");

export function isToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32}$/.test(value);
}

type Row = typeof organisations.$inferSelect;
const orgOf = (row: Row): Org => ({
  id: row.id,
  name: row.name,
  sector: row.sector,
  seats: row.seats,
  passDays: row.passDays,
  course: row.course,
  courses: coveredCourses(row),
  monthlyCapMicro: row.monthlyCapMicro ?? null,
  joinToken: row.joinToken,
  stopped: row.stoppedAt !== null,
  selfStarted: row.createdBy === SELF_STARTED,
  leadMails: row.leadMails,
  fromRequest: row.requestId !== null,
  createdAt: row.createdAt.toISOString(),
});

/** The averages of the first sitting of each check form, from `MIN_FOR_AVERAGE` people up; null below. */
export type OrgCheck = { before: { mean: number; n: number } | null; after: { mean: number; n: number } | null; change: { mean: number; n: number } | null };

export function orgCheck(rows: readonly { actorId: string; form: string; score: number; total: number }[]): OrgCheck {
  const byPerson = new Map<string, { before?: number; after?: number }>();
  for (const r of rows) {
    if (r.total <= 0) continue;
    const p = byPerson.get(r.actorId) ?? {};
    // On a scale of ten, so two forms of different length still compare.
    const score = (r.score / r.total) * 10;
    if (r.form === "before" && p.before === undefined) p.before = score;
    if (r.form === "after" && p.after === undefined) p.after = score;
    byPerson.set(r.actorId, p);
  }
  const mean = (xs: number[]) => (xs.length >= MIN_FOR_AVERAGE ? { mean: Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10, n: xs.length } : null);
  const people = [...byPerson.values()];
  return {
    before: mean(people.flatMap((p) => (p.before === undefined ? [] : [p.before]))),
    after: mean(people.flatMap((p) => (p.after === undefined ? [] : [p.after]))),
    change: mean(people.flatMap((p) => (p.before === undefined || p.after === undefined ? [] : [p.after - p.before]))),
  };
}

/** The organisations on a given database: the app's own, or a test's. */
export function orgsOn(database: typeof db) {
  const activeMembers = (orgId: string) =>
    database
      .select({ n: sql<number>`count(*)::int` })
      .from(orgMembers)
      .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)));

  return {
    /** A new organisation, and the two links. The admin link is returned here only. */
    async create(input: NewOrg & { createdBy: string; requestId?: string; monthlyCapMicro?: number }, now = new Date()): Promise<{ org: Org; adminToken: string }> {
      const adminToken = newToken();
      const courses = input.courses?.length ? input.courses : readCourseList(undefined);
      const [row] = await database
        .insert(organisations)
        .values({ ...input, course: courses[0]!, courses, adminToken: tokenHash(adminToken), joinToken: newToken(), createdAt: now })
        .returning();
      return { org: orgOf(row!), adminToken };
    },

    /** Every organisation, newest first, with seats taken: for the owner. */
    async list(): Promise<Array<Org & { taken: number; hasAdmin: boolean; claimedAt: string | null; mailed: string[] }>> {
      const rows = await database.select().from(organisations).orderBy(sql`${organisations.createdAt} desc`);
      const out = [];
      for (const row of rows) {
        const [{ n }] = (await activeMembers(row.id)) as [{ n: number }];
        const [admin] = await database
          .select({ at: orgMembers.joinedAt })
          .from(orgMembers)
          .where(and(eq(orgMembers.orgId, row.id), eq(orgMembers.role, "admin"), isNull(orgMembers.leftAt)))
          .limit(1);
        out.push({ ...orgOf(row), taken: n, hasAdmin: Boolean(admin), claimedAt: admin?.at.toISOString() ?? null, mailed: row.mailed });
      }
      return out;
    },

    /** The admin link, opened: the first person becomes admin and the link is spent. */
    async claimAdmin(token: string, who: { actorId: string; displayName: string }, now = new Date()): Promise<Org | null> {
      if (!isToken(token)) return null;
      return database.transaction(async (tx) => {
        const [row] = await tx.update(organisations).set({ adminToken: null }).where(and(eq(organisations.adminToken, tokenHash(token)), isNull(organisations.stoppedAt))).returning();
        if (!row) return null;
        await tx
          .insert(orgMembers)
          .values({ orgId: row.id, actorId: who.actorId, displayName: who.displayName, role: "admin", joinedAt: now })
          .onConflictDoUpdate({ target: [orgMembers.orgId, orgMembers.actorId], set: { role: "admin", leftAt: null } });
        // Whoever decides for the team has to be able to use it: the same days as a seat, without taking one.
        await grantDays(tx as never, { actorId: who.actorId, source: "org", ref: row.id, days: row.passDays, courses: orgOf(row).courses }, now);
        return orgOf(row);
      });
    },

    /**
     * The link from the confirmation mail, used: the pilot is open. The
     * request is locked, so a link pressed twice opens one. Pressed again
     * before anybody claimed it, it gives a new claim link (the mail can be
     * trusted, the tab was closed); afterwards it says where the page is.
     */
    async startPilot(token: string, sectors: readonly string[], now = new Date()): Promise<StartOutcome> {
      if (!isToken(token)) return { outcome: "unknown" };
      return database.transaction(async (tx) => {
        const [request] = await tx.select().from(orgRequests).where(eq(orgRequests.startToken, tokenHash(token))).for("update");
        if (!request) return { outcome: "unknown" as const };
        const [mine] = await tx.select().from(organisations).where(eq(organisations.requestId, request.id)).orderBy(asc(organisations.createdAt)).limit(1);
        const adminToken = newToken();
        if (mine) {
          if (mine.stoppedAt) return { outcome: "unknown" as const };
          if (!mine.adminToken) return { outcome: "running" as const, orgId: mine.id };
          await tx.update(organisations).set({ adminToken: tokenHash(adminToken) }).where(eq(organisations.id, mine.id));
          return { outcome: "open" as const, first: false, adminToken, org: orgOf(mine) };
        }
        if (now.getTime() - request.createdAt.getTime() > START_LINK_DAYS * 86_400_000) return { outcome: "unknown" as const };
        const domain = domainOf(request.email);
        // One at a time per domain, or two links pressed at once both see room for the last one.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${`pilot:${domain}`}))`);
        const [{ n }] = (await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(organisations)
          .innerJoin(orgRequests, eq(orgRequests.id, organisations.requestId))
          .where(and(eq(organisations.createdBy, SELF_STARTED), sql`split_part(${orgRequests.email}, '@', 2) = ${domain}`, sql`${organisations.createdAt} > ${new Date(now.getTime() - PER_DOMAIN_DAYS * 86_400_000).toISOString()}`))) as [{ n: number }];
        if (n >= PER_DOMAIN) return { outcome: "ask" as const };
        const [row] = await tx
          .insert(organisations)
          .values(pilotFrom(request, sectors, tokenHash(adminToken), now))
          .returning();
        await tx.update(orgRequests).set({ handledAt: now }).where(eq(orgRequests.id, request.id));
        return { outcome: "open" as const, first: true, adminToken, org: orgOf(row!) };
      });
    },

    /**
     * The owner says yes to a request that could not open by itself: the
     * pilot is made, and a link for the mail comes back. Pressed again, the
     * same pilot gets a new link (the first mail was lost).
     */
    async approve(requestId: string, sectors: readonly string[], now = new Date()): Promise<{ token: string; org: Org } | null> {
      return database.transaction(async (tx) => {
        const [request] = await tx.select().from(orgRequests).where(eq(orgRequests.id, requestId)).for("update");
        if (!request) return null;
        const token = newToken();
        const [mine] = await tx.select().from(organisations).where(eq(organisations.requestId, request.id)).orderBy(asc(organisations.createdAt)).limit(1);
        if (mine?.stoppedAt) return null;
        const row = mine ?? (await tx.insert(organisations).values(pilotFrom(request, sectors, tokenHash(newToken()), now)).returning())[0]!;
        await tx.update(orgRequests).set({ startToken: tokenHash(token), handledAt: now }).where(eq(orgRequests.id, request.id));
        return { token, org: orgOf(row) };
      });
    },

    /** The organisation a start link was asked for, for the page that asks before opening; null when it does not work. */
    async askedWith(token: string, now = new Date()): Promise<string | null> {
      if (!isToken(token)) return null;
      const [row] = await database
        .select({ name: orgRequests.organisation, at: orgRequests.createdAt, org: organisations.id, stopped: organisations.stoppedAt })
        .from(orgRequests)
        .leftJoin(organisations, eq(organisations.requestId, orgRequests.id))
        .where(eq(orgRequests.startToken, tokenHash(token)))
        .limit(1);
      if (!row || row.stopped) return null;
      return row.org || now.getTime() - row.at.getTime() <= START_LINK_DAYS * 86_400_000 ? row.name : null;
    },

    /**
     * Who is behind a start link nobody has used yet: the address it was sent
     * to has been proven by opening it, so the page can make their account
     * (`auth.signInProven`). Null once somebody runs the pilot.
     */
    async provenBy(token: string, now = new Date()): Promise<{ email: string; name: string } | null> {
      if (!isToken(token) || (await this.askedWith(token, now)) === null) return null;
      const [row] = await database
        .select({ email: orgRequests.email, name: orgRequests.name, org: organisations.id, unclaimed: organisations.adminToken })
        .from(orgRequests)
        .leftJoin(organisations, eq(organisations.requestId, orgRequests.id))
        .where(eq(orgRequests.startToken, tokenHash(token)))
        .limit(1);
      return row && (!row.org || row.unclaimed) ? { email: row.email, name: row.name } : null;
    },

    /**
     * Start links nobody has used for two days: each gets ONE reminder. Only a
     * hash is kept, so the reminder carries a new link and the old one stops.
     * The caller marks it once the mail was accepted.
     */
    async unstarted(now = new Date()): Promise<{ requestId: string; email: string; organisation: string; locale: string; askedAt: Date }[]> {
      const since = sql<Date>`coalesce(${orgRequests.handledAt}, ${orgRequests.createdAt})`;
      const at = (days: number) => new Date(now.getTime() - days * 86_400_000).toISOString();
      const rows = await database
        .select({ requestId: orgRequests.id, email: orgRequests.email, organisation: orgRequests.organisation, locale: orgRequests.locale, askedAt: since })
        .from(orgRequests)
        .leftJoin(organisations, eq(organisations.requestId, orgRequests.id))
        .where(and(sql`${orgRequests.startToken} is not null`, isNull(orgRequests.startRemindedAt), isNull(organisations.stoppedAt), sql`(${organisations.id} is null or ${organisations.adminToken} is not null)`, sql`${since} <= ${at(START_REMIND_DAYS)}`, sql`${orgRequests.createdAt} > ${at(START_LINK_DAYS - 1)}`));
      return rows.map((r) => ({ ...r, askedAt: new Date(r.askedAt) }));
    },

    /** The new link of a reminder that was accepted, and that it was the one. */
    async remindStart(requestId: string, token: string, now = new Date()): Promise<void> {
      await database.update(orgRequests).set({ startToken: tokenHash(token), startRemindedAt: now }).where(and(eq(orgRequests.id, requestId), isNull(orgRequests.startRemindedAt)));
    },

    /** Stopped: nobody joins or claims it and no mail goes out. Those in it keep the days they were given. */
    async setStopped(orgId: string, stopped: boolean, now = new Date()): Promise<void> {
      await database.update(organisations).set({ stoppedAt: stopped ? now : null }).where(eq(organisations.id, orgId));
    },

    async setLeadMails(orgId: string, on: boolean): Promise<void> {
      await database.update(organisations).set({ leadMails: on }).where(eq(organisations.id, orgId));
    },

    /**
     * The pilots whose lead may be written to: made from a request, claimed,
     * running, mails on. `to` is the address the request came from.
     */
    async leads(): Promise<PilotLead[]> {
      const rows = await database
        .select({ org: organisations, to: orgRequests.email, name: orgRequests.name, locale: orgRequests.locale, claimedAt: sql<Date>`min(${orgMembers.joinedAt})` })
        .from(organisations)
        .innerJoin(orgRequests, eq(orgRequests.id, organisations.requestId))
        .innerJoin(orgMembers, and(eq(orgMembers.orgId, organisations.id), eq(orgMembers.role, "admin"), isNull(orgMembers.leftAt)))
        .where(and(isNull(organisations.stoppedAt), eq(organisations.leadMails, true)))
        .groupBy(organisations.id, orgRequests.id);
      return rows.map((r) => ({ org: orgOf(r.org), to: r.to, name: r.name, locale: r.locale, claimedAt: new Date(r.claimedAt).toISOString(), mailed: r.org.mailed }));
    },

    async byId(orgId: string): Promise<Org | null> {
      const [row] = await database.select().from(organisations).where(eq(organisations.id, orgId));
      return row ? orgOf(row) : null;
    },

    /** Who asked for it: where answers go. Null for one the owner made without a request. */
    async contact(orgId: string): Promise<{ email: string; name: string; locale: string } | null> {
      const [row] = await database.select({ email: orgRequests.email, name: orgRequests.name, locale: orgRequests.locale }).from(organisations).innerJoin(orgRequests, eq(orgRequests.id, organisations.requestId)).where(eq(organisations.id, orgId));
      return row ?? null;
    },

    async markMailed(orgId: string, kind: string): Promise<void> {
      const marked = await database.update(organisations).set({ mailed: sql`array_append(${organisations.mailed}, ${kind})` }).where(and(eq(organisations.id, orgId), sql`not (${kind} = any(${organisations.mailed}))`)).returning({ id: organisations.id });
      if (marked.length > 0) await database.insert(orgMessages).values({ orgId, side: "auto", kind: "mail", body: kind });
    },

    /** The organisation behind a join link, for the page that asks before joining. */
    async byJoinToken(token: string): Promise<(Org & { taken: number }) | null> {
      if (!isToken(token)) return null;
      const [row] = await database.select().from(organisations).where(eq(organisations.joinToken, token));
      if (!row || row.stoppedAt) return null;
      const [{ n }] = (await activeMembers(row.id)) as [{ n: number }];
      return { ...orgOf(row), taken: n };
    },

    /**
     * Take a seat. The organisation's row is locked first, so two people
     * joining at once cannot both take the last seat. The pass is granted
     * once per person and organisation, however often they leave and
     * come back.
     */
    async join(token: string, who: { actorId: string; displayName: string }, now = new Date()): Promise<JoinOutcome> {
      if (!isToken(token)) return { outcome: "unknown" };
      return database.transaction(async (tx) => {
        const [row] = await tx.select().from(organisations).where(eq(organisations.joinToken, token)).for("update");
        if (!row || row.stoppedAt) return { outcome: "unknown" as const };
        const org = orgOf(row);
        const [mine] = await tx
          .select()
          .from(orgMembers)
          .where(and(eq(orgMembers.orgId, row.id), eq(orgMembers.actorId, who.actorId)));
        // The admin too: joining made them a member, and they lost the page they run the pilot from.
        if (mine && mine.leftAt === null) return { outcome: "already" as const, org };
        const [{ n }] = (await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(orgMembers)
          .where(and(eq(orgMembers.orgId, row.id), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)))) as [{ n: number }];
        if (n >= row.seats) return { outcome: "full" as const, org };
        await tx
          .insert(orgMembers)
          .values({ orgId: row.id, actorId: who.actorId, displayName: who.displayName, role: "member", joinedAt: now })
          .onConflictDoUpdate({ target: [orgMembers.orgId, orgMembers.actorId], set: { role: "member", leftAt: null, joinedAt: now, displayName: who.displayName } });
        // Null when this person had their days from this organisation before: nothing moves.
        // AI07: the seat covers the organisation's explicit course list, and no course launched after it.
        const pass = await grantDays(tx as never, { actorId: who.actorId, source: "org", ref: row.id, days: row.passDays, courses: org.courses }, now);
        return { outcome: "joined" as const, org, until: pass?.expiresAt ?? null };
      });
    },

    /**
     * More days for everybody in it now: the pilot goes on, or they pay. Added
     * to the end of what each person holds, like every grant (`grantDays`).
     * `key` is made when the form is shown, so a form sent twice gives once.
     * Returns how many people got them.
     */
    async extend(orgId: string, days: number, key: string, now = new Date()): Promise<number> {
      if (!Number.isInteger(days) || days < MIN_PASS_DAYS || days > MAX_PASS_DAYS || !/^[A-Za-z0-9-]{8,64}$/.test(key)) return 0;
      return database.transaction(async (tx) => {
        const [row] = await tx.select().from(organisations).where(eq(organisations.id, orgId)).for("update");
        if (!row) return 0;
        const people = await tx
          .select({ actorId: orgMembers.actorId })
          .from(orgMembers)
          .where(and(eq(orgMembers.orgId, orgId), isNull(orgMembers.leftAt)))
          .orderBy(asc(orgMembers.actorId));
        let given = 0;
        for (const { actorId } of people) {
          if (await grantDays(tx as never, { actorId, source: "org", ref: `${orgId}:${key}`, days, courses: orgOf(row).courses }, now)) given += 1;
        }
        return given;
      });
    },

    /** More or fewer seats; never fewer than are taken. */
    async setSeats(orgId: string, seats: number): Promise<boolean> {
      if (!Number.isInteger(seats) || seats < MIN_SEATS || seats > MAX_SEATS) return false;
      const [{ n }] = (await activeMembers(orgId)) as [{ n: number }];
      if (seats < n) return false;
      return (await database.update(organisations).set({ seats }).where(eq(organisations.id, orgId)).returning({ id: organisations.id })).length > 0;
    },

    /**
     * Until when each person now in it has days FROM IT (`seatEnd`). Not their
     * pass's own end: somebody who also bought Plus would show the
     * organisation what they bought.
     */
    async seatEnds(orgId: string): Promise<Map<string, Date>> {
      const rows = await database
        .select({ actorId: entitlementGrants.actorId, days: entitlementGrants.days, createdAt: entitlementGrants.createdAt })
        .from(entitlementGrants)
        .innerJoin(orgMembers, and(eq(orgMembers.actorId, entitlementGrants.actorId), eq(orgMembers.orgId, orgId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)))
        .where(and(eq(entitlementGrants.source, "org"), sql`(${entitlementGrants.ref} = ${orgId} or ${entitlementGrants.ref} like ${`${orgId}:%`})`));
      const byPerson = new Map<string, { days: number; createdAt: Date }[]>();
      for (const r of rows) byPerson.set(r.actorId, [...(byPerson.get(r.actorId) ?? []), r]);
      return new Map([...byPerson].flatMap(([actorId, grants]) => { const end = seatEnd(grants); return end ? [[actorId, end] as const] : []; }));
    },

    /** The organisation, if `actorId` is learning in it, with when they joined and the name they joined under. */
    async asMember(orgId: string, actorId: string): Promise<(Org & { joinedAt: string; displayName: string }) | null> {
      const [row] = await database
        .select({ org: organisations, joinedAt: orgMembers.joinedAt, displayName: orgMembers.displayName })
        .from(organisations)
        .innerJoin(orgMembers, eq(orgMembers.orgId, organisations.id))
        .where(and(eq(organisations.id, orgId), eq(orgMembers.actorId, actorId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)));
      return row ? { ...orgOf(row.org), joinedAt: row.joinedAt.toISOString(), displayName: row.displayName } : null;
    },

    /** The organisation, if `actorId` is its admin. */
    async asAdmin(orgId: string, actorId: string): Promise<Org | null> {
      const [row] = await database
        .select({ org: organisations })
        .from(organisations)
        .innerJoin(orgMembers, eq(orgMembers.orgId, organisations.id))
        .where(and(eq(organisations.id, orgId), eq(orgMembers.actorId, actorId), eq(orgMembers.role, "admin"), isNull(orgMembers.leftAt)));
      return row ? orgOf(row.org) : null;
    },

    /** The organisations a person is in, and as what. */
    async of(actorId: string): Promise<Array<Org & { role: "admin" | "member" }>> {
      const rows = await database
        .select({ org: organisations, role: orgMembers.role })
        .from(orgMembers)
        .innerJoin(organisations, eq(organisations.id, orgMembers.orgId))
        .where(and(eq(orgMembers.actorId, actorId), isNull(orgMembers.leftAt)))
        .orderBy(asc(organisations.name));
      return rows.map((r) => ({ ...orgOf(r.org), role: r.role === "admin" ? ("admin" as const) : ("member" as const) }));
    },

    /** What one person in a team answered (`voice.ts`); null for whoever has no seat. */
    async voiceOf(orgId: string, actorId: string): Promise<Voice | null> {
      const [row] = await database.select({ helps: orgMembers.helps, goesOn: orgMembers.goesOn }).from(orgMembers).where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.actorId, actorId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)));
      return row ? { helps: isHelps(row.helps) ? row.helps : null, goesOn: row.goesOn } : null;
    },

    /** The last answer counts. */
    async setVoice(orgId: string, actorId: string, voice: { helps: Helps; goesOn: boolean }): Promise<void> {
      await database.update(orgMembers).set(voice).where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.actorId, actorId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)));
    },

    /** The team's answers as totals, or null while fewer than three have answered. Never who said what. */
    async voices(orgId: string): Promise<TeamVoice | null> {
      const rows = await database.select({ helps: orgMembers.helps, goesOn: orgMembers.goesOn }).from(orgMembers).where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)));
      return teamVoice(rows);
    },

    /** Everybody in it now, admin first, then by name. */
    async members(orgId: string): Promise<OrgMember[]> {
      const rows = await database
        .select()
        .from(orgMembers)
        .where(and(eq(orgMembers.orgId, orgId), isNull(orgMembers.leftAt)))
        .orderBy(asc(orgMembers.role), asc(orgMembers.displayName));
      return rows.map((r) => ({ actorId: r.actorId, displayName: r.displayName, role: r.role === "admin" ? "admin" : "member", joinedAt: r.joinedAt.toISOString() }));
    },

    /** A member leaves, or the admin removes them: the seat is free again; the pass already given stays. */
    async leave(orgId: string, actorId: string, now = new Date()): Promise<void> {
      await database
        .update(orgMembers)
        .set({ leftAt: now })
        .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.actorId, actorId), eq(orgMembers.role, "member")));
    },

    /** A new join link; the old one stops working. */
    async rotateJoin(orgId: string): Promise<string> {
      const token = newToken();
      await database.update(organisations).set({ joinToken: token }).where(eq(organisations.id, orgId));
      return token;
    },

    /** The admin's usage control: francs per thirty days for all members together (`readOrgCap`), or null for none. */
    async setCap(orgId: string, monthlyCapMicro: number | null): Promise<void> {
      await database.update(organisations).set({ monthlyCapMicro }).where(eq(organisations.id, orgId));
    },

    /**
     * What the members' billed model calls came to in the last thirty days,
     * held against this organisation's cap: ONE total, never per person and
     * never what anybody asked. Below `MIN_FOR_AVERAGE` members it is not
     * given at all, so no single person's use can be read off it.
     */
    async usage(org: Org, now = new Date()): Promise<{ spentMicro: number; capMicro: number | null } | null> {
      const [{ n }] = (await activeMembers(org.id)) as [{ n: number }];
      if (n < MIN_FOR_AVERAGE) return null;
      const since = new Date(now.getTime() - SPEND_WINDOW_MS);
      const [row] = await database
        .select({ spent: sql<string | number>`coalesce(sum(${spendLedger.micro}), 0)` })
        .from(spendLedger)
        .where(and(eq(spendLedger.orgId, org.id), eq(spendLedger.payer, "heidi"), gt(spendLedger.createdAt, since), ne(spendLedger.state, "released")));
      return { spentMicro: Number(row?.spent ?? 0), capMicro: org.monthlyCapMicro };
    },

    /** A team made by the admin belongs to the organisation and works on its sector. */
    async attachTeam(groupId: string, orgId: string, sector: string): Promise<void> {
      await database.update(studyGroups).set({ orgId, focus: sector }).where(eq(studyGroups.id, groupId));
    },

    /** The organisation's teams, with how many are in each. */
    async teams(orgId: string): Promise<Array<{ id: string; name: string; members: number }>> {
      return database
        .select({
          id: studyGroups.id,
          name: studyGroups.name,
          members: sql<number>`(select count(*)::int from group_members m where m.group_id = ${studyGroups.id} and m.left_at is null)`,
        })
        .from(studyGroups)
        .where(eq(studyGroups.orgId, orgId))
        .orderBy(asc(studyGroups.createdAt));
    },

    /** The sector's check in each of the organisation's courses (`checksPerCourse`), for the members now in it. */
    async checks(org: Org): Promise<Map<string, CourseChecks>> {
      const rows = await database
        .select({ actorId: checks.actorId, course: checks.course, form: checks.form, score: checks.score, total: checks.total, takenAt: checks.takenAt })
        .from(checks)
        .innerJoin(orgMembers, and(eq(orgMembers.actorId, checks.actorId), eq(orgMembers.orgId, org.id), isNull(orgMembers.leftAt)))
        .where(and(eq(checks.domain, org.sector), inArray(checks.course, org.courses)))
        .orderBy(asc(checks.takenAt));
      return checksPerCourse(org.courses, rows);
    },
  };
}

export const orgs = orgsOn(db);
