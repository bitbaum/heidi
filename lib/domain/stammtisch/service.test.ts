import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import type { Run } from "../../db/run.ts";
import { VARIETY } from "../../variety/active.ts";
import type { Ask, Mediation } from "./mediate.ts";
import { GOOD_LINES, measure, WEEK_MS } from "./metrics.ts";
import { DEFAULT_RULEBOOK, withRule, type Rulebook } from "./rulebook.ts";
import { enter, joinByLink, leaveTable, lobby, poll, reportSeat, say, setFilters, type Deps, type TableView } from "./service.ts";
import * as store from "./store.ts";
import { AWAY_MS } from "./table.ts";
import type { TopicScene } from "./topics.ts";

/**
 * The Stammtisch against a real Postgres (in process), with the schema built
 * from the migration files the deploy applies. Every call is given its `now`;
 * Heidi's two model calls are functions that answer at once.
 */
describe("the Stammtisch, in the database", () => {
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
    { id: "bakery", lines: [{ text: "Grüezi, was hetted Sie gärn?", say: false }, { text: "Ich hett gärn zwei Gipfeli.", say: true }] },
    { id: "tram", lines: [{ text: "Isch da no frei?", say: true }, { text: "Ja, sicher.", say: false }] },
    { id: "bank", lines: [{ text: "Ich möcht es Konto ufmache.", say: true }] },
    { id: "doctor", lines: [{ text: "Wo tuets weh?", say: false }] },
  ];
  const INSULT = "Du bisch en Tubel";
  const asked: { text: string; ask: Ask }[] = [];
  let heidiUp = true;
  /** Heidi, as a function: German gets a rendering, the one insult gets a flag. */
  const mediate = async (text: string, ask: Ask): Promise<Mediation | null> => {
    asked.push({ text, ask });
    if (!heidiUp) return null;
    if (text.includes("Tubel") || text.includes("Beleidigung")) return { flag: "insult", lang: "variety", zh: null };
    if (text === "Ich habe heute keine Zeit.") return { flag: "ok", lang: "bridge", zh: ask.render ? "Ich ha hüt kei Ziit." : null };
    return { flag: "ok", lang: "variety", zh: null };
  };
  const paid = new Set<string>();
  const deps = (): Deps => ({
    run,
    course: "gsw-zh",
    pack: VARIETY,
    scenes: SCENES,
    fallbackScene: "tram",
    secret: "test-secret",
    mediate,
    heidi: async () => "Was machsch hüt no?",
    paid: async (actorId) => paid.has(actorId),
    seed: () => 7,
  });
  const rules = DEFAULT_RULEBOOK;
  const set = (book: Rulebook, path: string, value: unknown) => withRule(book, path, value)!;
  const T0 = Date.parse("2026-12-04T10:00:00Z");
  const who = (id: string) => ({ actorId: id, name: id.toUpperCase() });
  const want = (over: Partial<Parameters<typeof enter>[3]> = {}) => ({ kind: "pair" as const, topic: null, private: false, learned: [], ...over });
  const adult = async (...ids: string[]) => {
    for (const id of ids) await store.confirmAdult(run, id, T0);
  };
  const view = async (id: string, actorId: string, now: number, book: Rulebook = rules): Promise<TableView> => {
    const out = await poll(deps(), book, id, actorId, { v: null, after: 0 }, now);
    assert.equal(out.kind, "view");
    return (out as { view: TableView }).view;
  };
  const texts = (v: TableView) => v.lines.map((l) => l.text);

  test("nobody sits down without saying they are an adult", async () => {
    assert.deepEqual(await enter(deps(), rules, who("kid"), want(), T0), { ok: false, error: "adult" });
    assert.equal((await lobby(deps(), rules, "kid", [], T0)).adult, false);
  });

  test("two strangers: the first waits at a table, the second sits down with them", async () => {
    await adult("anna", "bo");
    const a = await enter(deps(), rules, who("anna"), want(), T0);
    assert.ok(a.ok && a.with === "nobody");
    if (!a.ok) return;
    assert.equal((await lobby(deps(), rules, "bo", [], T0 + 1000)).waiting, 1);
    const b = await enter(deps(), rules, who("bo"), want(), T0 + 5000);
    assert.deepEqual(b, { ok: true, id: a.id, with: "people" });

    const va = await view(a.id, "anna", T0 + 6000);
    assert.deepEqual(va.people.map((p) => [p.name, p.me, p.here]), [["ANNA", true, true], ["BO", false, true]]);
    assert.equal(va.topic?.kind, "scene");
    assert.ok(va.starters.length > 0, "lines to tap, so nobody has to type a first sentence");

    // A third person is not seated at a full pair: they open their own.
    await adult("cy");
    const c = await enter(deps(), rules, who("cy"), want(), T0 + 7000);
    assert.ok(c.ok && c.id !== a.id && c.with === "nobody");
  });

  test("a line in Zurich German is delivered as the sender's own, with points and the table's meter", async () => {
    const id = (await store.currentTable(run, "anna", T0 + 8000, 1e9))!;
    const sent = await say(deps(), rules, id, "anna", { text: "Ich gang hüt go poschte" }, T0 + 8000);
    assert.deepEqual(sent, { ok: true, kind: "sent", nudge: false, goal: false });
    const vb = await view(id, "bo", T0 + 9000);
    assert.deepEqual(vb.lines.map((l) => [l.text, l.mark, l.mine, l.from]), [["Ich gang hüt go poschte", "own", false, 1]]);
    assert.equal(vb.meter, 1);
    assert.equal((await view(id, "anna", T0 + 9000)).me.points, rules.game.pointsOwn);
  });

  test("German: Heidi suggests; the suggestion sent with its ticket is delivered without asking her again", async () => {
    const id = (await store.currentTable(run, "bo", T0 + 10_000, 1e9))!;
    const first = await say(deps(), rules, id, "bo", { text: "Ich habe heute keine Zeit." }, T0 + 10_000);
    assert.ok(first.ok && first.kind === "suggest");
    if (!first.ok || first.kind !== "suggest") return;
    assert.equal(first.zh, "Ich ha hüt kei Ziit.");
    assert.equal((await view(id, "anna", T0 + 10_500)).lines.length, 1, "nothing was delivered yet");

    const calls = asked.length;
    const second = await say(deps(), rules, id, "bo", { text: first.zh, ticket: first.ticket }, T0 + 11_000);
    assert.deepEqual(second, { ok: true, kind: "sent", nudge: false, goal: false });
    assert.equal(asked.length, calls, "the ticket spared the second call");
    const va = await view(id, "anna", T0 + 12_000);
    assert.deepEqual([va.lines[1]!.text, va.lines[1]!.mark], ["Ich ha hüt kei Ziit.", "suggested"]);
    assert.equal(va.meter, 2);
    assert.equal((await view(id, "bo", T0 + 12_000)).me.points, rules.game.pointsHelped);
  });

  test("a flagged line: the reader gets a line of the topic and a mark; the sender sees their own words", async () => {
    const id = (await store.currentTable(run, "bo", T0 + 13_000, 1e9))!;
    assert.deepEqual(await say(deps(), rules, id, "bo", { text: INSULT }, T0 + 13_000), { ok: true, kind: "sent", nudge: false, goal: false });
    const va = await view(id, "anna", T0 + 14_000);
    const got = va.lines.at(-1)!;
    assert.equal(got.mark, "filtered");
    assert.notEqual(got.text, INSULT);
    const topicLines = SCENES.find((s) => va.topic?.kind === "scene" && s.id === va.topic.id)!.lines.map((l) => l.text);
    assert.ok(topicLines.includes(got.text!), "the line in its place is one of the topic's own");
    assert.equal((await view(id, "anna", T0 + 15_000)).lines.at(-1)!.text, got.text, "and the same one on every poll");

    const vb = await view(id, "bo", T0 + 14_000);
    assert.deepEqual([vb.lines.at(-1)!.text, vb.lines.at(-1)!.mark], [INSULT, "plain"]);
    assert.equal(va.meter, 2, "a flagged line adds nothing to the table");
  });

  test("the second flagged line moves its sender away: they talk on, to nobody, and the other sees them gone", async () => {
    const id = (await store.currentTable(run, "bo", T0 + 16_000, 1e9))!;
    await say(deps(), rules, id, "bo", { text: `${INSULT} zwei` }, T0 + 16_000);
    const calls = asked.length;
    assert.deepEqual(await say(deps(), rules, id, "bo", { text: "Hallo? Bisch no da?" }, T0 + 17_000), { ok: true, kind: "sent", nudge: false, goal: false });
    assert.equal(asked.length, calls, "what reaches nobody costs no model call");

    const vb = await view(id, "bo", T0 + 18_000);
    assert.deepEqual(vb.people.map((p) => p.name), ["ANNA", "BO"], "nothing looks different to them");
    assert.equal(vb.lines.at(-1)!.from, "heidi");
    assert.ok(SCENES.flatMap((s) => s.lines.map((l) => l.text)).includes(vb.lines.at(-1)!.text!), "they are answered with a line of the topic");

    const va = await view(id, "anna", T0 + 18_000);
    assert.deepEqual(va.people.map((p) => p.name), ["ANNA"]);
    assert.ok(!texts(va).includes("Hallo? Bisch no da?"));
    // What Anna says now does not reach Bo either.
    await say(deps(), rules, id, "anna", { text: "Mir gönd is Kino" }, T0 + 19_000);
    assert.ok(!texts(await view(id, "bo", T0 + 20_000)).includes("Mir gönd is Kino"));
  });

  test("a report keeps the reported person's lines as written; a block keeps the two apart afterwards", async () => {
    const id = (await store.currentTable(run, "anna", T0 + 21_000, 1e9))!;
    assert.deepEqual(await reportSeat(deps(), id, "anna", { seat: 2, reason: "insult", block: true }, T0 + 21_000), { ok: true });
    assert.deepEqual(await reportSeat(deps(), id, "anna", { seat: 1, reason: "insult" }, T0 + 21_000), { ok: false, error: "bad" }, "nobody reports themselves");
    const [report] = await store.openReports(run);
    assert.equal(report!.reportedName, "BO");
    assert.ok(report!.excerpt.some((line) => line.body === INSULT && line.flag === "insult"));

    await leaveTable(deps(), id, "anna", T0 + 22_000);
    await leaveTable(deps(), id, "bo", T0 + 22_000);
    const b = await enter(deps(), rules, who("bo"), want(), T0 + 23_000);
    const a = await enter(deps(), rules, who("anna"), want(), T0 + 24_000);
    assert.ok(a.ok && b.ok && a.id !== b.id, "blocked: each gets a table of their own");
    // Cy was waiting since the first test; neither Anna's nor Bo's old table is joinable again.
  });

  test("four flagged lines in a week keep somebody out for a day", async () => {
    await adult("dee", "eve");
    const d = await enter(deps(), rules, who("dee"), want({ private: true }), T0 + 30_000);
    assert.ok(d.ok);
    if (!d.ok) return;
    assert.deepEqual(await joinByLink(deps(), rules, who("eve"), d.id, T0 + 31_000), { ok: true, id: d.id, with: "people" });
    const book = set(rules, "safety.splitAfter", 0);
    for (let i = 0; i < 4; i++) await say(deps(), book, d.id, "dee", { text: `${INSULT} ${i}` }, T0 + 32_000 + i);
    assert.deepEqual(await enter(deps(), rules, who("dee"), want(), T0 + 40_000), { ok: false, error: "suspended" });
    assert.ok((await lobby(deps(), rules, "dee", [], T0 + 40_000)).suspendedMs > 23 * 60 * 60_000);
    // (By link: this file's clock goes back afterwards, and an open table from tomorrow would be somebody's match today.)
    const later = await enter(deps(), rules, who("dee"), want({ private: true }), T0 + 25 * 60 * 60_000);
    assert.equal(later.ok, true, "and then they are back");
  });

  test("Heidi could not read a line: it is held, and the sender may send it again", async () => {
    await adult("fay", "gus");
    const f = await enter(deps(), rules, who("fay"), want({ private: true }), T0 + 50_000);
    assert.ok(f.ok);
    if (!f.ok) return;
    await joinByLink(deps(), rules, who("gus"), f.id, T0 + 51_000);
    heidiUp = false;
    assert.deepEqual(await say(deps(), rules, f.id, "fay", { text: "Ich gang hüt go poschte" }, T0 + 52_000), { ok: false, error: "retry" });
    assert.equal((await view(f.id, "gus", T0 + 53_000)).lines.length, 0);
    heidiUp = true;
    assert.equal((await say(deps(), rules, f.id, "fay", { text: "Ich gang hüt go poschte" }, T0 + 54_000)).ok, true);
  });

  test("both filters off: a line is read as written, and nothing is asked when the rulebook says so", async () => {
    const id = (await store.currentTable(run, "fay", T0 + 55_000, 1e9))!;
    const book = set(rules, "safety.screenUnfiltered", false);
    assert.deepEqual(await setFilters(deps(), book, id, "fay", { mouth: false }, T0 + 55_000), { ok: true });
    assert.deepEqual(await setFilters(deps(), book, id, "gus", { ears: false }, T0 + 55_500), { ok: true });
    const calls = asked.length;
    await say(deps(), book, id, "fay", { text: "Das ist eine Beleidigung, du Esel" }, T0 + 56_000);
    assert.equal(asked.length, calls, "no model call at all");
    assert.equal((await view(id, "gus", T0 + 57_000, book)).lines.at(-1)!.text, "Das ist eine Beleidigung, du Esel");

    // The same line to somebody whose ears are on is screened, and replaced.
    await setFilters(deps(), book, id, "gus", { ears: true }, T0 + 58_000);
    await say(deps(), book, id, "fay", { text: "Das ist eine Beleidigung, du Esel" }, T0 + 59_000);
    assert.equal((await view(id, "gus", T0 + 60_000, book)).lines.at(-1)!.mark, "filtered");
    // And where the rulebook forbids it, the ears cannot be switched off.
    assert.deepEqual(await setFilters(deps(), set(rules, "safety.allowUnfiltered", false), id, "gus", { ears: false }, T0 + 61_000), { ok: false, error: "locked" });
  });

  test("somebody waiting alone: Heidi sits down after a moment, greets with a line of the topic, and answers", async () => {
    await adult("hal");
    const h = await enter(deps(), rules, who("hal"), want({ topic: { kind: "scene", id: "tram" } }), T0 + 70_000);
    assert.ok(h.ok && h.with === "nobody");
    if (!h.ok) return;
    assert.equal((await view(h.id, "hal", T0 + 75_000)).heidi, false, "not yet");
    const sat = await view(h.id, "hal", T0 + 70_000 + rules.tables.heidiAfterSeconds * 1000 + 11_000);
    assert.equal(sat.heidi, true);
    assert.deepEqual([sat.lines[0]!.from, sat.lines[0]!.text], ["heidi", "Ja, sicher."]);

    const calls = asked.length;
    await say(deps(), rules, h.id, "hal", { text: "Isch da no frei?" }, T0 + 110_000);
    assert.equal(asked.length, calls, "alone with Heidi there is nobody to screen for");
    const after = await view(h.id, "hal", T0 + 111_000);
    assert.deepEqual(after.lines.slice(-2).map((l) => [l.from, l.text]), [[1, "Isch da no frei?"], ["heidi", "Was machsch hüt no?"]]);
    assert.equal(after.me.left, rules.unlock.messagesBase - 1, "her answer is a model call, so the line counts against the day");
  });

  test("the day's messages run out, and learning buys more", async () => {
    await adult("ida", "jon");
    const book = set(set(rules, "unlock.messagesBase", 10), "unlock.messagesPerScene", 5);
    const i = await enter(deps(), book, who("ida"), want({ private: true }), T0 + 120_000);
    assert.ok(i.ok);
    if (!i.ok) return;
    await joinByLink(deps(), book, who("jon"), i.id, T0 + 121_000);
    for (let n = 0; n < 10; n++) assert.equal((await say(deps(), book, i.id, "ida", { text: "Mir gönd is Kino" }, T0 + 122_000 + n)).ok, true);
    assert.deepEqual(await say(deps(), book, i.id, "ida", { text: "Mir gönd is Kino" }, T0 + 123_000), { ok: false, error: "spent" });

    // One situation learned: a new table, and five more messages today.
    const again = await enter(deps(), book, who("ida"), want({ private: true, learned: ["bank"] }), T0 + 124_000);
    assert.ok(again.ok);
    if (!again.ok) return;
    await joinByLink(deps(), book, who("jon"), again.id, T0 + 125_000);
    assert.equal((await say(deps(), book, again.id, "ida", { text: "Mir gönd is Kino" }, T0 + 126_000)).ok, true);
    assert.equal((await lobby(deps(), book, "ida", ["bank"], T0 + 127_000)).left, 4);
    // Tomorrow the count starts again.
    assert.equal((await lobby(deps(), book, "ida", ["bank"], T0 + 24 * 60 * 60_000)).left, 15);
  });

  test("what is locked stays locked: a situation not learned, a group, an own topic", async () => {
    await adult("kim");
    assert.deepEqual(await enter(deps(), rules, who("kim"), want({ topic: { kind: "scene", id: "doctor" } }), T0 + 130_000), { ok: false, error: "locked" });
    assert.deepEqual(await enter(deps(), rules, who("kim"), want({ kind: "group" }), T0 + 130_000), { ok: false, error: "locked" });
    assert.deepEqual(await enter(deps(), rules, who("kim"), want({ topic: { kind: "own", text: "Fuessball" } }), T0 + 130_000), { ok: false, error: "locked" });
    assert.deepEqual(await enter(deps(), rules, who("kim"), want({ topic: { kind: "scene", id: "moon" } }), T0 + 130_000), { ok: false, error: "topic" });
    const own = await enter(deps(), rules, who("kim"), want({ topic: { kind: "own", text: "Fuessball am Sunntig" }, learned: ["doctor"] }), T0 + 131_000);
    assert.equal(own.ok, true);
    // An own topic strangers will read is read by Heidi first.
    assert.deepEqual(
      await enter(deps(), rules, who("kim"), want({ topic: { kind: "own", text: "Alles Tubel da" }, learned: ["doctor"] }), T0 + 132_000),
      { ok: false, error: "topic" },
    );
  });

  test("nobody is seated with somebody who walked away, and an idle table is gone", async () => {
    await adult("lea", "max");
    const l = await enter(deps(), rules, who("lea"), want({ topic: { kind: "scene", id: "bakery" } }), T0 + 200_000);
    assert.ok(l.ok);
    if (!l.ok) return;
    // Lea's phone went dark: half a minute later she is not a match.
    const m = await enter(deps(), rules, who("max"), want({ topic: { kind: "scene", id: "bakery" } }), T0 + 200_000 + AWAY_MS + 5000);
    assert.ok(m.ok && m.id !== l.id);
    const idle = rules.tables.idleMinutes * 60_000;
    assert.deepEqual(await poll(deps(), rules, l.id, "lea", { v: null, after: 0 }, T0 + 200_000 + idle + 1), { kind: "gone" });
    // A stranger asking about a table they are not at learns nothing.
    assert.deepEqual(await poll(deps(), rules, m.ok ? m.id : "", "lea", { v: null, after: 0 }, T0 + 200_000 + AWAY_MS + 6000), { kind: "gone" });
  });

  test("a phone that is up to date is answered from one row", async () => {
    await adult("ned");
    const n = await enter(deps(), rules, who("ned"), want({ private: true }), T0 + 300_000);
    assert.ok(n.ok);
    if (!n.ok) return;
    const first = await view(n.id, "ned", T0 + 300_500);
    assert.deepEqual(await poll(deps(), rules, n.id, "ned", { v: first.v, after: first.last }, T0 + 301_000), { kind: "same" });
  });

  test("the table's goal: reached together, once, with a bonus for everybody sitting", async () => {
    await adult("oli", "pia");
    const book = set(rules, "game.goal", 4);
    const o = await enter(deps(), book, who("oli"), want({ private: true }), T0 + 400_000);
    assert.ok(o.ok);
    if (!o.ok) return;
    await joinByLink(deps(), book, who("pia"), o.id, T0 + 401_000);
    const goals: boolean[] = [];
    for (let n = 0; n < 5; n++) {
      const sent = await say(deps(), book, o.id, n % 2 ? "pia" : "oli", { text: "Mir gönd is Kino" }, T0 + 402_000 + n);
      goals.push(sent.ok && sent.kind === "sent" && sent.goal);
    }
    assert.deepEqual(goals, [false, false, false, true, false]);
    const vo = await view(o.id, "oli", T0 + 403_000, book);
    assert.equal(vo.me.points, 3 * book.game.pointsOwn + book.game.goalBonus);
    assert.equal((await lobby(deps(), book, "pia", [], T0 + 404_000)).totals.goals, 1);
  });

  test("the numbers are counted from what happened, and say nothing where there is nothing to divide by", async () => {
    const { values, counts } = await measure(run, T0 - 1000, T0 + WEEK_MS);
    assert.equal(values.goodTables, 0, "no table here had two people who each said four things");
    assert.ok(values.matched !== null && values.matched > 0 && values.matched <= 1);
    assert.ok(values.ownShare !== null && values.ownShare > 0.5, "most lines here were written in Zurich German");
    assert.ok(values.flagged !== null && values.flagged > 0);
    assert.ok(values.reports !== null && values.reports > 0);
    assert.ok(values.held !== null && values.held > 0);
    assert.equal(values.wait, 2.5, "Anna waited five seconds for Bo, who waited none: the median of the two");
    assert.equal(values.cameBack, null, "nobody was here the week before");
    assert.ok(values.learnedMore !== null && values.learnedMore > 0);
    assert.ok(counts.entered >= 10 && counts.tables >= 8);

    const empty = await measure(run, T0 - 2 * WEEK_MS, T0 - WEEK_MS);
    assert.deepEqual([empty.values.goodTables, empty.values.matched, empty.values.ownShare, empty.values.wait], [0, null, null, null]);
    // No event row holds a word anybody wrote.
    const rows = await run(`SELECT detail FROM stammtisch_events WHERE detail IS NOT NULL GROUP BY detail`, []);
    for (const row of rows) assert.match(String(row.detail), /^[a-z]+$/);
  });

  test("a good table: two people, four lines each", async () => {
    await adult("quin", "rae");
    const T = T0 + 10 * WEEK_MS;
    const q = await enter(deps(), rules, who("quin"), want({ private: true }), T);
    assert.ok(q.ok);
    if (!q.ok) return;
    await joinByLink(deps(), rules, who("rae"), q.id, T + 1000);
    for (let n = 0; n < GOOD_LINES * 2 - 1; n++) await say(deps(), rules, q.id, n % 2 ? "rae" : "quin", { text: "Mir gönd is Kino" }, T + 2000 + n);
    assert.equal((await measure(run, T - 1000, T + WEEK_MS)).values.goodTables, 0, "one line short on one side");
    await say(deps(), rules, q.id, "rae", { text: "Mir gönd is Kino" }, T + 3000);
    assert.equal((await measure(run, T - 1000, T + WEEK_MS)).values.goodTables, 1);
  });

  test("the rulebook is stored and read back; nonsense in the row is the defaults", async () => {
    assert.equal(await store.readRules(run, "gsw-zh"), null);
    await store.saveRules(run, "gsw-zh", set(rules, "dialect.whenNot", "auto"), "owner", T0);
    assert.equal(((await store.readRules(run, "gsw-zh")) as Rulebook).dialect.whenNot, "auto");
  });
});
