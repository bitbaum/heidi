import { test } from "node:test";
import assert from "node:assert/strict";
import { passLead } from "./pass-lead.ts";
import { LOCALES } from "../i18n/locales.ts";
import { getDictionary } from "../i18n/index.ts";

test("the pass lead promises the read-aloud voice only while a server voice is available, in every locale", () => {
  for (const locale of LOCALES) {
    const a = getDictionary(locale).pass.auto;
    const without = passLead(a, { voice: false, model: false });
    const withVoice = passLead(a, { voice: true, model: false });
    assert.ok(a.leadVoice.length > 20, locale);
    assert.ok(!without.includes(a.leadVoice), `${locale}: voice sentence shown without a voice`);
    assert.ok(withVoice.includes(a.leadVoice), locale);
    assert.ok(withVoice.includes(a.lead) && withVoice.includes(a.leadSame), locale);
    // Neither base sentence carries the voice promise by itself.
    assert.ok(!a.lead.includes(a.leadVoice) && !a.leadSame.includes(a.leadVoice));
    assert.ok(passLead(a, { voice: false, model: true }).endsWith(a.leadModel), locale);
  }
  const en = getDictionary("en").pass.auto;
  assert.ok(!/read-aloud/i.test(passLead(en, { voice: false, model: true })));
});

test("the plans page decides the model line from what is configured", async () => {
  const { readFileSync } = await import("node:fs");
  const page = readFileSync(new URL("../../app/[locale]/plans/page.tsx", import.meta.url), "utf8");
  assert.match(page, /paidBenefits\("plus", process\.env, \{ model: passModelConfigured\(env\), voice: serverVoiceConfigured\(\) \}\)/);
  // Max promises its own model only when one is named and let through; recordings only once they exist;
  // the server voice's minutes only while the paid voice is switched on.
  assert.match(page, /paidBenefits\("max", process\.env, \{ model: maxModelConfigured\(env\), recordings: NATIVE_RECORDINGS_EXIST, voice: serverVoiceConfigured\(\) \}\)/);
});
