import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * The chat is openable from every page — a promise that broke once without
 * any test noticing, because the rule that hid it was CSS and read as
 * deliberate: the home page and group pages hid the dock, and "the chat is
 * gone" is what a visitor concluded.
 *
 * So every rule that hides the dock is listed here by its selector, and a new
 * one fails until somebody argues for it in this file.
 */
const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");

test("the dock is hidden only where the page IS the chat window", () => {
  const hiding = [...css.matchAll(/([^{}]*\[data-dock="heidi"\][^{}]*)\{[^}]*display:\s*none/g)]
    .map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, "").trim())
    .filter((sel) => !sel.includes(" [role=\"dialog\"]") || !sel.includes("#loki"));
  assert.deepEqual(hiding, [
    /*
      The exercise session screen. Only the LAUNCHER pill (Üben | Frag
      Heidi): it would sit on the answer bar. The dock stays reachable —
      "Frag Heidi, warum" under an explanation opens its panel from the session
      screen.
    */
    'body:has([data-chrome="session"]) [data-dock="heidi"] [data-dock-launcher]',
    /*
      The account forms, phones only, and again only the launcher: at 390px
      it covered the sign-in form's own buttons. The menu sheet still opens
      the chat.
    */
    'body:has([data-chrome="account"]) [data-dock="heidi"] [data-dock-launcher]',
    /*
      Plans and Settings, every width, only the launcher: it cut the Free
      card, the Privacy paragraph and «Contact us» (QA, 2026-12-02). Pages
      read top to bottom; the menu sheet still opens the chat.
    */
    'body:has([data-chrome="plans"], [data-chrome="settings"]) [data-dock="heidi"] [data-dock-launcher]',
    'body:has([data-chrome="chat"]) [data-dock="heidi"]',
    /*
      The home chat full screen on a phone (`focus-surface.tsx`). Not a page
      without the chat: minimising is one tap and the dock is back. While the
      layer is up, the launcher would offer the conversation already on
      screen.
    */
    'body:has([data-focus="open"]) [data-dock="heidi"]',
    /*
      The phone's own frame: Heidi is the middle one of the five buttons at
      the foot of every screen, so the launcher would be a second bar. The
      dock stays: «Ask Heidi, why» still opens its panel over the page.
    */
    'body:has([data-app-frame]) [data-dock="heidi"] [data-dock-launcher]',
  ]);
});

test("Loki's widget steps aside while the dock is open, not the other way round", () => {
  assert.match(css, /body:has\(\[data-dock="heidi"\] \[role="dialog"\]\) #loki-feedback-host\s*\{\s*display:\s*none/);
});
