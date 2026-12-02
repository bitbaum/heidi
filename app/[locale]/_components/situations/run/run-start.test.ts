import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * «Start» on `/en/situations/small-talk` moved under the finger while the
 * reader aimed at it (reported 2026-12-02). Two things moved it: the scene's
 * words rose 14px as the page came in, and a run to resume added a line
 * UNDER the button of a scene aligned to its foot, which pushes the button up.
 */
const css = readFileSync(join(import.meta.dirname, "../../../../globals.css"), "utf8");
const start = readFileSync(join(import.meta.dirname, "run-start.tsx"), "utf8");

test("a scene's words fade in; they never travel", () => {
  const rule = css.match(/\.scene-rise\s*\{[^}]*\}/)?.[0];
  assert.ok(rule, "no .scene-rise rule");
  const name = rule.match(/animation:\s*([\w-]+)/)?.[1];
  assert.ok(name, "the .scene-rise rule names no animation");
  const frames = css.match(new RegExp(`@keyframes ${name}\\s*\\{[\\s\\S]*?\\n\\}`))?.[0] ?? "";
  assert.ok(frames, `no @keyframes ${name}`);
  assert.doesNotMatch(frames, /transform|translate|top:|margin/, `${name} moves the scene's button`);
});

test("the row under «Start» is always there, so nothing appearing in it can move the button", () => {
  assert.match(start, /<div data-run-again className="mt-1 min-h-11">\s*\{open && \(/);
});
