import { test } from "node:test";
import assert from "node:assert/strict";
import { doubtCorrection, doubtOf, purified, purifiedProse } from "./doubt.ts";
import { VARIETY } from "../../variety/active.ts";
import { SITUATIONS } from "../../situations/active.ts";

const scenes = SITUATIONS.flatMap((pack) => pack.situations);
const course = scenes.flatMap((scene) => scene.phrases.map((phrase) => phrase.target));

// The line a free model wrote live on 2026-12-01, which the chat's check passed.
const BAD =
  "Wii isch d'Idee, d' NZZ vo X z'ziehä? Wii sind d'Leit, wo das entscheide? D' NZZ isch räumlich, aber i bi sicher, dass es Namä git. Chasch du d' Namä findä und säge, wo d'Leit sind, wo am wahrscheinlechste dafür druf sind?";

test("the fixes that need no judgement are put in: the house article, the course's spelling", () => {
  const out = purified(BAD, VARIETY, course);
  assert.ok(!/['’]/.test(out), out);
  assert.match(out, /\bd Idee\b/);
  assert.match(out, /\bName\b/);
  assert.match(out, /\bfinde\b/);
  // Nothing the course writes is touched.
  for (const line of course.slice(0, 200)) assert.equal(purified(line, VARIETY, course), line);
});

test("the line of 2026-12-01 is doubtful even after the fixes, and the retry names its words", () => {
  const doubt = doubtOf(purified(BAD, VARIETY, course), VARIETY, course);
  assert.ok(doubt.doubtful);
  assert.ok(doubt.unseen.includes("räumlich"), doubt.unseen.join(","));
  const again = doubtCorrection(doubt, VARIETY.name);
  assert.ok(again.includes("räumlich"));
});

test("no line of the course is doubtful when the rest of the course is all that vouches for it", () => {
  // Each situation against the OTHER situations: the measurement the thresholds come from.
  for (const scene of scenes) {
    const others = scenes.filter((s) => s !== scene).flatMap((s) => s.phrases.map((p) => p.target));
    for (const phrase of scene.phrases) {
      const doubt = doubtOf(phrase.target, VARIETY, others);
      assert.ok(!doubt.doubtful, `${scene.id}: «${phrase.target}» ${doubt.unseen.join(", ")} ${doubt.problems.map((p) => p.form).join(", ")}`);
    }
  }
});

test("a meaning check's reply is kept only where the word is really in the line", async () => {
  const { readSlips, meaningPrompt } = await import("./doubt.ts");
  const line = "D NZZ isch räumlich.";
  const raw = 'Sure: {"slips":[{"word":"räumlich","means":"spatial","meant":"vague"},{"word":"Velo","means":"bike","meant":"car"},{"word":"isch","means":"is","meant":"is"}]}';
  assert.deepEqual(readSlips(raw, line), [{ word: "räumlich", means: "spatial", meant: "vague" }]);
  assert.deepEqual(readSlips("not json", line), []);
  assert.match(meaningPrompt("NZZ is being vague.", line, "the variety", "English").user, /vague[\s\S]*räumlich/);
});

test("the meaning check is told to answer in the reader's language", async () => {
  // Seen live on 2026-12-01: a German page got «"who (question about a person)"».
  const { meaningPrompt } = await import("./doubt.ts");
  assert.match(meaningPrompt("Whose idea?", "Wär isch d Idee gsi?", "the variety", "German").system, /"means" and "meant" in German/);
});

test("purifiedProse: Heidi's own explanation in the variety gets the same fixes, outside quotes only", () => {
  // Live 2026-12-17: «d'normali» in the explanation while its line was put right.
  const out = purifiedProse("Das isch d'normali Form. «d'Idee» isch zitiert.", VARIETY, course);
  assert.match(out, /^Das isch d normali Form\./);
  assert.match(out, /«d'Idee»/);
});
