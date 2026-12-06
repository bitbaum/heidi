import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * The level badge's «why» panel stays on the screen.
 *
 * THE DEFECT THIS PINS (QA at 390 px, 2026-12-06: the panel clipped at the
 * left edge). The panel hung from the badge's own box, `absolute right-0`,
 * 20rem wide. The badge shares a wrapping row with the «ask» line; when that
 * line is long the badge wraps to a line of its own and sits at the row's
 * START, and a 20rem panel ending at the right edge of a 7rem badge begins
 * left of the screen. AGENTS.md, Layout §4: put the anchor on the row.
 *
 * A SOURCE SCAN, like `shell/header.test.ts` for the header's dropdowns: the
 * project has no DOM in its tests, and what regressed is exactly which box is
 * positioned and which edges the panel names.
 */
const CARD = readFileSync(fileURLToPath(new URL("./question-card.tsx", import.meta.url)), "utf8");

/** The `className` of the first element carrying `marker`, wherever the marker stands among its attributes. */
function classOf(marker: string): string {
  const at = CARD.indexOf(marker);
  assert.ok(at > 0, `${marker} is gone from the question card`);
  const open = CARD.lastIndexOf("<", at);
  const close = CARD.indexOf(">", at);
  const tag = CARD.slice(open, close);
  const found = /className="([^"]*)"/.exec(tag);
  assert.ok(found, `${marker}: no plain className on its element`);
  return found[1]!;
}

test("the panel hangs from the question's head row, not from the badge", () => {
  assert.match(classOf("data-question-head"), /\brelative\b/, "the row is the panel's anchor");
  assert.doesNotMatch(CARD, /<div ref=\{box\} className="[^"]*\brelative\b/, "the badge's own box must stay unpositioned");
  // Nothing between the row and the panel may take the anchor back.
  const between = CARD.slice(CARD.indexOf("function LevelBadge"), CARD.indexOf("data-difficulty-why"));
  assert.doesNotMatch(between, /className=[^>]*\b(relative|absolute|fixed|sticky)\b/, "a positioned box between the row and the panel");
});

test("the panel ends at the row's inline end and is never wider than the row", () => {
  const panel = classOf("data-difficulty-why");
  assert.match(panel, /\babsolute\b/);
  assert.match(panel, /\bend-0\b/, "anchored by a logical edge");
  assert.match(panel, /\btop-full\b/);
  assert.match(panel, /w-\[min\(20rem,100%\)\]/, "capped by the row it hangs from, so it cannot leave it");
  // A width measured from the viewport says nothing about where the panel starts.
  assert.doesNotMatch(panel, /100vw/);
});

test("the panel names no physical side, so a right-to-left page mirrors it", () => {
  const panel = classOf("data-difficulty-why");
  assert.doesNotMatch(panel, /(?:^|\s)-?(?:left|right)-\S+/, "left-* / right-*");
  assert.doesNotMatch(panel, /\btext-(?:left|right)\b/);
  assert.match(panel, /\btext-start\b/);
  const body = CARD.slice(CARD.indexOf("data-difficulty-why"), CARD.indexOf("</div>\n      )}\n    </div>", CARD.indexOf("data-difficulty-why")));
  assert.doesNotMatch(body, /\b(?:pl|pr|ml|mr)-\d/, "inside it, padding and margin by logical side too");
});
