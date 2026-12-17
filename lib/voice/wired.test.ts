import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * The defect this file exists for: the correction level was offered on the
 * settings page, written to storage, read back on reload — and consulted by
 * NOTHING. Every unit test passed, because each half worked. A learner could
 * set it to "say nothing" and be corrected anyway.
 *
 * A setting that changes no behaviour is worse than a missing one: it is a
 * promise the product does not keep, and the whole file it lives in is about
 * not making those.
 *
 * These are source-level assertions, in the shape `display.test.ts` uses for
 * "no component imports the full variety pack". A behaviour test would need a
 * running route and a browser; what actually failed here was that two ends
 * were never joined, and a join is exactly what a source check can see.
 */

const read = (rel: string) => readFileSync(new URL(rel, import.meta.url), "utf8");

/**
 * The take route is the HTTP around `judgeTake`; the judgement is in
 * `lib/domain/speaking/judge.ts`. Both halves are read, so the join between
 * them is part of what is checked.
 */
const JUDGE = "../domain/speaking/judge.ts";
const TAKE_ROUTE = "../../app/api/speaking/take/route.ts";

test("the route judges through judgeTake, with the request it was sent", () => {
  const route = read(TAKE_ROUTE);
  assert.match(route, /const course = routeCourse\(request\);\s+const pack = packOf\(course\);\s+const take = readTakeRequest\(body, courseData\(course\.id\)\.scenes\)/, "the take route does not read the request in its own course");
  // Through the franc meter (`spend/gate.ts`), which hands the judgement the tier it is served on.
  // The reader's own key reaches the judgement only while it is inside their own limit (`spend/own-key.ts`).
  // And the request's course's pack: a Swiss French take went through the Zurich gate without it.
  assert.match(route, /(?:await )?metered\([^\n]*"speaking", \(served, own\) =>\s*judgeTake\(\{ \.\.\.take, byok: own \}, \{\s*pack,\s*pass: served,/, "the take route does not judge the take against its course's pack");
});

test("something actually reads the correction level", () => {
  const route = read(JUDGE);
  assert.match(
    route,
    /isCorrectionLevel\(correction\)/,
    "the take route does not read the learner's correction level",
  );
  assert.match(
    route,
    /level === "off" \? \[\] : languageNotes\(/,
    "`off` does not silence the word notes — the setting would be decorative",
  );
});

test("the browser sends it, or the route can only ever see the default", () => {
  // The request is made in the take hook; the button is in the words panel.
  const client = read("../../app/[locale]/_components/speaking/use-take.ts") + read("../../app/[locale]/_components/speaking/said-panel.tsx");
  assert.match(client, /correction: voice\.settings\.correction/, "the take request omits the correction level");
});

test("`off` is honoured before the gate runs, not after", () => {
  // Judging a learner's sentence and then discarding the verdict would be the
  // same product behaviour and a worse promise: they asked not to be assessed.
  const route = read(JUDGE);
  const offIndex = route.indexOf('level === "off"');
  const notesIndex = route.indexOf("languageNotes(text");
  assert.ok(offIndex > 0 && offIndex <= notesIndex, "the level is checked after the gate has already judged");
});

test("the copy says where corrections apply, in every language", () => {
  // It applied nowhere and the copy said "what you wrote", which a reader
  // would read as the chat. Naming the surface is what makes it true.
  const dictionaries = ["de", "en", "fr", "gsw", "it", "rm", "ru"];
  for (const locale of dictionaries) {
    const source = read(`../i18n/dictionaries/${locale}.ts`);
    const body = source.match(/correctionBody:\s*\n?\s*"([^"]+)"/)?.[1];
    assert.ok(body, `${locale} has no correctionBody`);
    assert.ok(
      body.length > 120,
      `${locale}: correctionBody is too short to name the surface it governs`,
    );
  }
});

test("a Standard German take is not judged as failed dialect", () => {
  // The route received no variety, so «Ich habe das nicht gewusst», spoken in
  // the Standard German mode, came back with «nicht → nöd» as a foreign form
  // and a rewrite into Zurich German. Both ends have to be joined, and the
  // variety has to be read BEFORE the gate, for the same reason `off` is.
  const route = read(JUDGE);
  // The request is made in the take hook; the button is in the words panel.
  const client = read("../../app/[locale]/_components/speaking/use-take.ts") + read("../../app/[locale]/_components/speaking/said-panel.tsx");
  assert.match(client, /variety: varietyId,\s+locale,/, "the take request omits the practice variety");
  // The rewrite is offered only where `mayRewrite` allows it: the target, and on a machine transcript only where its forms may be judged.
  assert.match(client, /const rewrites = Boolean\(variety\?\.rewrites\) && !\(transcribes && unsure\);/, "the panel does not read whether this variety may be rewritten");
  assert.match(client, /\{rewrites && \(\s+<button\s+type="button"\s+onClick=\{\(\) => void ask\(\)\}/, "the dialect check is offered outside the dialect mode");
  assert.match(route, /variety: takeVariety\(variety\),/, "the take route does not read the variety");
  const stop = route.indexOf("if (!spoken || !mayRewrite(spoken)) {");
  assert.ok(stop > 0, "a bridge take is not stopped before the dialect's half");
  assert.ok(stop < route.indexOf("languageNotes(text"), "the dialect gate runs before the variety is read");
  assert.ok(stop < route.indexOf("takePrompt("), "the dialect rewrite runs before the variety is read");
});
