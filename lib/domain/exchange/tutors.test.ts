import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { VARIETY_LANG } from "./languages.ts";
import { optIn, remove, removeForGood, start } from "./service.ts";
import { MIN_REVIEWERS, becomeTutor, createTable, decideSeat, mayJoinTable, openTable, requestSeat, review, tutorsEnabled, tutorsFor } from "./tutors.ts";

describe("the tutors flag", () => {
  test("off unless HEIDI_TUTORS_ENABLED is 1 or true", () => {
    assert.equal(tutorsEnabled({}), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "" }), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "0" }), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "yes please" }), false);
    const on = { HEIDI_EXCHANGE_ENABLED: "1" };
    assert.equal(tutorsEnabled({ ...on }), false, "the exchange's switch does not turn tutors on");
    assert.equal(tutorsEnabled({ ...on, HEIDI_TUTORS_ENABLED: "yes please" }), false);
    assert.equal(tutorsEnabled({ ...on, HEIDI_TUTORS_ENABLED: "1" }), true);
    assert.equal(tutorsEnabled({ ...on, HEIDI_TUTORS_ENABLED: "TRUE" }), true);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "1" }), false, "tutors need the exchange: a tutor is somebody with an exchange profile");
  });
});

/** Unpaid tutors against a real Postgres built from the migrations. */
describe("unpaid tutors, in the database", () => {
  let db: PGlite;
  const run: Run = async (text, params) => (await db.query<Record<string, unknown>>(text, [...params])).rows;
  const DIR = new URL("../../../drizzle/", import.meta.url);
  before(async () => {
    db = new PGlite();
    for (const file of readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
      for (const statement of readFileSync(new URL(file, DIR), "utf8").split("--> statement-breakpoint")) {
        if (statement.trim()) await db.exec(statement);
      }
    }
  });
  after(async () => db.close());

  const NOW = Date.UTC(2026, 11, 6, 12);
  const HOUR = 60 * 60_000;
  let n = 0;
  async function person(speaksCourse: boolean) {
    const actorId = `t-${++n}`;
    const r = await optIn(
      run,
      actorId,
      {
        born: "1985-01-01",
        adult: true,
        handle: `Tutor or learner ${n}`,
        speaks: [{ lang: speaksCourse ? VARIETY_LANG : "en", level: "native" }],
        learns: [{ lang: speaksCourse ? "en" : VARIETY_LANG, level: 1 }],
      },
      NOW,
    );
    assert.ok(r.ok);
    return { actorId, publicId: r.profile.publicId };
  }

  test("becoming a tutor needs an adult profile, a verified email and the code of conduct; no payment in the text", async () => {
    assert.deepEqual(await becomeTutor(run, "nobody", { adult: true, conduct: true }, true, NOW), { ok: false, error: "profile" });
    const t = await person(true);
    assert.deepEqual(await becomeTutor(run, t.actorId, { conduct: true }, true, NOW), { ok: false, error: "adult" }, "the tutor's own 18+ tick is required");
    assert.deepEqual(await becomeTutor(run, t.actorId, { adult: "yes", conduct: true }, true, NOW), { ok: false, error: "adult" });
    assert.deepEqual(await becomeTutor(run, t.actorId, { adult: true, conduct: true }, false, NOW), { ok: false, error: "email" });
    assert.deepEqual(await becomeTutor(run, t.actorId, { adult: true, conduct: false }, true, NOW), { ok: false, error: "conduct" });
    assert.deepEqual(await becomeTutor(run, t.actorId, { adult: true, conduct: true, about: "CHF 30 pro Stund, per TWINT" }, true, NOW), { ok: false, error: "contact" });
    assert.deepEqual(await becomeTutor(run, t.actorId, { adult: true, conduct: true, about: "Ich bi vo Züri und hilf gärn." }, true, NOW), { ok: true });
  });

  test("book a table: the learner asks, the tutor accepts, opens a private Stammtisch table; the learner reviews", async () => {
    const tutor = await person(true);
    const learner = await person(false);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Kafi und Züridütsch", lang: VARIETY_LANG, startsAt: NOW - 1, seats: 3 }, NOW), { ok: false, error: "when" });
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Ruef a: 079 123 45 67", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "contact" });
    assert.deepEqual(await createTable(run, learner.actorId, { title: "Kafi", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "tutor" });
    const made = await createTable(run, tutor.actorId, { title: "Kafi und Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 1 }, NOW);
    assert.ok(made.ok);

    // Before a seat: the learner cannot review.
    assert.deepEqual(await review(run, learner.actorId, tutor.publicId, { stars: 5 }, NOW), { ok: false, error: "seated" });

    assert.deepEqual(await requestSeat(run, learner.actorId, made.id, NOW), { ok: true });
    let seen = (await tutorsFor(run, learner.actorId, NOW)).tutors.find((t) => t.publicId === tutor.publicId);
    assert.equal(seen?.tables[0]?.mine, "requested");
    assert.equal(seen?.tables[0]?.stammtischId, null);

    assert.deepEqual(await decideSeat(run, tutor.actorId, made.id, learner.publicId, true, NOW), { ok: true });
    // One seat: a second learner asked and is refused when the tutor tries to accept.
    const late = await person(false);
    await requestSeat(run, late.actorId, made.id, NOW);
    assert.deepEqual(await decideSeat(run, tutor.actorId, made.id, late.publicId, true, NOW), { ok: false, error: "full" });

    assert.deepEqual(await openTable(run, tutor.actorId, made.id, NOW, 30 * 60_000, ACTIVE_COURSE.id), { ok: false, error: "early" });
    const opened = await openTable(run, tutor.actorId, made.id, NOW + HOUR, 30 * 60_000, ACTIVE_COURSE.id);
    assert.ok(opened.ok);
    const table = await stammtisch.readTable(run, opened.stammtischId, NOW + HOUR, 30 * 60_000);
    assert.equal(table?.open, false, "a private table: no stranger is seated there");

    seen = (await tutorsFor(run, learner.actorId, NOW + HOUR)).tutors.find((t) => t.publicId === tutor.publicId);
    assert.equal(seen?.tables[0]?.stammtischId, opened.stammtischId, "the accepted learner gets the link");
    const lateView = (await tutorsFor(run, late.actorId, NOW + HOUR)).tutors.find((t) => t.publicId === tutor.publicId);
    assert.equal(lateView?.tables[0]?.stammtischId, null, "nobody else does");

    assert.deepEqual(await review(run, learner.actorId, tutor.publicId, { stars: 5, body: "Super gsi!" }, NOW + HOUR), { ok: true });
    assert.deepEqual(await review(run, learner.actorId, tutor.publicId, { stars: 4, body: "zahl mir per paypal" }, NOW + HOUR), { ok: false, error: "contact" });
    seen = (await tutorsFor(run, late.actorId, NOW + HOUR)).tutors.find((t) => t.publicId === tutor.publicId);
    assert.deepEqual([seen?.stars, seen?.reviews], [null, 1], "one review is counted, and shows no stars yet");
  });

  test("opt-in, default off: a hidden profile cannot become a tutor, book a seat or be seated", async () => {
    const tutor = await person(true);
    const learner = await person(false);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    const made = await createTable(run, tutor.actorId, { title: "Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW);
    assert.ok(made.ok);
    const { setVisible } = await import("./service.ts");
    await setVisible(run, learner.actorId, false, NOW);
    assert.deepEqual(await requestSeat(run, learner.actorId, made.id, NOW), { ok: false, error: "profile" });
    assert.deepEqual(await becomeTutor(run, learner.actorId, { adult: true, conduct: true }, true, NOW), { ok: false, error: "profile" });
    await setVisible(run, learner.actorId, true, NOW);
    assert.ok((await requestSeat(run, learner.actorId, made.id, NOW)).ok);
    await setVisible(run, learner.actorId, false, NOW);
    assert.deepEqual(await decideSeat(run, tutor.actorId, made.id, learner.publicId, true, NOW), { ok: false, error: "gone" });
    // A hidden tutor is not listed.
    await setVisible(run, tutor.actorId, false, NOW);
    await setVisible(run, learner.actorId, true, NOW);
    assert.equal((await tutorsFor(run, learner.actorId, NOW)).tutors.some((t) => t.publicId === tutor.publicId), false);
  });

  test("tutors cannot cold-contact: only somebody who asked for a seat", async () => {
    const tutor = await person(true);
    const stranger = await person(false);
    const asker = await person(false);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    // Always: `start` is not told whether the tutors' switch is on.
    assert.equal(start.length, 4);
    assert.deepEqual(await start(run, tutor.actorId, stranger.publicId, NOW), { ok: false, error: "tutor" });
    const made = await createTable(run, tutor.actorId, { title: "Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW);
    assert.ok(made.ok);
    await requestSeat(run, asker.actorId, made.id, NOW);
    assert.ok((await start(run, tutor.actorId, asker.publicId, NOW)).ok);
    // The learner may always write first.
    assert.ok((await start(run, stranger.actorId, tutor.publicId, NOW)).ok);
  });

  test("a confirmed report suspends: the tutor is out of the list", async () => {
    const tutor = await person(true);
    const learner = await person(false);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    assert.ok((await tutorsFor(run, learner.actorId, NOW)).tutors.some((t) => t.publicId === tutor.publicId));
    await stammtisch.addReport(run, { tableId: "exchange", reporterId: learner.actorId, reportedId: tutor.actorId, reportedName: "x", reason: "other", excerpt: [] }, NOW);
    const [r] = (await stammtisch.openReports(run)).filter((x) => x.reportedId === tutor.actorId);
    const { decideReport } = await import("../stammtisch/owner.ts");
    const { DEFAULT_RULEBOOK } = await import("../stammtisch/rulebook.ts");
    assert.ok(await decideReport(run, DEFAULT_RULEBOOK, r!.id, "suspended", NOW));
    assert.equal((await tutorsFor(run, learner.actorId, NOW)).tutors.some((t) => t.publicId === tutor.publicId), false);
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW), { ok: false, error: "suspended" });
  });

  const tutorWithTable = async (seats = 2) => {
    const tutor = await person(true);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    const made = await createTable(run, tutor.actorId, { title: "Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats }, NOW);
    assert.ok(made.ok);
    return { tutor, tableId: made.id };
  };
  const tutorRows = async (actorId: string) =>
    (
      await run(
        `SELECT (SELECT count(*) FROM tutor_profiles WHERE actor_id = $1)::int AS profiles, (SELECT count(*) FROM tutor_tables WHERE tutor_id = $1)::int AS tables,
           (SELECT count(*) FROM tutor_seats s WHERE s.learner_id = $1 OR s.table_id IN (SELECT id FROM tutor_tables WHERE tutor_id = $1))::int AS seats,
           (SELECT count(*) FROM tutor_reviews WHERE tutor_id = $1 OR reviewer_id = $1)::int AS reviews`,
        [actorId],
      )
    )[0];

  test("deleting the exchange profile deletes the tutor rows; opting in again is not tutoring again", async () => {
    const { tutor, tableId } = await tutorWithTable();
    const learner = await person(false);
    assert.ok((await requestSeat(run, learner.actorId, tableId, NOW)).ok);
    assert.ok((await decideSeat(run, tutor.actorId, tableId, learner.publicId, true, NOW)).ok);
    assert.ok((await review(run, learner.actorId, tutor.publicId, { stars: 5 }, NOW + 2 * HOUR)).ok);
    await remove(run, tutor.actorId, NOW);
    assert.deepEqual(await tutorRows(tutor.actorId), { profiles: 0, tables: 0, seats: 0, reviews: 0 });
    // Back with a new exchange profile: no tutor until the 18+ tick and the code of conduct are given afresh.
    const again = await optIn(run, tutor.actorId, { born: "1985-01-01", adult: true, handle: "Wider da", speaks: [{ lang: VARIETY_LANG, level: "native" }], learns: [{ lang: "en", level: 1 }] }, NOW);
    assert.ok(again.ok);
    assert.equal((await tutorsFor(run, tutor.actorId, NOW)).mine, null);
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Plaudere", lang: VARIETY_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW), { ok: false, error: "tutor" });
    assert.deepEqual(await becomeTutor(run, tutor.actorId, { conduct: true }, true, NOW), { ok: false, error: "adult" });
    assert.deepEqual(await becomeTutor(run, tutor.actorId, { adult: true }, true, NOW), { ok: false, error: "conduct" });
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
  });

  test("a confirmed report removes a tutor for good, with every tutor row", async () => {
    const { tutor, tableId } = await tutorWithTable();
    const learner = await person(false);
    assert.ok((await requestSeat(run, learner.actorId, tableId, NOW)).ok);
    await stammtisch.addReport(run, { tableId: "exchange", reporterId: learner.actorId, reportedId: tutor.actorId, reportedName: "x", reason: "other", excerpt: [] }, NOW);
    const [r] = (await stammtisch.openReports(run)).filter((x) => x.reportedId === tutor.actorId);
    assert.equal(await removeForGood(run, r!.id, "the-owner", NOW), true);
    assert.deepEqual(await tutorRows(tutor.actorId), { profiles: 0, tables: 0, seats: 0, reviews: 0 });
    assert.equal((await tutorsFor(run, learner.actorId, NOW)).tutors.some((t) => t.publicId === tutor.publicId), false);
    assert.deepEqual(await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW + 400 * 24 * HOUR), { ok: false, error: "profile" });
  });

  test("the private table seats only the tutor and the learners they accepted: the link alone opens nothing", async () => {
    const { tutor, tableId } = await tutorWithTable();
    const [accepted, asked, stranger] = [await person(false), await person(false), await person(false)];
    assert.ok((await requestSeat(run, accepted.actorId, tableId, NOW)).ok);
    assert.ok((await requestSeat(run, asked.actorId, tableId, NOW)).ok);
    assert.ok((await decideSeat(run, tutor.actorId, tableId, accepted.publicId, true, NOW)).ok);
    const opened = await openTable(run, tutor.actorId, tableId, NOW + HOUR, 30 * 60_000, ACTIVE_COURSE.id);
    assert.ok(opened.ok);
    assert.equal(await mayJoinTable(run, opened.stammtischId, tutor.actorId), true);
    assert.equal(await mayJoinTable(run, opened.stammtischId, accepted.actorId), true);
    assert.equal(await mayJoinTable(run, opened.stammtischId, asked.actorId), false, "asked, not accepted");
    assert.equal(await mayJoinTable(run, opened.stammtischId, stranger.actorId), false, "has the link, has no seat");
    // Declined after all: the seat is gone, and so is the way in.
    assert.ok((await decideSeat(run, tutor.actorId, tableId, accepted.publicId, false, NOW)).ok);
    assert.equal(await mayJoinTable(run, opened.stammtischId, accepted.actorId), false);
    // A table no tutor opened is the Stammtisch's own business.
    assert.equal(await mayJoinTable(run, "NOTATUTORTABLE", stranger.actorId), true);
    // The join route asks before it seats anybody.
    const route = readFileSync(new URL("../../../app/api/stammtisch/tables/[id]/route.ts", import.meta.url), "utf8");
    assert.ok(route.indexOf("mayJoinTable(") > 0 && route.indexOf("mayJoinTable(") < route.indexOf("await joinByLink("));
  });

  test("the seat limit is exact, also when the tutor says yes to everybody at once; a no gives the seat back", async () => {
    const { tutor, tableId } = await tutorWithTable(2);
    const learners = [];
    for (let i = 0; i < 5; i++) learners.push(await person(false));
    for (const l of learners) assert.ok((await requestSeat(run, l.actorId, tableId, NOW)).ok);
    const answers = await Promise.all(learners.map((l) => decideSeat(run, tutor.actorId, tableId, l.publicId, true, NOW)));
    assert.equal(answers.filter((a) => a.ok).length, 2);
    assert.equal(answers.filter((a) => !a.ok && a.error === "full").length, 3);
    const seated = async () => (await run(`SELECT learner_id FROM tutor_seats WHERE table_id = $1 AND status = 'accepted'`, [tableId])).map((r) => String(r.learner_id));
    assert.equal((await seated()).length, 2);
    // Saying yes again to somebody seated changes nothing.
    const [one] = await seated();
    const seatedLearner = learners.find((l) => l.actorId === one)!;
    assert.ok((await decideSeat(run, tutor.actorId, tableId, seatedLearner.publicId, true, NOW)).ok);
    assert.equal((await seated()).length, 2);
    // A no frees exactly one seat.
    assert.ok((await decideSeat(run, tutor.actorId, tableId, seatedLearner.publicId, false, NOW)).ok);
    const waiting = learners.filter((l) => l.actorId !== one);
    const again = await Promise.all(waiting.map((l) => decideSeat(run, tutor.actorId, tableId, l.publicId, true, NOW)));
    assert.equal((await seated()).length, 2);
    assert.ok(again.some((a) => !a.ok));
    const [row] = await run(`SELECT accepted, seats FROM tutor_tables WHERE id = $1`, [tableId]);
    assert.deepEqual([Number(row!.accepted), Number(row!.seats)], [2, 2]);
    // The Stammtisch table has the tutor's chair and one per seat, no more.
    const opened = await openTable(run, tutor.actorId, tableId, NOW + HOUR, 30 * 60_000, ACTIVE_COURSE.id);
    assert.ok(opened.ok);
    assert.equal((await stammtisch.readTable(run, opened.stammtischId, NOW + HOUR, 30 * 60_000))?.seats, 3);
  });

  test("ratings: only a learner with an accepted seat at a table that has started, once each, never one's own; stars after enough reviewers", async () => {
    const { tutor, tableId } = await tutorWithTable(6);
    const learners = [];
    for (let i = 0; i < MIN_REVIEWERS; i++) learners.push(await person(false));
    const [asked, never] = [await person(false), await person(false)];
    for (const l of [...learners, asked]) assert.ok((await requestSeat(run, l.actorId, tableId, NOW)).ok);
    for (const l of learners) assert.ok((await decideSeat(run, tutor.actorId, tableId, l.publicId, true, NOW)).ok);
    const viewer = await person(false);
    const card = async (at: number) => (await tutorsFor(run, viewer.actorId, at)).tutors.find((t) => t.publicId === tutor.publicId);

    // Tutors neither seat nor review themselves.
    assert.deepEqual(await requestSeat(run, tutor.actorId, tableId, NOW), { ok: false, error: "own" });
    await run(`INSERT INTO tutor_seats (table_id, learner_id, status) VALUES ($1, $2, 'requested') ON CONFLICT DO NOTHING`, [tableId, tutor.actorId]);
    assert.deepEqual(await decideSeat(run, tutor.actorId, tableId, tutor.publicId, true, NOW), { ok: false, error: "gone" });
    await run(`UPDATE tutor_seats SET status = 'accepted' WHERE table_id = $1 AND learner_id = $2`, [tableId, tutor.actorId]);
    assert.deepEqual(await review(run, tutor.actorId, tutor.publicId, { stars: 5 }, NOW + 2 * HOUR), { ok: false, error: "seated" });

    // Before the table has started, asked-but-not-accepted, and no seat at all: no review.
    assert.deepEqual(await review(run, learners[0]!.actorId, tutor.publicId, { stars: 5 }, NOW), { ok: false, error: "seated" });
    assert.deepEqual(await review(run, asked.actorId, tutor.publicId, { stars: 5 }, NOW + 2 * HOUR), { ok: false, error: "seated" });
    assert.deepEqual(await review(run, never.actorId, tutor.publicId, { stars: 5 }, NOW + 2 * HOUR), { ok: false, error: "seated" });

    // One per learner: a second one replaces the first.
    assert.ok((await review(run, learners[0]!.actorId, tutor.publicId, { stars: 1 }, NOW + 2 * HOUR)).ok);
    assert.ok((await review(run, learners[0]!.actorId, tutor.publicId, { stars: 5 }, NOW + 2 * HOUR)).ok);
    assert.deepEqual([(await card(NOW + 90 * 60_000))?.stars, (await card(NOW + 90 * 60_000))?.reviews], [null, 1], "below the minimum: counted, no stars");
    for (const l of learners.slice(1)) assert.ok((await review(run, l.actorId, tutor.publicId, { stars: 4 }, NOW + 2 * HOUR)).ok);
    const shown = await card(NOW + 90 * 60_000);
    assert.equal(shown?.reviews, MIN_REVIEWERS);
    assert.equal(shown?.stars, Math.round(((5 + 4 * (MIN_REVIEWERS - 1)) / MIN_REVIEWERS) * 10) / 10);
    assert.ok(MIN_REVIEWERS >= 3);
  });
});
