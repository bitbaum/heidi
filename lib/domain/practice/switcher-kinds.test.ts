import { test } from "node:test";
import assert from "node:assert/strict";
import { PACK_ITEMS } from "./published.ts";
import { sittingPool } from "./pool.ts";
import { inMode, OFFERED_MODES, parseMode } from "./mode.ts";
import { modeMatters } from "./habit.ts";

/**
 * The switcher rule (Choose / Build it / Write never on a true/false item, a
 * listening item or a reply: `modeMatters`) could not be checked by hand on
 * 9f8de40: neither kind came up in QA's sittings. Why, and where they can be met.
 */
const POOL = sittingPool({ kind: "all" });
const LISTENING = new Set(["gist", "reply", "clock"]);

test("listening items can be met on purpose: «Understand» is offered and holds nothing else", () => {
  assert.ok(OFFERED_MODES.includes("understand"));
  assert.equal(parseMode({ mode: "understand" }), "understand", "/practice/session?mode=understand");
  const understand = POOL.filter((item) => inMode(item, "understand"));
  assert.ok(understand.length >= 20, `${understand.length} listening items`);
  // «Stimmt das?» is a heard line and its meaning: understanding, so it is here too (back since 2026-12-14).
  for (const item of understand) assert.ok(LISTENING.has(item.kind) || item.kind === "verify", `${item.id} in «Understand»`);
  // In a mixed sitting they are a few in a hundred: every conversation brings its own «which reply fits?» (2026-12-31; one in 250 before).
  const mixed = POOL.filter((item) => inMode(item, "mixed"));
  assert.ok(mixed.filter((item) => LISTENING.has(item.kind)).length / mixed.length < 0.06);
});

test("true/false is asked in a sitting again, only as the fair claims (2026-12-14), and has no switcher", () => {
  const asked = POOL.filter((item) => item.kind === "verify");
  assert.ok(asked.length > 0 && asked.length < PACK_ITEMS.filter((item) => item.kind === "verify").length / 4, `${asked.length} claims asked`);
  for (const item of asked) assert.equal(modeMatters(item), false, item.id);
});

test("the switcher is never drawn on a true/false, listening or reply item", () => {
  for (const item of PACK_ITEMS) {
    if (item.kind === "verify" || LISTENING.has(item.kind)) assert.equal(modeMatters(item), false, item.id);
  }
});
