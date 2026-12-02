import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * On `/en/listen` the contents strip's first chip said «Half of Swiss media is
 * not in dialect» and the section's own heading, directly beneath it, said the
 * same. The strip no longer carries that section.
 */
test("the listening page's contents strip does not repeat the heading under it", () => {
  const page = readFileSync(new URL("../../app/[locale]/listen/page.tsx", import.meta.url), "utf8");
  assert.equal((page.match(/t\.diglossiaTitle/g) ?? []).length, 1, "the title is printed once, as the section's heading");
  assert.match(page, /<h2 className="subhead">\{t\.diglossiaTitle\}<\/h2>/);
});
