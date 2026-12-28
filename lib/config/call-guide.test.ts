import { test } from "node:test";
import assert from "node:assert/strict";
import { CALL_OUTCOMES, guideProblems, problemsOf } from "@bitbaum/adminkit/growth";
import { afterCallMail, GUIDE_TYPES, heidiCallGuide, MAIL_AFTER, openBracket } from "./call-guide.ts";
import { segmentDefaults } from "./segments.ts";

const FROM = "Muster\nHeidi, fragheidi.ch";
const LINK = "https://fragheidi.ch/de/organisations/care";

test("every customer type we call has a guide that can be spoken, without a customer, an effect or a price", () => {
  const types = segmentDefaults("de").map((p) => p.id).filter((id) => id !== "partners");
  assert.deepEqual([...GUIDE_TYPES].sort(), [...types].sort());
  for (const type of [...types, "a type of the workspace"]) {
    for (const person of [undefined, "Frau Beispiel"]) {
      const guide = heidiCallGuide(type, { caller: "Muster", ...(person ? { person } : {}) });
      assert.deepEqual(guideProblems(guide), [], type);
      const all = JSON.stringify(guide);
      assert.doesNotMatch(all, /ß|CHF|Franken|garantier|unsere Kunden/i, type);
      assert.ok(all.includes(person ?? "Wer kümmert sich"), type);
      // Spoken to them: Sie, never du.
      for (const s of guide.steps) assert.doesNotMatch(`${s.say} ${(s.answers ?? []).map((a) => a.you).join(" ")}`, /\b(du|dir|dich|dein\w*)\b/i);
    }
  }
});

test("a guide leads to every result a call can have, except the two noted by hand", () => {
  const guide = heidiCallGuide("care", { caller: "Muster" });
  const ends = new Set(guide.steps.flatMap((s) => (s.answers ?? []).flatMap((a) => (a.outcome ? [a.outcome] : []))));
  assert.deepEqual(CALL_OUTCOMES.filter((o) => !ends.has(o)), ["interested", "unreached"]);
});

test("the mail promised on the phone passes the same checks as every mail; a meeting without its day is held back", () => {
  for (const outcome of MAIL_AFTER) {
    const mail = afterCallMail(outcome, { name: "Frau Beispiel", link: LINK, from: FROM });
    assert.deepEqual(problemsOf(mail), [], outcome);
    assert.match(mail.body, /^Guten Tag Frau Beispiel\n/);
    assert.doesNotMatch(mail.body, /ß|CHF/);
    assert.equal(openBracket(mail.body), outcome === "meeting");
  }
});
