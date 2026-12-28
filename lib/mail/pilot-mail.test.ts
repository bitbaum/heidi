import { test } from "node:test";
import assert from "node:assert/strict";
import { PILOT_WORDS } from "../config/pilot-words.ts";
import { LEAD_MAILS } from "../domain/orgs/lead-mails.ts";
import { leadMail, requestMail } from "./pilot-mail.ts";

test("the confirmation carries the start link for a work address, and the example otherwise", () => {
  const start = requestMail({ locale: "de", organisation: "Seeblick & Söhne", startToken: "t".repeat(32) });
  for (const part of [start.text, start.html]) assert.match(part, new RegExp(`/de/org/start/${"t".repeat(32)}`));
  assert.match(start.text, /Seeblick & Söhne/);
  assert.doesNotMatch(start.html, /Seeblick & Söhne/, "escaped in the page");
  const later = requestMail({ locale: "de", organisation: "Seeblick", startToken: null });
  assert.doesNotMatch(later.text, /org\/start/);
  assert.match(later.text, /organisations\/demo/);
});

test("every mail to a lead: German or English, one button, says how to turn it off, no open slot and no ß", () => {
  for (const locale of ["de", "en", "fr"] as const) {
    for (const kind of LEAD_MAILS) {
      const mail = leadMail(kind, { locale, name: "Muster", organisation: "Seeblick", orgId: "o-1" });
      assert.equal((mail.text.match(/https?:\/\//g) ?? []).length, 1, `${locale} ${kind}`);
      assert.match(mail.text, /\/org\/o-1/);
      assert.ok(mail.text.includes(PILOT_WORDS[locale === "de" ? "de" : "en"].lead.reason));
      assert.doesNotMatch(mail.subject + mail.text, /[{}ß]|undefined/);
    }
  }
});
