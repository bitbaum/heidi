import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import * as stammtisch from "../stammtisch/store.ts";
import { COURSE_LANG } from "./languages.ts";
import { optIn, start } from "./service.ts";
import { becomeTutor, createTable, decideSeat, openTable, requestSeat, review, tutorsEnabled, tutorsFor } from "./tutors.ts";

describe("the tutors flag", () => {
  test("off unless HEIDI_TUTORS_ENABLED is 1 or true", () => {
    assert.equal(tutorsEnabled({}), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "" }), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "0" }), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "yes please" }), false);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "1" }), true);
    assert.equal(tutorsEnabled({ HEIDI_TUTORS_ENABLED: "TRUE" }), true);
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
        speaks: [{ lang: speaksCourse ? COURSE_LANG : "en", level: "native" }],
        learns: [{ lang: speaksCourse ? "en" : COURSE_LANG, level: 1 }],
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
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Kafi und Züridütsch", lang: COURSE_LANG, startsAt: NOW - 1, seats: 3 }, NOW), { ok: false, error: "when" });
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Ruef a: 079 123 45 67", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "contact" });
    assert.deepEqual(await createTable(run, learner.actorId, { title: "Kafi", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 3 }, NOW), { ok: false, error: "tutor" });
    const made = await createTable(run, tutor.actorId, { title: "Kafi und Plaudere", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 1 }, NOW);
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

    assert.deepEqual(await openTable(run, tutor.actorId, made.id, NOW, 30 * 60_000), { ok: false, error: "early" });
    const opened = await openTable(run, tutor.actorId, made.id, NOW + HOUR, 30 * 60_000);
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
    assert.deepEqual([seen?.stars, seen?.reviews], [5, 1]);
  });

  test("opt-in, default off: a hidden profile cannot become a tutor, book a seat or be seated", async () => {
    const tutor = await person(true);
    const learner = await person(false);
    assert.ok((await becomeTutor(run, tutor.actorId, { adult: true, conduct: true }, true, NOW)).ok);
    const made = await createTable(run, tutor.actorId, { title: "Plaudere", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW);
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
    assert.deepEqual(await start(run, tutor.actorId, stranger.publicId, NOW, { tutorsOn: true }), { ok: false, error: "tutor" });
    const made = await createTable(run, tutor.actorId, { title: "Plaudere", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW);
    assert.ok(made.ok);
    await requestSeat(run, asker.actorId, made.id, NOW);
    assert.ok((await start(run, tutor.actorId, asker.publicId, NOW, { tutorsOn: true })).ok);
    // The learner may always write first.
    assert.ok((await start(run, stranger.actorId, tutor.publicId, NOW, { tutorsOn: true })).ok);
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
    assert.deepEqual(await createTable(run, tutor.actorId, { title: "Plaudere", lang: COURSE_LANG, startsAt: NOW + HOUR, seats: 2 }, NOW), { ok: false, error: "suspended" });
  });
});
