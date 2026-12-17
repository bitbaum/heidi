import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { expectedLine, understood, understoodPlan } from "./understood.ts";
import { SHIPPED_PACKS } from "../../variety/active.ts";
import { displayOf } from "../../variety/display.ts";

test("the meaning coming back is «same», whatever the recogniser did to the punctuation and the endings", () => {
  assert.equal(understood("Gut, das mache ich.", "Gut, das mache ich."), "same");
  assert.equal(understood("Gut, das mache ich.", "gut das mach ich"), "same");
  assert.equal(understood("Ich gehe nachschauen.", "Ich gehe nachschauen"), "same");
  assert.equal(understood("Das weiß ich nicht.", "Das weiss ich nicht."), "same");
});

test("something else coming back is «partly», and is never called wrong", () => {
  assert.equal(understood("Gut, das mache ich.", "Gute Nacht."), "partly");
  assert.equal(understood("Ich gehe nachschauen.", "Ich gehe nach Hause."), "partly");
});

test("no words is «nothing»", () => {
  assert.equal(understood("Gut, das mache ich.", ""), "nothing");
  assert.equal(understood("Gut, das mache ich.", " … "), "nothing");
});

test("a faithful course is asked in its own language and held to its own line", () => {
  // The Swiss French run sent «de» and compared a French take with the English meaning.
  const plan = understoodPlan({ recognised: true, transcribable: true, recognitionLang: "fr" }, "en");
  assert.deepEqual(plan, { language: "fr", against: "line" });
  const line = { model: "Non merci, j'ai mon propre sac.", meaning: "No thanks, I have my own bag." };
  assert.equal(understood(expectedLine(plan!, line), "Non merci, j'ai mon propre sac."), "same");
  assert.equal(understood(line.meaning, "Non merci, j'ai mon propre sac."), "partly", "the old comparison could never say «same»");
});

test("a translated course is asked in the language it is written down in, and held to the meaning", () => {
  const plan = understoodPlan({ recognised: true, transcribable: false, recognitionLang: "gsw" }, "de");
  assert.deepEqual(plan, { language: "de", against: "meaning" });
  assert.equal(expectedLine(plan!, { model: "Guet, das mach ich.", meaning: "Gut, das mache ich." }), "Gut, das mache ich.");
});

test("a course nothing recognises is not offered the check", () => {
  assert.equal(understoodPlan({ recognised: false, transcribable: false, recognitionLang: "rm" }, "en"), null);
});

test("every shipped course gets the plan its pack implies: none sends a language its target is not heard in", () => {
  for (const pack of SHIPPED_PACKS) {
    const display = displayOf(pack);
    const target = display.practice.find((v) => v.id === "target")!;
    const plan = understoodPlan(target, display.bridgeTag);
    if (!pack.capabilities.recognition.available) assert.equal(plan, null, pack.tag);
    else if (target.transcribable) assert.deepEqual(plan, { language: pack.tag.split("-")[0]!.toLowerCase(), against: "line" }, pack.tag);
    else assert.equal(plan?.against, "meaning", pack.tag);
  }
});

test("the run's check and spoken turn send the plan's language, never a fixed one", () => {
  // Both sent `locale=de` on every course, French and Romansh included.
  for (const file of ["understood-check.tsx", "turn-loop.tsx"]) {
    const code = readFileSync(new URL(`../../../app/[locale]/_components/situations/run/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(code, /body\.set\("locale"/, `${file} names a fixed recognition language`);
    assert.match(code, /body\.set\("language", plan\.language\)/, `${file} does not send the plan's language`);
    assert.match(code, /expectedLine\(plan, /, `${file} does not hold the transcript to the plan's line`);
  }
});
