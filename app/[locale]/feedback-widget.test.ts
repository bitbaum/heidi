import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The feedback launcher starts minimized, everywhere.
 *
 * The widget is a third party's script and mounts only where its token is
 * set, so no test here can render it. What this repository owns is the one
 * attribute that asks for the edge tab as the site default, and the rule that
 * it travels with the script: a fork without the widget carries neither.
 */
const layout = readFileSync(join(import.meta.dirname, "layout.tsx"), "utf8");

test("<html> asks the widget for its edge tab, only when the widget is mounted", () => {
  const html = layout.slice(layout.indexOf("<html"), layout.indexOf("<body"));
  assert.match(html, /data-fc-place=\{process\.env\.NEXT_PUBLIC_FC_WIDGET_TOKEN \? "tab" : undefined\}/);
  assert.match(layout, /\{process\.env\.NEXT_PUBLIC_FC_WIDGET_TOKEN && \(\s*<Script/);
});

test("nothing lifts the launcher back into a corner", () => {
  // `data-fc-bottom` once stacked it above Heidi's own dock button.
  assert.doesNotMatch(layout, /^\s*data-fc-bottom=/m);
});
