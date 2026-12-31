import { test } from "node:test";
import assert from "node:assert/strict";
import type { Run } from "../../db/run.ts";
import { goTarget } from "../../config/promote/index.ts";
import { choosePlace, postFor, promoteLog, stepDone, waiting } from "./promote.ts";

/** The log as one list in memory: `record` inserts, `eventsBySubject` reads. */
function log(): Run {
  const rows: Record<string, unknown>[] = [];
  return (async (sql: string, args: unknown[]) => {
    if (/^insert into growth_events/.test(sql)) rows.push({ subject: args[0], kind: args[1], at: args[2], actor_id: args[3], data: args[4] });
    return /^select/.test(sql) ? rows : [];
  }) as unknown as Run;
}
const anna = { actorId: "Actor_ANNA/1", name: "Anna" };
const ben = { actorId: "ben", name: "Ben" };
const day = (n: number) => new Date(Date.UTC(2026, 0, n, 10));

test("a person chooses a place once and is led through its steps, whatever the others did", async () => {
  const run = log();
  assert.deepEqual(await waiting(run, anna.actorId, day(1)), { place: null, step: null });
  assert.equal(await choosePlace(run, "nowhere", anna, day(1)), false);
  assert.equal(await choosePlace(run, "us", anna, day(1)), true);
  assert.equal((await waiting(run, anna.actorId, day(1))).step?.id, "try");
  await choosePlace(run, "us", ben, day(1));
  await stepDone(run, { place: "us", step: "try" }, ben, day(1));
  assert.equal((await waiting(run, anna.actorId, day(1))).step?.id, "try", "Ben's step is not Anna's");
  assert.equal(await stepDone(run, { place: "us", step: "try", note: "  The button was hard to find. " }, anna, day(2)), true);
  assert.equal((await waiting(run, anna.actorId, day(2))).step?.id, "friends");
  assert.equal(await stepDone(run, { place: "us", step: "invented" }, anna, day(2)), false);
  const all = (await promoteLog(run, ben.actorId)).all("us");
  assert.deepEqual(all.map((d) => [d.by, d.note]), [["Anna", "The button was hard to find."], ["Ben", undefined]]);
});

test("a ready post is offered once, with its meaning for a reader of another language", async () => {
  const run = log();
  const first = (await postFor("us", (await promoteLog(run, anna.actorId)).events, "de"))!;
  assert.equal(first.in, "ru");
  assert.ok(first.means && first.text.includes(first.link) && /\/go\/us\/talk-[a-z0-9-]+$/.test(first.link) && goTarget("us", first.link.split("/").at(-1)!)?.includes("promote-us"));
  assert.equal((await postFor("us", new Map(), "ru"))?.means, null);
  await stepDone(run, { place: "us", step: "group", post: first.id }, anna, day(3));
  const second = await postFor("us", (await promoteLog(run, ben.actorId)).events, "ru");
  assert.notEqual(second?.id, first.id);
});
