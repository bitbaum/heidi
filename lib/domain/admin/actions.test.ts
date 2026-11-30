import { test } from "node:test";
import assert from "node:assert/strict";
import { prepared, trendWord, type PreparedAction } from "./actions.ts";

const a = (id: string, urgency: "now" | "soon", since?: string): PreparedAction => ({ id, area: "customers", urgency, title: id, act: { label: "Open", href: "inbox" }, ...(since ? { since } : {}) });

test("urgent first, then the oldest waiting; a failing provider says nothing; no item twice", async () => {
  const list = await prepared([
    async () => [a("soon-new", "soon", "2026-11-30"), a("now-new", "now", "2026-11-30")],
    async () => {
      throw new Error("down");
    },
    async () => [a("now-old", "now", "2026-11-28"), a("now-new", "now", "2026-11-30")],
  ]);
  assert.deepEqual(list.map((x) => x.id), ["now-old", "now-new", "soon-new"]);
});

test("a trend reads up, down or the same", () => {
  assert.equal(trendWord({ now: 3, before: 1 }), "up");
  assert.equal(trendWord({ now: 0, before: 2 }), "down");
  assert.equal(trendWord({ now: 2, before: 2 }), "same");
});
