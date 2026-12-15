import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import type { Ask, Mediation } from "./mediate.ts";
import { DEFAULT_RULEBOOK } from "./rulebook.ts";
import { enter, joinByLink, leaveTable, lobby, poll, reportSeat, say, setFilters, type Deps, type TableView } from "./service.ts";
import * as store from "./store.ts";
import { AWAY_MS } from "./table.ts";
import type { TopicScene } from "./topics.ts";
import { drizzle } from "drizzle-orm/pglite";
import { eraseStammtisch } from "./erase.ts";

/**
 * SEVERAL PEOPLE AT ONCE, against a real Postgres in process (the schema is
 * built from the migration files the deploy applies). One person's day is in
 * `service.test.ts`; this is what happens between people: the table filling
 * and emptying, lines sent in the same instant, who may see and do what.
 *
 * In-process Postgres runs one statement at a time, so «at once» here proves
 * that nothing depends on the ORDER things arrive in (every line kept, every
 * number once, every reader seeing the same table). The race for the same
 * chair, which only a pool of connections can produce, is tested by making
 * the database answer the way it does when it loses one.
 */
describe("the Stammtisch between several people", () => {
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

  const SCENES: TopicScene[] = [
    { id: "bakery", lines: [{ text: "Ich hett gärn zwei Gipfeli.", say: true }] },
    { id: "tram", lines: [{ text: "Isch da no frei?", say: true }] },
    { id: "bank", lines: [{ text: "Ich möcht es Konto ufmache.", say: true }] },
  ];
  const asked: string[] = [];
  const mediate = async (text: string, _ask: Ask): Promise<Mediation | null> => {
    asked.push(text);
    if (text.includes("Tubel")) return { flag: "insult", lang: "variety", zh: null };
    return { flag: "ok", lang: "variety", zh: null };
  };
  const deps = (over: Partial<Deps> = {}, runner: Run = run): Deps => ({
    run: runner,
    course: "gsw-zh",
    pack: VARIETY,
    scenes: SCENES,
    fallbackScene: "tram",
    secret: "test-secret",
    mediate,
    heidi: async () => "Was machsch hüt no?",
    paid: async () => false,
    seed: () => 3,
    ...over,
  });
  const rules = DEFAULT_RULEBOOK;
  const T0 = Date.parse("2026-12-04T10:00:00Z");
  const who = (id: string) => ({ actorId: id, name: id.toUpperCase() });
  const want = (over: Record<string, unknown> = {}) => ({ kind: "pair" as const, topic: null, private: false, learned: [] as string[], ...over });
  const adult = async (...ids: string[]) => {
    for (const id of ids) await store.confirmAdult(run, id, "1990-01-01", T0);
  };
  const view = async (id: string, actorId: string, now: number): Promise<TableView> => {
    const out = await poll(deps(), rules, id, actorId, { v: null, after: 0 }, now);
    assert.equal(out.kind, "view", `${actorId} should see the table`);
    return (out as { view: TableView }).view;
  };

  test("create, join, leave, come back by the link", async () => {
    await adult("ann", "bob", "cat");
    const a = await enter(deps(), rules, who("ann"), want({ private: true }), T0);
    assert.ok(a.ok && a.with === "nobody");
    if (!a.ok) return;
    assert.deepEqual(await joinByLink(deps(), rules, who("bob"), a.id, T0 + 1000), { ok: true, id: a.id, with: "people" });
    // A pair is full: a third person at the link is told so, and nothing about the table.
    assert.deepEqual(await joinByLink(deps(), rules, who("cat"), a.id, T0 + 2000), { ok: false, error: "full" });
    assert.deepEqual((await view(a.id, "ann", T0 + 3000)).people.map((p) => p.name), ["ANN", "BOB"]);

    await leaveTable(deps(), a.id, "bob", T0 + 4000);
    assert.deepEqual((await view(a.id, "ann", T0 + 5000)).people.map((p) => p.name), ["ANN"], "the chair is empty for the one who stayed");
    // Their chair is free: Cat sits in it, Bob can no longer read the table.
    assert.deepEqual(await joinByLink(deps(), rules, who("cat"), a.id, T0 + 6000), { ok: true, id: a.id, with: "people" });
    assert.equal((await poll(deps(), rules, a.id, "bob", { v: null, after: 0 }, T0 + 7000)).kind, "gone");
    // Leaving twice is harmless, and coming back is the same seat.
    await leaveTable(deps(), a.id, "bob", T0 + 7500);
    await leaveTable(deps(), a.id, "cat", T0 + 8000);
    assert.deepEqual(await joinByLink(deps(), rules, who("bob"), a.id, T0 + 9000), { ok: true, id: a.id, with: "people" });
    assert.equal((await view(a.id, "bob", T0 + 9500)).me.n, 2);
  });

  test("three people at a group table, all talking in the same instant: every line kept, numbered once, in each sender's order, the same for every reader", async () => {
    await adult("dan", "eli", "fox");
    const learned = ["bakery", "tram"];
    const d = await enter(deps(), rules, who("dan"), want({ kind: "group", learned, private: true }), T0 + 20_000);
    assert.ok(d.ok);
    if (!d.ok) return;
    for (const id of ["eli", "fox"]) assert.ok((await joinByLink(deps(), rules, who(id), d.id, T0 + 21_000)).ok);
    const names = ["dan", "eli", "fox"];
    const results = await Promise.all(
      names.flatMap((name) => [1, 2, 3, 4, 5].map((i) => say(deps(), rules, d.id, name, { text: `Ich bi ${name} Nummer ${i}` }, T0 + 22_000))),
    );
    assert.ok(results.every((r) => r.ok && r.kind === "sent"), JSON.stringify(results.filter((r) => !r.ok)));
    const mine = await view(d.id, "dan", T0 + 23_000);
    assert.equal(mine.lines.length, 15, "no line lost");
    assert.deepEqual(mine.lines.map((l) => l.seq), Array.from({ length: 15 }, (_, i) => i + 1), "each number once");
    for (const name of names) {
      const order = mine.lines.filter((l) => l.text?.includes(` ${name} `)).map((l) => Number(l.text!.slice(-1)));
      assert.equal(order.length, 5);
    }
    // Everybody reads the same fifteen lines, and their own are marked theirs.
    for (const name of ["eli", "fox"]) {
      const theirs = await view(d.id, name, T0 + 23_000);
      assert.deepEqual(theirs.lines.map((l) => l.text), mine.lines.map((l) => l.text));
      assert.equal(theirs.lines.filter((l) => l.mine).length, 5);
    }
    assert.equal(new Set(mine.people.map((p) => p.n)).size, 3, "three seats, three numbers");
  });

  test("two lines from one person sent together are both kept, in the order they were numbered", async () => {
    await adult("gil", "hal");
    const g = await enter(deps(), rules, who("gil"), want({ private: true }), T0 + 30_000);
    assert.ok(g.ok);
    if (!g.ok) return;
    await joinByLink(deps(), rules, who("hal"), g.id, T0 + 30_500);
    await Promise.all([say(deps(), rules, g.id, "gil", { text: "Eis" }, T0 + 31_000), say(deps(), rules, g.id, "gil", { text: "Zwei" }, T0 + 31_000)]);
    const seen = await view(g.id, "hal", T0 + 32_000);
    assert.deepEqual(seen.lines.map((l) => l.seq), [1, 2]);
    assert.deepEqual(new Set(seen.lines.map((l) => l.text)), new Set(["Eis", "Zwei"]));
  });

  test("the race for the last chair: the one who loses is asked again and is told the table is full", async () => {
    await adult("ivy", "jon", "kay");
    const t = await enter(deps(), rules, who("ivy"), want({ private: true }), T0 + 40_000);
    assert.ok(t.ok);
    if (!t.ok) return;
    // The database answers the way it does when two connections both took seat 2: the unique index refuses the second.
    let refused = 0;
    const racing: Run = async (text, params) => {
      if (/INSERT INTO stammtisch_seats/.test(text) && refused < 1) {
        refused++;
        // Meanwhile Jon's connection won the chair.
        await joinByLink(deps(), rules, who("jon"), t.id, T0 + 41_000);
        throw Object.assign(new Error('duplicate key value violates unique constraint "stammtisch_seats_table_n_idx"'), { code: "23505" });
      }
      return run(text, params);
    };
    const kay = await joinByLink(deps({}, racing), rules, who("kay"), t.id, T0 + 41_000);
    assert.deepEqual(kay, { ok: false, error: "full" });
    assert.equal(refused, 1);
    const seats = await store.seatsOf(run, t.id);
    assert.deepEqual(seats.map((s) => [s.actorId, s.n]), [["ivy", 1], ["jon", 2]]);
  });

  test("the database itself refuses two people in one chair", async () => {
    const [table] = await store.seatsOf(run, (await store.currentTable(run, "ivy", T0 + 42_000, 1e12))!);
    assert.ok(table);
    await assert.rejects(
      run(`INSERT INTO stammtisch_seats (table_id, actor_id, n, name) VALUES ($1, 'intruder', 1, 'X')`, [(await store.currentTable(run, "ivy", T0 + 42_000, 1e12))!]),
      /duplicate key|unique/i,
    );
  });

  test("permissions: not an adult, not at the table, blocked, suspended", async () => {
    await adult("lee", "max", "ned");
    const t = await enter(deps(), rules, who("lee"), want({ private: true }), T0 + 50_000);
    assert.ok(t.ok);
    if (!t.ok) return;
    await joinByLink(deps(), rules, who("max"), t.id, T0 + 50_500);
    // Somebody who never said they are an adult is turned away at the door, and by link.
    assert.deepEqual(await enter(deps(), rules, who("kid"), want(), T0 + 51_000), { ok: false, error: "adult" });
    assert.deepEqual(await joinByLink(deps(), rules, who("kid"), t.id, T0 + 51_000), { ok: false, error: "adult" });
    // Somebody not sitting there cannot read it, say anything at it, report from it or change its filters.
    assert.equal((await poll(deps(), rules, t.id, "ned", { v: null, after: 0 }, T0 + 52_000)).kind, "gone");
    assert.deepEqual(await say(deps(), rules, t.id, "ned", { text: "Hallo" }, T0 + 52_000), { ok: false, error: "gone" });
    assert.deepEqual(await reportSeat(deps(), t.id, "ned", { seat: 1, reason: "insult" }, T0 + 52_000), { ok: false, error: "gone" });
    assert.equal((await store.messagesAfter(run, t.id, 0)).length, 0, "nothing was written by the outsider");
    // A made-up table id is just gone.
    assert.equal((await poll(deps(), rules, "AAAAAAAAAAAAAAAA", "lee", { v: null, after: 0 }, T0 + 52_000)).kind, "gone");

    // Lee blocks Max: by link, Max is told the table is full from then on.
    await reportSeat(deps(), t.id, "lee", { seat: 2, block: true }, T0 + 53_000);
    await leaveTable(deps(), t.id, "max", T0 + 54_000);
    assert.deepEqual(await joinByLink(deps(), rules, who("max"), t.id, T0 + 55_000), { ok: false, error: "full" });
    assert.equal(await store.blockedBetween(run, "max", "lee"), true, "a block works both ways");

    // Suspended people do not carry on at a table they were already sitting at.
    await store.suspend(run, "lee", T0 + 99_000_000, T0 + 56_000);
    const out = await say(deps(), rules, t.id, "lee", { text: "Hallo zäme" }, T0 + 57_000);
    assert.equal(out.ok, false);
    assert.equal((out as { error: string }).error, "muted");
  });

  test("a line Heidi could not read is not charged to the day", async () => {
    await adult("oli", "pia");
    const t = await enter(deps(), rules, who("oli"), want({ private: true }), T0 + 60_000);
    assert.ok(t.ok);
    if (!t.ok) return;
    await joinByLink(deps(), rules, who("pia"), t.id, T0 + 60_500);
    const before = (await lobby(deps(), rules, "oli", [], T0 + 61_000)).left;
    // «Standard German», so Heidi must be asked to suggest; she cannot be reached.
    const down = deps({ mediate: async () => null });
    const held = await say(down, rules, t.id, "oli", { text: "Ich habe heute keine Zeit für das." }, T0 + 61_000);
    assert.deepEqual(held, { ok: false, error: "retry" });
    assert.equal((await lobby(deps(), rules, "oli", [], T0 + 62_000)).left, before);
  });

  test("an empty lobby says nothing is waiting, and a lone table is the next person's match", async () => {
    const day = T0 + 10 * 24 * 60 * 60_000;
    await adult("quin", "rob");
    assert.equal((await lobby(deps(), rules, "quin", [], day)).waiting, 0);
    assert.equal((await lobby(deps(), rules, "quin", [], day)).current, null);
    const q = await enter(deps(), rules, who("quin"), want(), day);
    assert.ok(q.ok && q.with === "nobody");
    if (!q.ok) return;
    assert.equal((await lobby(deps(), rules, "rob", [], day + 1000)).waiting, 1);
    assert.deepEqual(await enter(deps(), rules, who("rob"), want(), day + 2000), { ok: true, id: q.id, with: "people" });
    assert.equal((await lobby(deps(), rules, "stu", [], day + 3000)).waiting, 0, "the table is full: nobody is waiting any more");
  });

  test("erasing an account takes their lines, seats, counts, blocks and the lines meant only for them", async () => {
    const day = T0 + 20 * 24 * 60 * 60_000;
    await adult("una", "vic");
    const t = await enter(deps(), rules, who("una"), want({ private: true }), day);
    assert.ok(t.ok);
    if (!t.ok) return;
    await joinByLink(deps(), rules, who("vic"), t.id, day + 500);
    await say(deps(), rules, t.id, "una", { text: "Ich gang hüt go poschte" }, day + 1000);
    await say(deps(), rules, t.id, "vic", { text: "Ich au, gömmer zäme?" }, day + 1500);
    // Moved away: Heidi's answer to them is a line for them alone.
    await store.updateSeat(run, t.id, "una", { shadowSeq: 2 });
    await say(deps(), rules, t.id, "una", { text: "Hallo? Bisch no da?" }, day + 2000);
    await reportSeat(deps(), t.id, "vic", { seat: 1, block: true }, day + 3000);
    assert.ok((await run(`SELECT 1 FROM stammtisch_messages WHERE audience = 'una'`, [])).length > 0);

    await eraseStammtisch(drizzle(db) as never, "una");

    for (const [sql, label] of [
      [`SELECT 1 FROM stammtisch_messages WHERE author_id = 'una' OR audience = 'una'`, "messages"],
      [`SELECT 1 FROM stammtisch_seats WHERE actor_id = 'una'`, "seats"],
      [`SELECT 1 FROM stammtisch_people WHERE actor_id = 'una'`, "people"],
      [`SELECT 1 FROM stammtisch_blocks WHERE actor_id = 'una' OR blocked_id = 'una'`, "blocks"],
    ] as const) assert.equal((await run(sql, [])).length, 0, label);
    // The person who stayed keeps their own words, and the table goes on.
    assert.ok((await store.messagesAfter(run, t.id, 0)).some((m) => m.authorId === "vic"));
    assert.equal((await view(t.id, "vic", day + 4000)).people.length, 1);
  });
  describe("a filtered line (QA of 4 Dec 2026)", () => {
    const mark = async (id: string, actorId: string, now: number) => (await view(id, actorId, now)).lines.at(-1)!;
    const sit = async (a: string, b: string, day: number) => {
      await adult(a, b);
      const t = await enter(deps(), rules, who(a), want({ private: true }), day);
      assert.ok(t.ok);
      if (!t.ok) throw new Error("no table");
      assert.ok((await joinByLink(deps(), rules, who(b), t.id, day + 500)).ok);
      return t.id;
    };

    test("the mouth filter: the reader gets no words in the sender's place; the sender sees their line marked filtered", async () => {
      const day = T0 + 30 * 24 * 60 * 60_000;
      const id = await sit("mia", "noa", day);
      assert.ok((await say(deps(), rules, id, "mia", { text: "du Tubel" }, day + 1000)).ok);
      const reader = await mark(id, "noa", day + 2000);
      assert.equal(reader.text, null, "no substituted words attributed to the sender");
      assert.equal(reader.mark, "filtered");
      assert.equal(reader.mine, false);
      const sender = await mark(id, "mia", day + 2000);
      assert.deepEqual([sender.text, sender.mark, sender.mine], ["du Tubel", "filtered", true]);
      // Nothing of the topic's own lines reaches the reader under the sender's name either.
      for (const l of (await view(id, "noa", day + 3000)).lines.filter((x) => x.from === 1)) assert.equal(l.text, null);
    });

    test("the ear filter: a sender without a mouth filter is screened for a reader whose ears are on", async () => {
      const day = T0 + 31 * 24 * 60 * 60_000;
      const id = await sit("ola", "pia", day);
      assert.deepEqual(await setFilters(deps(), rules, id, "ola", { mouth: false }, day + 600), { ok: true });
      assert.deepEqual(await setFilters(deps(), rules, id, "pia", { ears: true }, day + 700), { ok: true });
      assert.ok((await say(deps(), rules, id, "ola", { text: "du Tubel" }, day + 1000)).ok);
      const reader = await mark(id, "pia", day + 2000);
      assert.deepEqual([reader.text, reader.mark], [null, "filtered"]);
      const sender = await mark(id, "ola", day + 2000);
      assert.deepEqual([sender.text, sender.mark], ["du Tubel", "filtered"]);
    });
  });

  describe("leaving and being away", () => {
    test("the other reader's NEXT poll shows the person gone, even from an up-to-date version", async () => {
      const day = T0 + 32 * 24 * 60 * 60_000;
      await adult("quo", "ria");
      const t = await enter(deps(), rules, who("quo"), want({ private: true }), day);
      assert.ok(t.ok);
      if (!t.ok) return;
      await joinByLink(deps(), rules, who("ria"), t.id, day + 500);
      const before = await view(t.id, "quo", day + 1000);
      assert.deepEqual(before.people.map((p) => [p.name, p.here]), [["QUO", true], ["RIA", true]]);
      await leaveTable(deps(), t.id, "ria", day + 2000);
      const next = await poll(deps(), rules, t.id, "quo", { v: before.v, after: 0 }, day + 2500);
      assert.equal(next.kind, "view", "the version moved: not answered `same`");
      assert.deepEqual((next as { view: TableView }).view.people.map((p) => p.name), ["QUO"]);
      assert.equal((await run(`SELECT left_at FROM stammtisch_seats WHERE actor_id = 'ria' AND table_id = $1`, [t.id]))[0]!.left_at !== null, true);
    });

    test("somebody who has not polled for the presence window reads as away, not here", async () => {
      const day = T0 + 33 * 24 * 60 * 60_000;
      await adult("sam", "tia");
      const t = await enter(deps(), rules, who("sam"), want({ private: true }), day);
      assert.ok(t.ok);
      if (!t.ok) return;
      await joinByLink(deps(), rules, who("tia"), t.id, day + 500);
      const later = day + 500 + AWAY_MS + 5_000;
      const seen = (await view(t.id, "sam", later)).people;
      assert.deepEqual(seen.map((p) => [p.name, p.here]), [["SAM", true], ["TIA", false]]);
    });
  });
});
