import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Layout facts that only a browser measures are checked by hand
 * (`audit:responsive`); these keep the three decisions of the table's layout
 * from being undone by an edit that passes every other check (QA of 4 Dec 2026:
 * the composer covered the last lines, and the filters sat under it, under the dock).
 */
const source = readFileSync(new URL("./table.tsx", import.meta.url), "utf8");

test("the composer sits above the fixed dock, not at the screen's edge", () => {
  assert.match(source, /data-stammtisch-composer className="sticky bottom-\[var\(--dock-room\)\]/);
  assert.doesNotMatch(source, /<Composer[^>]*\bsticky\b/);
});

test("the filters come before the composer in the flow, so nothing hides them", () => {
  assert.ok(source.indexOf("data-stammtisch-filters") < source.indexOf("data-stammtisch-composer"));
  assert.ok(source.indexOf("data-stammtisch-lines") < source.indexOf("data-stammtisch-filters"));
});

test("the newest line is scrolled to above the composer and the dock", () => {
  assert.match(source, /scroll-mb-\[calc\(var\(--st-composer\)\+var\(--dock-room\)/);
  assert.match(source, /scrollIntoView/);
  assert.match(source, /ResizeObserver/);
});

test("a filtered line shows no words of anyone's in the reader's view, and the sender's own is marked", () => {
  assert.match(source, /line\.text === null \?/);
  assert.match(source, /t\.filteredMine/);
});
