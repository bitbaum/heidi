import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { sweepPilots } from "../../mail/pilot-sweep.ts";
import type { Run } from "../../db/run.ts";
import { type LeadMoment, leadMailDue, nextLeadMail, officeHours, pilotStanding } from "./lead-mails.ts";
import { pilotFunnel } from "./pilot-funnel.ts";
import { askVoice } from "./voice.ts";
import { pilotsOverview } from "./pilots.ts";
import { pilotStory, stuck } from "./story.ts";
import { addNote, notesOf, readGoOn, spoken, waiting } from "./talk.ts";
import { saveOrgRequest, type OrgRequest } from "./request.ts";
import { capFor, isWorkAddress, PER_DOMAIN, SELF_CAP_MICRO, SELF_DAYS, SELF_SEATS, START_LINK_DAYS } from "./self-start.ts";
import { newToken, orgsOn, tokenHash } from "./store.ts";

// A Monday, ten in the morning in Zurich.
const NOW = new Date("2026-12-14T09:00:00.000Z");
const DAY = 86_400_000;
const later = (days: number) => new Date(NOW.getTime() + days * DAY);
const SECTORS = ["care", "everyday"];
const person = (id: string) => ({ actorId: id, displayName: `Person ${id}` });

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  const run = async (sql: string, params: unknown[]) => (await pg.query(sql, params)).rows as Record<string, unknown>[];
  const orgs = orgsOn(drizzle(pg, { schema }) as never);
  /** A request as the form saves it; answers with the token its mail carries. */
  const ask = async (email = "lead@seeblick.example", sector = "care", at = NOW) => {
    const token = newToken();
    await saveOrgRequest(run as never, { sector, organisation: "Seeblick", name: "Muster", email, locale: "de" } as OrgRequest, tokenHash(token));
    await pg.query("update org_requests set created_at = $1 where start_token = $2", [at.toISOString(), tokenHash(token)]);
    return token;
  };
  return { pg, orgs, ask };
}

test("a work address opens a pilot by itself; one anybody can have does not", () => {
  assert.ok(isWorkAddress("lead@seeblick.example"));
  for (const shared of ["a@gmail.com", "A@Bluewin.ch", "a@gmx.ch", "a@outlook.com", "nonsense"]) assert.ok(!isWorkAddress(shared), shared);
});

test("whoever opened a pilot can lower what it may cost and not raise it; the owner can", () => {
  const own = { selfStarted: true };
  assert.equal(capFor(5_000_000, own, false), 5_000_000);
  assert.equal(capFor(null, own, false), SELF_CAP_MICRO);
  assert.equal(capFor(SELF_CAP_MICRO * 9, own, false), SELF_CAP_MICRO);
  assert.equal(capFor(null, own, true), null);
  assert.equal(capFor(null, { selfStarted: false }, false), null);
});

test("the start link: one pilot however often it is pressed, then the way to its page; stopped, nothing", async () => {
  const { pg, orgs, ask } = await database();
  const token = await ask();
  assert.equal(await orgs.askedWith(token, NOW), "Seeblick");
  const first = await orgs.startPilot(token, SECTORS, NOW);
  assert.ok(first.outcome === "open" && first.first);
  assert.deepEqual({ seats: first.org.seats, days: first.org.passDays, cap: first.org.monthlyCapMicro, sector: first.org.sector, self: first.org.selfStarted }, { seats: SELF_SEATS, days: SELF_DAYS, cap: SELF_CAP_MICRO, sector: "care", self: true });
  assert.ok((await pg.query<{ handled_at: Date | null }>("select handled_at from org_requests")).rows[0]!.handled_at, "the request is dealt with");

  const again = await orgs.startPilot(token, SECTORS, NOW);
  assert.ok(again.outcome === "open" && !again.first);
  assert.equal(again.org.id, first.org.id);
  assert.equal(await orgs.claimAdmin(first.adminToken, person("x"), NOW), null, "the newer link counts");
  assert.ok(await orgs.claimAdmin(again.adminToken, person("lead"), NOW));
  assert.deepEqual(await orgs.startPilot(token, SECTORS, later(60)), { outcome: "running", orgId: first.org.id }, "still the way to the page, long after");
  assert.equal((await orgs.list()).length, 1);

  await orgs.setStopped(first.org.id, true, NOW);
  assert.equal((await orgs.startPilot(token, SECTORS, NOW)).outcome, "unknown");
  assert.equal(await orgs.askedWith(token, NOW), null);
  assert.equal((await orgs.join(first.org.joinToken, person("a"), NOW)).outcome, "unknown");
  assert.equal(await orgs.byJoinToken(first.org.joinToken), null);
  await orgs.setStopped(first.org.id, false, NOW);
  assert.equal((await orgs.join(first.org.joinToken, person("a"), NOW)).outcome, "joined");
});

test("a link too old, a token that is none, an area without situations, and a domain that opened its share", async () => {
  const { orgs, ask } = await database();
  const old = await ask();
  assert.equal((await orgs.startPilot(old, SECTORS, later(START_LINK_DAYS + 1))).outcome, "unknown");
  assert.equal((await orgs.startPilot("nonsense", SECTORS, NOW)).outcome, "unknown");
  for (let i = 0; i < PER_DOMAIN; i++) {
    const opened = await orgs.startPilot(await ask(`p${i}@group.example`, "security"), SECTORS, NOW);
    assert.ok(opened.outcome === "open");
    assert.equal(opened.org.sector, "everyday");
  }
  const fourth = await ask("p9@group.example");
  assert.equal((await orgs.startPilot(fourth, SECTORS, NOW)).outcome, "ask");
  assert.equal((await orgs.startPilot(await ask("a@other.example"), SECTORS, NOW)).outcome, "open", "another domain is not held up");
});

test("the owner's yes opens the same pilot for an address that could not; pressed twice it stays one", async () => {
  const { pg, orgs, ask } = await database();
  await ask("somebody@gmail.com");
  const id = (await pg.query<{ id: string }>("select id from org_requests")).rows[0]!.id;
  const first = await orgs.approve(id, SECTORS, NOW);
  assert.ok(first);
  assert.deepEqual([first.org.seats, first.org.passDays, first.org.monthlyCapMicro, first.org.selfStarted], [SELF_SEATS, SELF_DAYS, SELF_CAP_MICRO, true]);
  const again = await orgs.approve(id, SECTORS, NOW);
  assert.ok(again);
  assert.equal(again.org.id, first.org.id);
  assert.equal((await orgs.startPilot(first.token, SECTORS, NOW)).outcome, "unknown", "the newer link counts");
  const opened = await orgs.startPilot(again.token, SECTORS, NOW);
  assert.ok(opened.outcome === "open");
  assert.ok(await orgs.claimAdmin(opened.adminToken, person("lead"), NOW));
  assert.equal((await orgs.list()).length, 1);
  await orgs.setStopped(first.org.id, true, NOW);
  assert.equal(await orgs.approve(id, SECTORS, NOW), null, "stopped stays stopped");
});

test("each mail once, at its moment, and the first number comes before the fourth week", () => {
  const due = (input: Partial<LeadMoment>, days: number) => leadMailDue({ stage: "invite", claimedAt: NOW.toISOString(), mailed: [], people: 0, started: false, ...input }, later(days));
  assert.equal(due({}, 1), "welcome", "it did not go out at once");
  assert.equal(due({ mailed: ["welcome"] }, 1), null);
  assert.equal(due({ mailed: ["welcome"] }, 2), "invite");
  assert.equal(due({ mailed: ["welcome", "invite"] }, 3), null);
  assert.equal(due({}, 15), null);
  assert.equal(due({ stage: "first-check", people: 1 }, 5), "joined");
  assert.equal(due({ stage: "first-check", people: 1, mailed: ["joined"] }, 5), null);
  assert.equal(due({ stage: "practise", people: 3, started: true, mailed: ["joined"] }, 5), "start");
  assert.equal(due({ stage: "practise", people: 3, started: true, mailed: ["start"] }, 10), null, "«the first person joined» is old news by then");
  assert.equal(due({ stage: "second-check", people: 3, started: true, mailed: ["start"] }, 25), "second");
  assert.equal(due({ stage: "result", people: 3, started: true, mailed: ["second"] }, 40), "result");
  assert.equal(due({ stage: "result", mailed: ["result"] }, 40), null);
  assert.equal(nextLeadMail({ stage: "practise", claimedAt: NOW.toISOString(), mailed: ["welcome", "start"], people: 3, started: true }), "second");
  assert.equal(nextLeadMail({ stage: "practise", claimedAt: NOW.toISOString(), mailed: ["welcome"], people: 3, started: true }), "start");
  assert.ok(officeHours(NOW));
  assert.ok(!officeHours(new Date("2026-12-13T09:00:00Z")), "Sunday");
  assert.ok(!officeHours(new Date("2026-12-14T05:00:00Z")), "six in the morning");
  assert.ok(!officeHours(new Date("2026-12-14T16:30:00Z")), "half past five");
});

test("a start link proves its address until somebody runs the pilot, and one that was not used is reminded once, with a new link", async () => {
  const { orgs, ask } = await database();
  const token = await ask();
  assert.deepEqual(await orgs.provenBy(token, NOW), { email: "lead@seeblick.example", name: "Muster" });
  assert.equal(await orgs.provenBy(newToken(), NOW), null);
  const sent: string[] = [];
  const send = async (_to: string, mail: { text: string }) => Boolean(sent.push(mail.text));
  assert.deepEqual(await sweepPilots(orgs, later(1), send), { sent: 0, failed: 0 });
  assert.deepEqual(await sweepPilots(orgs, later(2), async () => false), { sent: 0, failed: 1 });
  assert.ok(await orgs.provenBy(token, later(2)), "a reminder that did not go out leaves the first link working");
  assert.deepEqual(await sweepPilots(orgs, later(2), send), { sent: 1, failed: 0 });
  assert.deepEqual(await sweepPilots(orgs, later(3), send), { sent: 0, failed: 0 }, "once");
  assert.equal(await orgs.provenBy(token, later(3)), null, "replaced");
  const fresh = /org\/start\/([\w-]+)/.exec(sent[0]!)![1]!;
  const opened = await orgs.startPilot(fresh, SECTORS, later(3));
  assert.ok(opened.outcome === "open");
  await orgs.claimAdmin(opened.adminToken, person("lead"), later(3));
  assert.equal(await orgs.provenBy(fresh, later(3)), null, "somebody runs it: the link makes no more accounts");
});

test("what is said around a pilot: it waits until the owner answers, the automatic mails are kept, and the story counts people without naming them", async () => {
  const { pg, orgs, ask } = await database();
  const run: Run = async (sql, params) => (await pg.query(sql, [...params])).rows as Record<string, unknown>[];
  const started = await orgs.startPilot(await ask(), SECTORS, NOW);
  assert.ok(started.outcome === "open");
  const id = started.org.id;
  await orgs.claimAdmin(started.adminToken, person("lead"), NOW);
  await orgs.markMailed(id, "welcome");
  await orgs.markMailed(id, "welcome");
  assert.deepEqual((await notesOf(run, id)).map((n) => [n.side, n.body]), [["auto", "welcome"]], "once");
  for (const who of ["ana", "bo"]) await orgs.join(started.org.joinToken, person(who), later(1));
  await addNote(run, { orgId: id, side: "lead", kind: "question", body: "Wie lange?" }, later(1));
  await addNote(run, { orgId: id, side: "lead", kind: "go-on", body: "20" }, later(2));
  const open = waiting(await notesOf(run, id));
  assert.deepEqual([open?.note.kind, open?.since], ["go-on", later(1).toISOString()]);
  const key = "11111111-1111-4111-8111-111111111111";
  for (let i = 0; i < 2; i++) await addNote(run, { id: key, orgId: id, side: "owner", kind: "reply", body: "Gern." }, later(3));
  const notes = await notesOf(run, id);
  assert.equal(waiting(notes), null);
  assert.equal(spoken(notes).length, 3, "the same form twice is one answer, the mails are not talk");
  const story = await pilotStory(run, id, notes);
  assert.deepEqual(story.find((s) => s.kind === "joined"), { at: later(1).toISOString(), kind: "joined", n: 2 });
  assert.ok(["asked", "opened", "started"].every((kind) => story.some((s) => s.kind === kind)));
  assert.doesNotMatch(JSON.stringify(story), /ana|Person/);
  const [pilot] = await pilotsOverview(orgs, run, later(4));
  assert.deepEqual([pilot!.stage, pilot!.next, pilot!.stuck, pilot!.waiting], ["first-check", "joined", null, null]);
});

test("a wish to go on needs a number of people and one of the offered lengths", () => {
  assert.deepEqual(readGoOn({ people: "20", months: "12", note: " bald " }), { people: 20, months: 12, note: "bald" });
  for (const bad of [{ people: "0", months: "12" }, { people: "20", months: "5" }, { people: "", months: "3" }, { people: "2.5", months: "3" }]) assert.equal(readGoOn({ note: null, ...bad }), null);
});

test("a pilot asks for the owner's hand when the link stays closed or nobody comes", () => {
  const at = (claimedAt: string | null, days: number, more = {}) => stuck({ claimedAt, openedAt: NOW.toISOString(), stage: "invite", stopped: false, fromRequest: true, ...more }, later(days));
  assert.equal(at(null, 4), null);
  assert.equal(at(null, 5), "unopened");
  assert.equal(at(NOW.toISOString(), 5), "nobody");
  assert.equal(at(NOW.toISOString(), 5, { stage: "practise" }), null);
  assert.equal(at(null, 9, { stopped: true }), null);
});

test("the sweep writes to the person who asked, once; a refused mail is tried again; switched off or stopped, none", async () => {
  const { orgs, ask } = await database();
  const started = await orgs.startPilot(await ask(), SECTORS, NOW);
  assert.ok(started.outcome === "open");
  // Made in the back office, without a request: no mails.
  await orgs.create({ name: "Other", sector: "care", seats: 2, passDays: 42, createdBy: "owner" }, NOW);
  assert.equal((await orgs.leads()).length, 0, "nobody has claimed it yet");
  await orgs.claimAdmin(started.adminToken, person("lead"), NOW);
  assert.equal(pilotStanding(started.org, await orgs.members(started.org.id), await orgs.checks(started.org), later(3)).stage, "invite");

  const sent: { to: string; subject: string; text: string; key: string }[] = [];
  let works = false;
  const send = async (to: string, mail: { subject: string; text: string }, key: string) => {
    if (works) sent.push({ to, subject: mail.subject, text: mail.text, key });
    return works;
  };
  await orgs.markMailed(started.org.id, "welcome");
  await orgs.setLeadMails(started.org.id, false);
  assert.deepEqual(await sweepPilots(orgs, later(3), send), { sent: 0, failed: 0 }, "switched off");
  await orgs.setLeadMails(started.org.id, true);
  assert.deepEqual(await sweepPilots(orgs, later(3), send), { sent: 0, failed: 1 });
  works = true;
  assert.deepEqual(await sweepPilots(orgs, later(3), send), { sent: 1, failed: 0 });
  assert.deepEqual(await sweepPilots(orgs, later(4), send), { sent: 0, failed: 0 }, "once");
  assert.equal(sent[0]!.to, "lead@seeblick.example");
  assert.equal(sent[0]!.key, `pilot:${started.org.id}:invite`);
  assert.match(sent[0]!.text, new RegExp(`/org/${started.org.id}`));
  await orgs.setStopped(started.org.id, true);
  assert.equal((await orgs.leads()).length, 0);
});

test("the lead can use what they decide about, without taking a seat; the team's voice is totals from three answers", async () => {
  const { pg, orgs, ask } = await database();
  const run: Run = async (sql, params) => (await pg.query(sql, [...params])).rows as Record<string, unknown>[];
  const started = await orgs.startPilot(await ask(), SECTORS, NOW);
  assert.ok(started.outcome === "open");
  const id = started.org.id;
  await orgs.claimAdmin(started.adminToken, person("lead"), NOW);
  assert.equal((await run("select plan_id from entitlements where actor_id = 'lead'", []))[0]?.plan_id, "org-seat");
  assert.equal((await orgs.list())[0]!.taken, 0);
  assert.equal(await orgs.voiceOf(id, "lead"), null, "asked of the team, not of the lead");
  assert.deepEqual({ ...(await pilotFunnel(run)) }, { asked: 1, opened: 1, joined: 0, number: 0, result: 0, goOn: 0, daysToNumber: null });

  for (const who of ["a", "b", "c"]) {
    await orgs.join(started.org.joinToken, person(who), later(1));
    assert.equal(await orgs.voices(id), null, "fewer than three answers");
    await orgs.setVoice(id, who, { helps: who === "c" ? "no" : "some", goesOn: who !== "c" });
    await run("insert into checks (actor_id, course, domain, form, score, total, taken_at) values ($1, $2, 'care', 'before', 5, 10, $3)", [who, started.org.course, later(who === "c" ? 4 : 2).toISOString()]);
  }
  await orgs.setVoice(id, "stranger", { helps: "yes", goesOn: true });
  assert.deepEqual(await orgs.voices(id), { answers: 3, helps: 2, goesOn: 2 });
  const funnel = await pilotFunnel(run);
  assert.deepEqual([funnel.joined, funnel.number, funnel.result, funnel.daysToNumber], [1, 1, 0, 4]);
  assert.ok(!askVoice(NOW.toISOString(), later(6)));
  assert.ok(askVoice(NOW.toISOString(), later(7)));
});
