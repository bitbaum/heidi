import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { editUpdate, recipients, removeUpdate, saveUpdate, sendUpdate, updates } from "./update.ts";

async function database() {
  const pg = new PGlite();
  const dir = join(process.cwd(), "drizzle");
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    for (const statement of readFileSync(join(dir, file), "utf8").split("--> statement-breakpoint")) if (statement.trim()) await pg.exec(statement);
  }
  return async (text: string, params: readonly unknown[]) => (await pg.query(text, [...params])).rows as Record<string, unknown>[];
}

test("addresses are read as typed, checked, and never twice", () => {
  assert.deepEqual(recipients("a@x.ch, B@x.ch;\nb@x.ch  c@y.org"), ["a@x.ch", "b@x.ch", "c@y.org"]);
  assert.equal(recipients("a@x.ch, not-an-address"), null);
  assert.equal(recipients(""), null);
  assert.equal(recipients(Array.from({ length: 31 }, (_, i) => `p${i}@x.ch`).join(",")), null);
});

test("an update is sent only when asked, once, one mail per reader; a sent update can no longer change", async () => {
  const run = await database();
  assert.equal(await saveUpdate(run, { month: "2026-11", audience: "insider", body: "  " }, "owner"), null);
  const id = (await saveUpdate(run, { month: "2026-11", audience: "insider", body: "Figures: MRR CHF 15", model: "" }, "owner"))!;
  assert.ok(await editUpdate(run, id, "Figures: MRR CHF 15.\nAsks: intros."));
  const mails: { to: string; subject: string; text: string }[] = [];
  const send = async (m: { to: string; subject: string; text: string }) => {
    mails.push(m);
    return m.to !== "bounce@x.ch";
  };
  assert.equal(await sendUpdate(run, id, "nope", "Acme: November", send), null);
  assert.deepEqual(await sendUpdate(run, id, "a@x.ch, bounce@x.ch, b@x.ch", "Acme: November", send), { sent: 2, failed: 1 });
  assert.deepEqual(mails.map((m) => m.to), ["a@x.ch", "bounce@x.ch", "b@x.ch"]);
  assert.equal(mails[0]!.text, "Figures: MRR CHF 15.\nAsks: intros.");
  const [stored] = await updates(run);
  assert.ok(stored!.sentAt);
  assert.deepEqual(stored!.sentTo, ["a@x.ch", "b@x.ch"]);
  // Once sent: not again, not edited, not removed.
  assert.equal(await sendUpdate(run, id, "c@x.ch", "Acme: November", send), null);
  assert.equal(await editUpdate(run, id, "changed"), false);
  await removeUpdate(run, id);
  assert.equal((await updates(run)).length, 1);
});
