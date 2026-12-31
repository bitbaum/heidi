import { test } from "node:test";
import assert from "node:assert/strict";
import { nextDate, nextStep, stateOf } from "./steps.ts";
import { SEND_WITH, sendUrl } from "./send.ts";

const STEPS = [{ id: "try" }, { id: "tell" }, { id: "post", again: 7 }, { id: "visit", again: 7 }];
const at = (day: number) => `2026-01-${String(day).padStart(2, "0")}T10:00:00.000Z`;
const now = new Date(at(20));

test("first every step once, in the order written", () => {
  assert.equal(nextStep(STEPS, [], now)?.id, "try");
  assert.equal(nextStep(STEPS, [{ step: "try", at: at(1) }], now)?.id, "tell");
  assert.equal(nextStep(STEPS, [{ step: "tell", at: at(1) }], now)?.id, "try");
});

test("then the one that has waited longest, and nothing while nothing is due", () => {
  const once = [{ step: "try", at: at(1) }, { step: "tell", at: at(1) }];
  assert.equal(nextStep(STEPS, [...once, { step: "post", at: at(10) }, { step: "visit", at: at(5) }], now)?.id, "visit");
  const fresh = [...once, { step: "post", at: at(18) }, { step: "visit", at: at(16) }];
  assert.equal(nextStep(STEPS, fresh, now), null);
  assert.equal(nextDate(STEPS, fresh, now)?.toISOString(), at(23));
  assert.equal(nextDate([{ id: "try" }], once, now), null);
});

test("a step done twice counts from the last time", () => {
  const is = stateOf({ id: "post", again: 7 }, [{ step: "post", at: at(2) }, { step: "post", at: at(19) }], now);
  assert.equal(is.state, "done");
});

test("every way to send carries the whole text and the link", () => {
  const link = "https://example.org/ru?a=1&b=2";
  for (const way of SEND_WITH) {
    const url = decodeURIComponent(sendUrl(way, `Привет! Вот: ${link}`, link, "Тема"));
    assert.ok(url.includes("Привет! Вот") && url.includes(link), way);
    assert.equal(url.split(link).length, 2, `${way}: the link twice`);
  }
});
