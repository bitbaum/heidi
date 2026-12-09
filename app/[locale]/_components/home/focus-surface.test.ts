import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * The chat's full-screen panel is `position: fixed`, and a fixed element is
 * only fixed to the screen while no ancestor has a transform. The home page's
 * scroll-in animation (`.reveal`) leaves one on the section it animates, so a
 * chat inside such a section opened as a panel trapped in that section, under
 * the sections after it (seen on a phone, 2026-11-28).
 *
 * Read from the source: the section holding the chat must not be `reveal`.
 */
test("the section holding the home chat is not animated with a transform", () => {
  const page = readFileSync(new URL("../../home-view.tsx", import.meta.url), "utf8");
  const at = page.indexOf("<Chat ");
  assert.ok(at > 0, "the home page no longer renders the chat; update this test");
  const section = page.lastIndexOf("<section", at);
  const tag = page.slice(section, page.indexOf(">", section));
  assert.doesNotMatch(tag, /\breveal\b/, "the chat's section has `reveal`: its full-screen panel will be trapped under the next section");
});
