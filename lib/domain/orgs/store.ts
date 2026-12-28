import { createHash, randomBytes } from "node:crypto";
import { and, asc, eq, gt, inArray, isNull, ne, sql } from "drizzle-orm";
import { db } from "../../db/index.ts";
import { SPEND_WINDOW_MS } from "../../config/spend.ts";
import { checks, entitlementGrants, organisations, orgMembers, spendLedger, studyGroups } from "../../db/schema.ts";
import { coveredCourses, readCourseList } from "../../pay/courses.ts";
import { grantDays } from "../../pay/grants.ts";
import { seatEnd } from "./journey.ts";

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

export function isToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{32}$/.test(value);
}

const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");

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
    async create(input: NewOrg & { createdBy: string }, now = new Date()): Promise<{ org: Org; adminToken: string }> {
      const adminToken = newToken();
      const courses = input.courses?.length ? input.courses : readCourseList(undefined);
      const [row] = await database
        .insert(organisations)
        .values({ ...input, course: courses[0]!, courses, adminToken: hashOf(adminToken), joinToken: newToken(), createdAt: now })
        .returning();
      return { org: orgOf(row!), adminToken };
    },

    /** Every organisation, newest first, with seats taken: for the owner. */
    async list(): Promise<Array<Org & { taken: number; hasAdmin: boolean }>> {
      const rows = await database.select().from(organisations).orderBy(sql`${organisations.createdAt} desc`);
      const out = [];
      for (const row of rows) {
        const [{ n }] = (await activeMembers(row.id)) as [{ n: number }];
        const [admin] = await database
          .select({ a: orgMembers.actorId })
          .from(orgMembers)
          .where(and(eq(orgMembers.orgId, row.id), eq(orgMembers.role, "admin"), isNull(orgMembers.leftAt)))
          .limit(1);
        out.push({ ...orgOf(row), taken: n, hasAdmin: Boolean(admin) });
      }
      return out;
    },

    /** The admin link, opened: the first person becomes admin and the link is spent. */
    async claimAdmin(token: string, who: { actorId: string; displayName: string }, now = new Date()): Promise<Org | null> {
      if (!isToken(token)) return null;
      return database.transaction(async (tx) => {
        const [row] = await tx.update(organisations).set({ adminToken: null }).where(eq(organisations.adminToken, hashOf(token))).returning();
        if (!row) return null;
        await tx
          .insert(orgMembers)
          .values({ orgId: row.id, actorId: who.actorId, displayName: who.displayName, role: "admin", joinedAt: now })
          .onConflictDoUpdate({ target: [orgMembers.orgId, orgMembers.actorId], set: { role: "admin", leftAt: null } });
        return orgOf(row);
      });
    },

    /** The organisation behind a join link, for the page that asks before joining. */
    async byJoinToken(token: string): Promise<(Org & { taken: number }) | null> {
      if (!isToken(token)) return null;
      const [row] = await database.select().from(organisations).where(eq(organisations.joinToken, token));
      if (!row) return null;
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
        if (!row) return { outcome: "unknown" as const };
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
          .where(and(eq(orgMembers.orgId, orgId), eq(orgMembers.role, "member"), isNull(orgMembers.leftAt)))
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
