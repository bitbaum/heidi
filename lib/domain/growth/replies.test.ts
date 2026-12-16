import { test } from "node:test";
import assert from "node:assert/strict";
import { replyDraft } from "../../config/growth.ts";
import { fill } from "../../kits/forms/fill.ts";
import { FORMS } from "../owner/forms.ts";
import type { Prospect, ProspectState } from "./pipeline.ts";
import { matchReply, proposal, replyAddress, replySubject } from "./replies.ts";
import type { ProspectView } from "./today.ts";

const now = new Date("2026-12-16T12:00:00Z");
const view = (id: string, organisation: string, state: Partial<ProspectState> = {}, contact: Prospect["contact"] = { role: "Leitung Pflege" }): ProspectView =>
  ({
    prospect: { id, organisation, segment: "care", region: "ZH", language: "de", contact, signals: [], why: "", hook: "", ask: "", order: 0 },
    state: { stage: "contacted", furthest: "contacted", touches: [{ step: 0, at: "2026-12-01" }], ...state },
    grade: "cold",
    next: { kind: "none", why: "done" },
    events: [],
  }) as ProspectView;

const VIEWS = [
  view("crm.g:senevita", "Senevita AG", { email: "info@senevita.ch" }),
  view("crm.s:haus-sonne@8000", "Haus Sonne", { email: "anna.muster@haus-sonne.ch", name: "Anna Muster" }),
  view("spitex-zuerich", "Spitex Zürich", {}, { role: "Geschäftsleitung", email: "kontakt@spitex-zuerich.ch" }),
  view("closed-one", "Alterszentrum Gamma", { stage: "closed", email: "info@gamma.ch" }),
];
const OWN = ["orangecat.ch"];

test("who wrote: the address written to, then its domain, then a name; never a closed file or the sender's own", () => {
  assert.deepEqual(matchReply("Von: info@senevita.ch\nGerne, rufen Sie mich an.", VIEWS, OWN), ["crm.g:senevita"]);
  assert.deepEqual(matchReply("From: Peter Meier <peter.meier@haus-sonne.ch>\nDanke", VIEWS, OWN), ["crm.s:haus-sonne@8000"], "a colleague at the same domain");
  assert.deepEqual(matchReply("Guten Tag\nwir bei der Spitex Zürich haben kein Interesse.\n> cato@orangecat.ch schrieb:", VIEWS, OWN), ["spitex-zuerich"], "named, and the quoted original says nothing");
  assert.deepEqual(matchReply("Von: someone@gmail.com\nKein Interesse.", VIEWS, OWN), [], "a shared mail service names nobody");
  assert.deepEqual(matchReply("info@gamma.ch: bitte nicht mehr schreiben", VIEWS, OWN), [], "a closed file is not offered");
});

test("what follows: a meeting, an answer, a pause until the day named or later, a close", () => {
  assert.deepEqual(proposal("meeting", now), { mark: "meeting" });
  assert.deepEqual(proposal("question", now), { mark: "replied" });
  assert.deepEqual(proposal("referral", now), { mark: "replied" });
  assert.deepEqual(proposal("unsubscribe", now), { mark: "closed" });
  assert.deepEqual(proposal("later", now, "2027-03-02"), { mark: "snoozed", until: "2027-03-02" });
  assert.deepEqual(proposal("later", now), { mark: "snoozed", until: "2027-03-16" }, "90 days without a day named");
  assert.deepEqual(proposal("away", now, "2026-12-01"), { mark: "snoozed", until: "2026-12-23" }, "a day already past is not believed");
});

test("the answer goes back to the sender, under their subject, and says only what may be said", () => {
  assert.equal(replyAddress("Von: Anna <anna@haus-sonne.ch>\n> cato@orangecat.ch schrieb", OWN), "anna@haus-sonne.ch");
  assert.equal(replySubject("Betreff: AW: Einarbeitung neuer Pflegender\n\nGerne", "x"), "AW: Einarbeitung neuer Pflegender");
  assert.equal(replySubject("Gerne", "Einarbeitung"), "Re: Einarbeitung");
  const later = replyDraft("later", { from: "Cato", name: "Anna Muster", until: "2027-03-02" })!;
  assert.match(later, /^Guten Tag Anna Muster\n/);
  assert.match(later, /am 2\. März 2027 wieder/);
  assert.match(later, /Freundliche Grüsse\nCato$/);
  assert.match(replyDraft("referral", { from: "Cato", person: "Peter Meier" })!, /an Peter Meier\./);
  assert.equal(replyDraft("unsubscribe", { from: "Cato" }), null, "an unsubscribe is honoured by silence");
  assert.equal(replyDraft("away", { from: "Cato" }), null);
  for (const o of ["meeting", "interested", "question", "later", "referral", "no"] as const) assert.doesNotMatch(replyDraft(o, { from: "Cato" })!, /ß/, "Swiss spelling");
});

test("the reply form keeps only what the text says: an outcome with its sentence, a day with its year", async () => {
  const text = "Guten Tag\n\nIm Moment passt es nicht. Melden Sie sich bitte am 2. März 2027 wieder.\n\nFreundliche Grüsse\nAnna Muster";
  const answer = {
    outcome: { value: "later", quote: "Melden Sie sich bitte am 2. März 2027 wieder." },
    until: { value: "2027-03-02", quote: "am 2. März 2027" },
    person: { value: "Peter Meier", quote: "Peter Meier" },
    personEmail: null,
  };
  const filled = await fill(FORMS.reply, text, async () => ({ text: JSON.stringify(answer), model: "fake-free" }));
  assert.equal(filled.values.outcome, "later");
  assert.equal(filled.values.until, "2027-03-02");
  assert.equal(filled.values.person, undefined, "a name not in the text is dropped");
  assert.equal(filled.quotes.outcome, "Melden Sie sich bitte am 2. März 2027 wieder.");
});
