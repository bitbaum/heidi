import { test } from "node:test";
import assert from "node:assert/strict";
import { CADENCE, problemsOf } from "@bitbaum/adminkit/growth";
import { draftIn, mailLanguage } from "./mail-sequences.ts";
import { SECTORS } from "./sectors.ts";

test("an organisation is written to in the language of its place", () => {
  for (const [code, language] of [["1003", "fr"], ["1950", "fr"], ["2000", "fr"], ["2800", "fr"], ["2502", "de"], ["6900", "it"], ["6500", "it"], ["6460", "de"], ["8001", "de"], ["3900", "de"], [undefined, "de"], ["D-80331", "de"]] as const) assert.equal(mailLanguage(code), language, String(code));
});

test("every mail to every kind of organisation is one the engine would show as ready", () => {
  for (const language of ["fr", "it"] as const)
    for (const sector of [...SECTORS.map((s) => s.id), "spitex", "own-type"])
      for (let step = 0; step < CADENCE.length; step++) {
        const draft = draftIn(language, { id: "x", segment: sector, organisation: "Muster SA", ...(step ? {} : { name: "Muster" }) }, step, "Heidi");
        assert.deepEqual(problemsOf(draft), [], `${language} ${sector} ${step}: ${draft.body.split(/\s+/).length} words\n${draft.body}`);
      }
});
