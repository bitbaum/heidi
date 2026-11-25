import { test } from "node:test";
import assert from "node:assert/strict";
import { newRoundBody, roundChoices, roundFormReady, type RoundForm } from "./round-view.ts";

const round = (over: Partial<{ mine: boolean; attending: number; capacity: number; hostId: string }> = {}) => ({
  mine: false,
  attending: 2,
  capacity: 6,
  hostId: "host",
  ...over,
});
const NONE = { join: false, full: false, leave: false, cancel: false };

test("signed out there is nothing to press", () => {
  assert.deepEqual(roundChoices(round(), { signedIn: false, actorId: null }), NONE);
});

test("a visitor with a seat free can join; with none, the round says it is full", () => {
  const me = { signedIn: true, actorId: "me" };
  assert.deepEqual(roundChoices(round(), me), { ...NONE, join: true });
  assert.deepEqual(roundChoices(round({ attending: 6 }), me), { ...NONE, full: true });
});

test("somebody attending can leave, and is not offered to call it off", () => {
  assert.deepEqual(roundChoices(round({ mine: true }), { signedIn: true, actorId: "me" }), { ...NONE, leave: true });
});

test("the host calls it off and never 'leaves'", () => {
  const host = { signedIn: true, actorId: "host" };
  assert.deepEqual(roundChoices(round({ mine: true }), host), { ...NONE, cancel: true });
  assert.deepEqual(roundChoices(round({ mine: true, attending: 6 }), host), { ...NONE, cancel: true });
});

test("leave and cancel are never offered together, and join never with either full or leave", () => {
  for (const mine of [true, false]) for (const attending of [0, 6]) for (const actorId of ["host", "me", null]) for (const signedIn of [true, false]) {
    const c = roundChoices(round({ mine, attending }), { signedIn, actorId });
    const where = JSON.stringify({ mine, attending, actorId, signedIn });
    assert.ok(!(c.leave && c.cancel), where);
    assert.ok(!(c.join && (c.full || c.leave)), where);
  }
});

const FORM: RoundForm = { title: "Znüni", topicId: "", format: "circle", cadence: "weekly", durationMinutes: 45, when: "2026-12-01T19:00", meetingUrl: "https://meet.example/x" };

test("a round needs a title and a time that is one", () => {
  assert.equal(roundFormReady(FORM), true);
  assert.equal(roundFormReady({ title: "  ", when: FORM.when }), false);
  assert.equal(roundFormReady({ title: "x", when: "" }), false);
  assert.equal(roundFormReady({ title: "x", when: "tomorrow-ish" }), false);
});

test("the body carries the instant the host meant, the zone it was typed in, and a topic only if chosen", () => {
  const body = newRoundBody(FORM, "Europe/Zurich");
  assert.equal(body.startsAt, new Date("2026-12-01T19:00").toISOString());
  assert.equal(body.timeZone, "Europe/Zurich");
  assert.equal("topicId" in body, false);
  assert.equal(newRoundBody({ ...FORM, topicId: "t1" }, "Europe/Zurich").topicId, "t1");
});
