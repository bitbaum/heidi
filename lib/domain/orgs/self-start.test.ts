import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../db/schema.ts";
import { sweepPilots } from "../../mail/pilot-sweep.ts";
import { leadMailDue, officeHours, pilotStanding } from "./lead-mails.ts";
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

test("each mail once, at its moment", () => {
  const due = (stage: Parameters<typeof leadMailDue>[0]["stage"], days: number, mailed: string[] = []) => leadMailDue({ stage, claimedAt: NOW.toISOString(), mailed }, later(days));
  assert.equal(due("invite", 2), null);
  assert.equal(due("invite", 3), "invite");
  assert.equal(due("invite", 3, ["invite"]), null);
  assert.equal(due("invite", 15), null);
  assert.equal(due("first-check", 5), null);
  assert.equal(due("practise", 10), null);
  assert.equal(due("second-check", 25, ["invite"]), "second");
  assert.equal(due("result", 40, ["invite", "second"]), "result");
  assert.equal(due("result", 40, ["result"]), null);
  assert.ok(officeHours(NOW));
  assert.ok(!officeHours(new Date("2026-12-13T09:00:00Z")), "Sunday");
  assert.ok(!officeHours(new Date("2026-12-14T05:00:00Z")), "six in the morning");
  assert.ok(!officeHours(new Date("2026-12-14T16:30:00Z")), "half past five");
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
