import { test } from "node:test";
import assert from "node:assert/strict";
import { PROSPECTS } from "../../config/growth.ts";
import type { Run } from "../../db/run.ts";
import { prospectAsked } from "./asked.ts";
import { mailHtml } from "./outreach.ts";
import { signatureOf } from "./sales.ts";

/** The log as rows; no market tables, so only the hand-made prospects. */
function log(rows: Record<string, unknown>[] = []) {
  const written: unknown[][] = [];
  const run = (async (sql: string, params: unknown[] = []) => {
    if (/insert into growth_events/.test(sql)) return written.push(params), [];
    if (/growth_events/.test(sql)) return rows;
    throw new Error("no such table");
  }) as unknown as Run;
  return { run, written };
}
const id = PROSPECTS[0]!.id;

test("a request that came by a mail's link marks that prospect as answered", async () => {
  const { run, written } = log();
  assert.equal(await prospectAsked(run, { email: "a@b.example", campaign: `mail/email/outreach-care/${id}-0` }), id);
  assert.deepEqual(written[0]?.slice(0, 2), [`prospect:${id}`, "replied"]);
});

test("without the link, the address we wrote to finds them; a stranger marks nobody", async () => {
  const { run, written } = log([{ subject: `prospect:${id}`, kind: "address", at: "2026-12-28T10:00:00.000Z", data: { email: "Lead@House.example" } }]);
  assert.equal(await prospectAsked(run, { email: "lead@house.example" }), id);
  assert.equal(await prospectAsked(run, { email: "other@house.example", campaign: "linkedin/social/x/unknown-1" }), null);
  assert.equal(written.length, 1);
});

test("the mail's link is shown short, opens in full, and nothing in the text becomes markup", () => {
  const html = mailHtml('A <b> & B: https://heidi.example/de/organisations/care?utm_source=mail&utm_medium=email.\n\nEnde');
  assert.ok(html.includes('<a href="https://heidi.example/de/organisations/care?utm_source=mail&amp;utm_medium=email">heidi.example/de/organisations/care</a>.'));
  assert.ok(html.includes("A &lt;b&gt; &amp; B"));
});

test("a signature is a name with a capital, and where the product is", () => {
  assert.match(signatureOf("anna muster"), /^Anna muster\n\S+, \S+\.\S+$/);
  assert.ok(!signatureOf(null).includes("\n"));
});
