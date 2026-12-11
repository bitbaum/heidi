import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * A question card is never in the server's HTML.
 *
 * `QuestionCard` lays out its options from the sitting's random seed when it
 * mounts, on purpose (`present.ts`: `presentedIn`, whose seed is drawn with
 * `Math.random()`). Rendered on the server, that is one order in the
 * HTML and another in the browser: React error #418 on every visit to
 * `/warmup/session`, found in the console of the live site and by nothing
 * else — every test passed, the page looked right after the re-render.
 *
 * A scan of the source, because the fault is a missing guard and the rendered
 * page hides it: each file that places a card must hold it behind something
 * the server cannot satisfy.
 */
const DIR = join(import.meta.dirname, "..");
const read = (file: string) => readFileSync(join(DIR, file), "utf8");

test("the card's layout really is random, which is why the guard is needed", () => {
  assert.match(read("exercises/question-card.tsx"), /useState\(\(\) => presentedIn\(item\)\)/);
  assert.match(readFileSync(join(DIR, "../../../lib/domain/practice/present.ts"), "utf8"), /Math\.floor\(Math\.random\(\) \* 2 \*\* 32\)/);
});

test("the warm-up mounts its card only once the browser is ready", () => {
  const src = read("warmup/warmup-session.tsx");
  assert.match(src, /const ready = useStorageReady\(\);/);
  assert.match(src, /\{ready && \(\s*<ExerciseWordsProvider \{\.\.\.words\}>\s*<QuestionCard/, "the warm-up renders a question card on the server");
});

test("the other sittings cannot reach a card on the server either", () => {
  // Practice builds its session after storage is read, and so does the test
  // (which may restore a run left half way). If either stops being true,
  // this is where it is noticed.
  const practice = read("practice/practice-session.tsx");
  // The sitting (and so its first card) is a component the wrapper mounts
  // only after the read: `Sitting` appears in JSX once, behind that return.
  const waits = practice.indexOf("if (!saved.ready) return <SessionFrame");
  assert.ok(
    waits > 0 && waits < practice.indexOf("<Sitting {...props}") && practice.split("<Sitting ").length === 2,
    "practice no longer waits for storage before its first card",
  );
  // The run (and so a restored card) is a component the wrapper mounts only
  // after the read: `TestRun` appears in JSX once, behind that return.
  const sitting = read("practice/test-session.tsx");
  const ready = sitting.indexOf("if (!ready) return <SessionFrame");
  assert.ok(
    ready > 0 && ready < sitting.indexOf("<TestRun {...props}") && sitting.split("<TestRun ").length === 2,
    "the test no longer waits for storage before its first card",
  );
});
