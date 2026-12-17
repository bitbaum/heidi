import { randomBytes } from "node:crypto";
import type { CourseId } from "../../course/registry.ts";
import type { Run } from "../../db/run.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { tableId as stammtischTableId } from "../stammtisch/table.ts";
import { isAdult, latestAdultBorn } from "./age.ts";
import { scanContact } from "./contact.ts";
import { exchangeEnabled } from "./enabled.ts";
import { avatarOf, isLang, isLearnLang, type Avatar, type Lang } from "./languages.ts";
import { logModeration } from "./moderation.ts";
import { REACHABLE, inGoodStanding, isPublicId, profileOf, standing } from "./store.ts";

/**
 * Unpaid tutors, and «book a table with a tutor»: a tutor hosts a Stammtisch
 * table at a time they name, a learner asks for a seat, the tutor says yes,
 * and when it is time the tutor opens a private Stammtisch table that only
 * the people they seated get the link to.
 *
 * BEHIND A FLAG, OFF BY DEFAULT: `HEIDI_TUTORS_ENABLED`. While it is off the
 * pages answer 404 and every route refuses before reading anything
 * (`tutorsEnabled`). It stays off until the terms and the safety review.
 *
 * THE MINIMUM, here:
 *   no payment     there is no price, no payment field and no payment path;
 *                  a payment request in a tutor's text is refused (`contact.ts`)
 *   a label        «self-declared, unverified»: the screen says it, nothing
 *                  here checks a qualification
 *   verified email and the code of conduct, to become a tutor
 *   18+            a tutor has an adult exchange profile (date of birth) AND
 *                  ticks the tutor's own 18+ statement (`becomeTutor`)
 *   ratings        one review per learner the tutor seated, after the table
 *                  has started; never their own; stars are shown only once
 *                  MIN_REVIEWERS different learners have reviewed
 *   removal        a confirmed report removes for good (`service.removeForGood`):
 *                  the tutor rows go with the exchange profile, and deleting
 *                  the profile oneself does the same, so tutoring again takes
 *                  a fresh 18+ tick and the code of conduct
 *   no cold contact  a tutor may start a conversation only with somebody who
 *                  asked for a seat at one of their tables (`tutorMayContact`),
 *                  whatever the switch below says
 *   the table      private: only the tutor and the learners they accepted may
 *                  sit down (`mayJoinTable`), and never more than its seats
 */

/**
 * The switch. Anything but `1` or `true` is off. A tutor is somebody with an
 * exchange profile, so tutors also need the exchange's own switch
 * (`enabled.ts`); turning that one on does not turn this one on.
 */
export function tutorsEnabled(env: Record<string, string | undefined> = process.env): boolean {
  const value = (env.HEIDI_TUTORS_ENABLED ?? "").trim().toLowerCase();
  return (value === "1" || value === "true") && exchangeEnabled(env);
}

/** Different learners who must have reviewed a tutor before any stars are shown: one friend's five stars are not a rating. */
export const MIN_REVIEWERS = 3;

const iso = (now: number) => new Date(now).toISOString();
const ms = (value: unknown): number => (value instanceof Date ? value.getTime() : new Date(String(value)).getTime());

export const ABOUT_MAX = 300;
export const TITLE_MAX = 80;
export const REVIEW_MAX = 300;
export const MAX_SEATS = 6;
/** How far ahead a table may be set. */
export const AHEAD_MS = 60 * 24 * 60 * 60_000;
/** A table stays on the list this long after it started. */
export const LISTED_AFTER_START_MS = 2 * 60 * 60_000;

const tutorTableId = () => randomBytes(9).toString("base64url");
export const isTutorTableId = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{12}$/.test(value);

/** Short text a tutor writes: one line, and nothing that leads off the platform or asks for money. */
function cleanText(raw: unknown, max: number): string | null | "contact" {
  if (typeof raw !== "string") return null;
  const text = raw.replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯﻿]/g, " ").replace(/\s+/g, " ").trim();
  if (!text || Array.from(text).length > max) return null;
  return scanContact(text).length > 0 ? "contact" : text;
}

const suspended = async (run: Run, actorId: string, now: number) => ((await stammtisch.person(run, actorId)).suspendedUntil ?? 0) > now;

async function isTutor(run: Run, actorId: string): Promise<boolean> {
  return (await run(`SELECT 1 FROM tutor_profiles WHERE actor_id = $1 AND visible`, [actorId])).length === 1;
}

/**
 * Whether `starter` may start a conversation with `target` as far as tutors
 * go: anybody who is not a tutor may; a tutor only with somebody who asked
 * for a seat at one of their tables.
 */
export async function tutorMayContact(run: Run, starter: string, target: string): Promise<boolean> {
  if (!(await isTutor(run, starter))) return true;
  const rows = await run(`SELECT 1 FROM tutor_seats s JOIN tutor_tables t ON t.id = s.table_id WHERE t.tutor_id = $1 AND s.learner_id = $2 LIMIT 1`, [starter, target]);
  return rows.length === 1;
}

export type BecomeResult = { ok: true } | { ok: false; error: "profile" | "adult" | "email" | "conduct" | "about" | "contact" | "suspended" };

/**
 * Become a tutor: a visible adult exchange profile, the tutor's own 18+
 * statement ticked, a verified email address, the code of conduct accepted.
 */
export async function becomeTutor(run: Run, actorId: string, given: { adult?: unknown; conduct?: unknown; about?: unknown }, verifiedEmail: boolean, now: number): Promise<BecomeResult> {
  const profile = await profileOf(run, actorId);
  if (!profile || !profile.visible || !isAdult(profile.born, now)) return { ok: false, error: "profile" };
  if (given.adult !== true) return { ok: false, error: "adult" };
  if (!verifiedEmail) return { ok: false, error: "email" };
  if (given.conduct !== true) return { ok: false, error: "conduct" };
  const about = given.about === undefined || given.about === "" ? "" : cleanText(given.about, ABOUT_MAX);
  if (about === null) return { ok: false, error: "about" };
  if (about === "contact") {
    await logModeration(run, { action: "tutor_text_refused", actorId }, now);
    return { ok: false, error: "contact" };
  }
  if (await suspended(run, actorId, now)) return { ok: false, error: "suspended" };
  await logModeration(run, { action: "tutor_joined", actorId }, now);
  await run(
    `INSERT INTO tutor_profiles (actor_id, conduct_at, about, visible, created_at) VALUES ($1, $2, $3, true, $2)
     ON CONFLICT (actor_id) DO UPDATE SET conduct_at = $2, about = $3, visible = true`,
    [actorId, iso(now), about],
  );
  return { ok: true };
}

export async function stopTutoring(run: Run, actorId: string, now: number = Date.now()): Promise<void> {
  await run(`UPDATE tutor_profiles SET visible = false WHERE actor_id = $1`, [actorId]);
  await logModeration(run, { action: "tutor_stopped", actorId }, now);
}

export type CreateResult = { ok: true; id: string } | { ok: false; error: "tutor" | "title" | "contact" | "lang" | "when" | "seats" | "suspended" };

export async function createTable(run: Run, tutorId: string, given: { title?: unknown; lang?: unknown; startsAt?: unknown; seats?: unknown }, now: number): Promise<CreateResult> {
  if (!(await isTutor(run, tutorId))) return { ok: false, error: "tutor" };
  if (await suspended(run, tutorId, now)) return { ok: false, error: "suspended" };
  const title = cleanText(given.title, TITLE_MAX);
  if (title === null) return { ok: false, error: "title" };
  if (title === "contact") return { ok: false, error: "contact" };
  // Tutors teach what people learn: the curated list (`languages.ts`).
  if (!isLearnLang(given.lang)) return { ok: false, error: "lang" };
  const startsAt = typeof given.startsAt === "string" || typeof given.startsAt === "number" ? new Date(given.startsAt).getTime() : NaN;
  if (!Number.isFinite(startsAt) || startsAt < now || startsAt > now + AHEAD_MS) return { ok: false, error: "when" };
  const seats = typeof given.seats === "number" && Number.isInteger(given.seats) ? given.seats : 0;
  if (seats < 1 || seats > MAX_SEATS) return { ok: false, error: "seats" };
  const id = tutorTableId();
  await run(`INSERT INTO tutor_tables (id, tutor_id, title, lang, starts_at, seats, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`, [id, tutorId, title, given.lang, iso(startsAt), seats, iso(now)]);
  return { ok: true, id };
}

type TableRow = { id: string; tutorId: string; title: string; lang: Lang; startsAt: number; seats: number; stammtischId: string | null };

async function tableOf(run: Run, id: string): Promise<TableRow | null> {
  const [row] = await run(`SELECT * FROM tutor_tables WHERE id = $1`, [id]);
  if (!row || !isLang(row.lang)) return null;
  return {
    id: String(row.id),
    tutorId: String(row.tutor_id),
    title: String(row.title),
    lang: row.lang,
    startsAt: ms(row.starts_at),
    seats: Number(row.seats),
    stammtischId: row.stammtisch_id === null || row.stammtisch_id === undefined ? null : String(row.stammtisch_id),
  };
}

export type SeatResult = { ok: true } | { ok: false; error: "gone" | "profile" | "suspended" | "full" | "own" };

/** A learner asks for a seat. Needs an adult exchange profile; never at a tutor either of them blocked. */
export async function requestSeat(run: Run, learnerId: string, id: unknown, now: number): Promise<SeatResult> {
  if (!isTutorTableId(id)) return { ok: false, error: "gone" };
  const table = await tableOf(run, id);
  if (!table || table.startsAt + LISTED_AFTER_START_MS < now) return { ok: false, error: "gone" };
  if (table.tutorId === learnerId) return { ok: false, error: "own" };
  const profile = await profileOf(run, learnerId);
  // Opt-in, default off: a hidden profile cannot book.
  if (!profile || !profile.visible || !isAdult(profile.born, now)) return { ok: false, error: "profile" };
  if (await suspended(run, learnerId, now)) return { ok: false, error: "suspended" };
  if (await stammtisch.blockedBetween(run, learnerId, table.tutorId)) return { ok: false, error: "gone" };
  await run(`INSERT INTO tutor_seats (table_id, learner_id, status, created_at) VALUES ($1, $2, 'requested', $3) ON CONFLICT DO NOTHING`, [id, learnerId, iso(now)]);
  return { ok: true };
}

/**
 * The tutor says yes or no to a learner (named by their public id). Yes only
 * while a seat is free, and EXACTLY: a yes first takes a place on the table's
 * own row (`accepted < seats`, one statement, so two at once cannot both take
 * the last), then marks the request; a no to somebody already seated gives
 * the place back.
 */
export async function decideSeat(run: Run, tutorId: string, id: unknown, learnerPublicId: unknown, accept: boolean, now: number): Promise<SeatResult> {
  if (!isTutorTableId(id) || !isPublicId(learnerPublicId)) return { ok: false, error: "gone" };
  const table = await tableOf(run, id);
  if (!table || table.tutorId !== tutorId) return { ok: false, error: "gone" };
  const [learner] = await run(`SELECT actor_id, visible FROM exchange_profiles WHERE public_id = $1`, [learnerPublicId]);
  if (!learner) return { ok: false, error: "gone" };
  const learnerId = String(learner.actor_id);
  if (!accept) {
    const rows = await run(
      `WITH was AS (SELECT status FROM tutor_seats WHERE table_id = $1 AND learner_id = $2 FOR UPDATE)
       UPDATE tutor_seats s SET status = 'declined', decided_at = $3 FROM was WHERE s.table_id = $1 AND s.learner_id = $2 RETURNING was.status AS was`,
      [id, learnerId, iso(now)],
    );
    if (rows.length === 0) return { ok: false, error: "gone" };
    if (rows[0]!.was === "accepted") await run(`UPDATE tutor_tables SET accepted = GREATEST(0, accepted - 1) WHERE id = $1`, [id]);
    return { ok: true };
  }
  // Only a visible adult in good standing is seated, and never the tutor at their own table.
  if (learnerId === tutorId || learner.visible !== true || !inGoodStanding(await standing(run, learnerId, now))) return { ok: false, error: "gone" };
  const [asked] = await run(`SELECT status FROM tutor_seats WHERE table_id = $1 AND learner_id = $2`, [id, learnerId]);
  if (!asked) return { ok: false, error: "gone" };
  // Yes to somebody already seated changes nothing, and takes no second place.
  if (asked.status === "accepted") return { ok: true };
  const took = await run(`UPDATE tutor_tables SET accepted = accepted + 1 WHERE id = $1 AND accepted < seats RETURNING accepted`, [id]);
  if (took.length === 0) return { ok: false, error: "full" };
  const seated = await run(`UPDATE tutor_seats SET status = 'accepted', decided_at = $3 WHERE table_id = $1 AND learner_id = $2 AND status <> 'accepted' RETURNING status`, [id, learnerId, iso(now)]);
  if (seated.length === 1) return { ok: true };
  // Nothing to mark (no request, or they were seated a moment ago): the place goes back.
  await run(`UPDATE tutor_tables SET accepted = GREATEST(0, accepted - 1) WHERE id = $1`, [id]);
  const [mine] = await run(`SELECT status FROM tutor_seats WHERE table_id = $1 AND learner_id = $2`, [id, learnerId]);
  return mine?.status === "accepted" ? { ok: true } : { ok: false, error: "gone" };
}

/**
 * WHO MAY SIT DOWN at a Stammtisch table by its link, as far as tutors go: at
 * a table a tutor opened, only the tutor and the learners they accepted. The
 * link alone opens nothing. Any other Stammtisch table: everybody the
 * Stammtisch lets in. Asked by the join route before it seats anybody.
 */
export async function mayJoinTable(run: Run, stammtischId: string, actorId: string): Promise<boolean> {
  const [table] = await run(`SELECT id, tutor_id FROM tutor_tables WHERE stammtisch_id = $1`, [stammtischId]);
  if (!table) return true;
  if (String(table.tutor_id) === actorId) return true;
  return (await run(`SELECT 1 FROM tutor_seats WHERE table_id = $1 AND learner_id = $2 AND status = 'accepted'`, [String(table.id), actorId])).length === 1;
}

/**
 * The tutor opens the table: a private Stammtisch table (`open: false`, so no
 * stranger is seated there), the tutor sat down at it, and the link given to
 * the learners they accepted. Opening again gives the same table while it lasts.
 * The table is in the tutor's course (`course`, the request's): Stammtisch
 * tables are kept per course, and the learners open it in that course.
 */
export async function openTable(run: Run, tutorId: string, id: unknown, now: number, idleMs: number, course: CourseId): Promise<{ ok: true; stammtischId: string } | { ok: false; error: "gone" | "early" }> {
  if (!isTutorTableId(id)) return { ok: false, error: "gone" };
  const table = await tableOf(run, id);
  if (!table || table.tutorId !== tutorId) return { ok: false, error: "gone" };
  if (now < table.startsAt - 15 * 60_000) return { ok: false, error: "early" };
  if (table.stammtischId && (await stammtisch.readTable(run, table.stammtischId, now, idleMs))) return { ok: true, stammtischId: table.stammtischId };
  const profile = await profileOf(run, tutorId);
  const sid = stammtischTableId();
  await stammtisch.createTable(run, { id: sid, course, kind: "group", seats: table.seats + 1, open: false, topic: { kind: "own", text: table.title } }, now);
  await stammtisch.sit(run, sid, tutorId, profile?.handle ?? "Tutor", now);
  await run(`UPDATE tutor_tables SET stammtisch_id = $2 WHERE id = $1`, [id, sid]);
  return { ok: true, stammtischId: sid };
}

export type ReviewResult = { ok: true } | { ok: false; error: "gone" | "seated" | "stars" | "body" | "contact" };

/**
 * A review: 1–5 stars and a line, from a learner in good standing whom the
 * tutor seated at a table that has started. One per learner per tutor (the
 * key), and never a tutor's own.
 */
export async function review(run: Run, reviewerId: string, tutorPublicId: unknown, given: { stars?: unknown; body?: unknown }, now: number): Promise<ReviewResult> {
  if (!isPublicId(tutorPublicId)) return { ok: false, error: "gone" };
  const [tutor] = await run(`SELECT p.actor_id FROM exchange_profiles p JOIN tutor_profiles t ON t.actor_id = p.actor_id WHERE p.public_id = $1`, [tutorPublicId]);
  if (!tutor) return { ok: false, error: "gone" };
  const tutorId = String(tutor.actor_id);
  if (tutorId === reviewerId || !inGoodStanding(await standing(run, reviewerId, now))) return { ok: false, error: "seated" };
  const seated = await run(
    `SELECT 1 FROM tutor_seats s JOIN tutor_tables t ON t.id = s.table_id WHERE t.tutor_id = $1 AND s.learner_id = $2 AND s.status = 'accepted' AND t.starts_at <= $3 LIMIT 1`,
    [tutorId, reviewerId, iso(now)],
  );
  if (seated.length === 0) return { ok: false, error: "seated" };
  const stars = typeof given.stars === "number" && Number.isInteger(given.stars) && given.stars >= 1 && given.stars <= 5 ? given.stars : null;
  if (stars === null) return { ok: false, error: "stars" };
  const body = given.body === undefined || given.body === "" ? "" : cleanText(given.body, REVIEW_MAX);
  if (body === null) return { ok: false, error: "body" };
  if (body === "contact") return { ok: false, error: "contact" };
  await run(
    `INSERT INTO tutor_reviews (tutor_id, reviewer_id, stars, body, created_at) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (tutor_id, reviewer_id) DO UPDATE SET stars = $3, body = $4, created_at = $5`,
    [tutorId, reviewerId, stars, body, iso(now)],
  );
  return { ok: true };
}

// ---------------------------------------------------------------------- list

export type TutorTable = {
  id: string;
  title: string;
  lang: Lang;
  startsAt: number;
  seats: number;
  taken: number;
  /** The asker's own request, if any. */
  mine: "requested" | "accepted" | "declined" | null;
  /** The private table's address, only for somebody accepted, once it is open. */
  stammtischId: string | null;
};

export type TutorCard = { publicId: string; handle: string; avatar: Avatar; about: string; stars: number | null; reviews: number; tables: TutorTable[] };

export type MyTutoring = {
  about: string;
  tables: (TutorTable & { requests: { publicId: string; handle: string; avatar: Avatar; status: string }[] })[];
} | null;

/**
 * The tutors the asker may see (the exchange's reachability, the same
 * rules: adult, visible, not suspended, not blocked, not hidden, not held),
 * with their ratings and upcoming tables; and the asker's own tutoring.
 */
export async function tutorsFor(run: Run, askerId: string, now: number): Promise<{ tutors: TutorCard[]; mine: MyTutoring }> {
  const rows = await run(
    `SELECT p.actor_id, p.public_id, p.handle, p.avatar, t.about,
       (SELECT avg(stars)::float FROM tutor_reviews r WHERE r.tutor_id = p.actor_id) AS stars,
       (SELECT count(*) FROM tutor_reviews r WHERE r.tutor_id = p.actor_id) AS reviews
     FROM tutor_profiles t JOIN exchange_profiles p ON p.actor_id = t.actor_id
     WHERE t.visible AND ${REACHABLE}
     ORDER BY p.updated_at DESC LIMIT 50`,
    [askerId, latestAdultBorn(now), iso(now)],
  );
  const tables = await run(
    `SELECT t.*, t.accepted AS taken,
       (SELECT s.status FROM tutor_seats s WHERE s.table_id = t.id AND s.learner_id = $1) AS mine
     FROM tutor_tables t WHERE t.starts_at >= $2 ORDER BY t.starts_at`,
    [askerId, iso(now - LISTED_AFTER_START_MS)],
  );
  const tableOut = (row: Record<string, unknown>): TutorTable => {
    const mine = row.mine === "requested" || row.mine === "accepted" || row.mine === "declined" ? row.mine : null;
    return {
      id: String(row.id),
      title: String(row.title),
      lang: isLang(row.lang) ? row.lang : "de",
      startsAt: ms(row.starts_at),
      seats: Number(row.seats),
      taken: Number(row.taken),
      mine,
      stammtischId: mine === "accepted" && row.stammtisch_id ? String(row.stammtisch_id) : null,
    };
  };
  const tutors = rows.map((row) => ({
    publicId: String(row.public_id),
    handle: String(row.handle),
    avatar: avatarOf(row.avatar),
    about: String(row.about ?? ""),
    // Stars only once enough different learners have reviewed (`MIN_REVIEWERS`); the count is always shown.
    stars: row.stars === null || row.stars === undefined || Number(row.reviews) < MIN_REVIEWERS ? null : Math.round(Number(row.stars) * 10) / 10,
    reviews: Number(row.reviews),
    tables: tables.filter((t) => String(t.tutor_id) === String(row.actor_id)).map(tableOut),
  }));

  let mine: MyTutoring = null;
  const [me] = await run(`SELECT about FROM tutor_profiles WHERE actor_id = $1 AND visible`, [askerId]);
  if (me) {
    const own = tables.filter((t) => String(t.tutor_id) === askerId);
    const requests = own.length
      ? await run(
          `SELECT s.table_id, s.status, p.public_id, p.handle, p.avatar FROM tutor_seats s JOIN exchange_profiles p ON p.actor_id = s.learner_id
           WHERE s.table_id = ANY($1::text[]) ORDER BY s.created_at`,
          [own.map((t) => String(t.id))],
        )
      : [];
    mine = {
      about: String(me.about ?? ""),
      tables: own.map((t) => ({
        ...tableOut(t),
        stammtischId: t.stammtisch_id ? String(t.stammtisch_id) : null,
        requests: requests
          .filter((r) => String(r.table_id) === String(t.id))
          .map((r) => ({ publicId: String(r.public_id), handle: String(r.handle), avatar: avatarOf(r.avatar), status: String(r.status) })),
      })),
    };
  }
  return { tutors, mine };
}
