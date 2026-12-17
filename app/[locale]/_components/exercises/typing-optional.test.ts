import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * NO QUESTION THAT CAN ONLY BE ANSWERED BY TYPING.
 *
 * The house rule is "never force typing on a phone", and the article step
 * broke it unseen: after choosing «das», a field took focus, the phone's
 * keyboard covered the verdict, and «Check» was the only button. Played on a
 * 390px screen, every article question in four courses stopped there.
 *
 * So every exercise view with a text field also offers the way past it
 * (`t.skip`). A source scan, like `answer-once.test.ts`, because the defect
 * is a missing button and a missing button is visible in the source.
 */

const dir = fileURLToPath(new URL(".", import.meta.url));

test("every exercise view with a text field offers a way past it", () => {
  const views = readdirSync(dir).filter((f) => f.endsWith(".tsx"));
  const typed = views.filter((f) => /<textarea\b|<input(?![^>]*type="checkbox")/.test(readFileSync(join(dir, f), "utf8")));
  assert.ok(typed.includes("article-step.tsx"), "the scan finds the text fields");
  for (const file of typed) {
    assert.match(readFileSync(join(dir, file), "utf8"), /\{t\.skip\}/, `${file}: a text field and no way past it`);
  }
});
