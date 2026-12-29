import { test } from "node:test";
import assert from "node:assert/strict";
import { PILOT_WORDS } from "../config/pilot-words.ts";
import { LEAD_MAILS } from "../domain/orgs/lead-mails.ts";
import { answerMail, leadMail, requestMail } from "./pilot-mail.ts";

const FIGURES = { before: { mean: 5.2, n: 4 }, after: { mean: 7.25, n: 3 }, change: { mean: 2, n: 3 } };

import { LOCALES } from "../i18n/locales.ts";
import { orgLocale } from "../config/sectors.ts";

test("the confirmation carries the start link for a work address, and the example otherwise", () => {
  const start = requestMail({ locale: "de", organisation: "Seeblick & Söhne", startToken: "t".repeat(32) });
  for (const part of [start.text, start.html]) assert.match(part, new RegExp(`/de/org/start/${"t".repeat(32)}`));
  assert.match(start.text, /Seeblick & Söhne/);
  assert.doesNotMatch(start.html, /Seeblick & Söhne/, "escaped in the page");
  const later = requestMail({ locale: "de", organisation: "Seeblick", startToken: null });
  assert.doesNotMatch(later.text, /org\/start/);
  assert.match(later.text, /organisations\/demo/);
});

test("every mail to a lead: in the reader's language, one button, says how to turn it off, no open slot and no ß", () => {
  for (const locale of LOCALES) {
    for (const kind of LEAD_MAILS) {
      const mail = leadMail(kind, { locale, name: "Muster", organisation: "Seeblick", orgId: "o-1", joinToken: "j-1", figures: FIGURES });
      // The welcome carries the message to forward, with its own link.
      assert.equal((mail.text.match(/https?:\/\//g) ?? []).length, kind === "welcome" ? 2 : 1, `${locale} ${kind}`);
      assert.match(mail.text, /\/org\/o-1/);
      assert.ok(mail.text.includes(PILOT_WORDS[orgLocale(locale)].lead.reason));
      assert.doesNotMatch(mail.subject + mail.text, /[{}ß]|undefined/);
    }
  }
});

test("the first number, the result and the message for the team are in the mail itself", () => {
  const text = (kind: "welcome" | "start" | "result") => leadMail(kind, { locale: "de", name: "Muster", organisation: "Seeblick", orgId: "o-1", joinToken: "j-1", figures: FIGURES }).text;
  assert.match(text("welcome"), /\/de\/org\/join\/j-1/);
  assert.match(text("start"), /5[.,]2 von 10, bei 4 Personen/);
  assert.match(text("result"), /5[.,]2 von 10.*7[.,]3 von 10/);
});

test("the owner's answer keeps its paragraphs, escaped, and leads to the page it is kept on", () => {
  const mail = answerMail({ locale: "de", organisation: "Seeblick", orgId: "o-1", body: "Guten Tag\n\n20 Plätze <gern>.\n\nGrüsse" });
  assert.match(mail.text, /Guten Tag\n\n20 Plätze <gern>\.\n\nGrüsse/);
  assert.match(mail.html, /&lt;gern&gt;/);
  assert.match(mail.text, /\/de\/org\/o-1/);
});
