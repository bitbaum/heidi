import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { capOf, capOfSentence, crowdedSentence } from "./chat-cap-kind.ts";
import { threadLabels } from "./workspace-words.ts";
import { getDictionary } from "../../../../lib/i18n/index.ts";
import { LOCALES } from "../../../../lib/i18n/locales.ts";
import { courseData, courseRunScene } from "../../../../lib/course/data.ts";
import { COURSES, offered } from "../../../../lib/course/registry.ts";
import { guidedFor } from "../../../../lib/variety/guided.ts";

test("the free allowance's caps are read as caps; every other failure stays a failure", () => {
  for (const kind of ["guest", "limit", "plan", "paused", "crowded"]) assert.equal(capOf(kind), kind);
  for (const kind of ["failed", "unreachable", "blind", "unconfigured", undefined, 3]) assert.equal(capOf(kind), null);
});

test("the dock tells a cap by the dictionary's own sentence, in every language", () => {
  for (const locale of LOCALES) {
    const t = getDictionary(locale).chat;
    assert.equal(capOfSentence(t.guest.limit, t), "guest", locale);
    assert.equal(capOfSentence(t.dailyLimit, t), "limit", locale);
    assert.equal(capOfSentence(t.caps.paused, t), "paused", locale);
    assert.equal(capOfSentence(t.caps.plan, t), "plan", locale);
    assert.equal(capOfSentence(t.caps.crowded, t), "crowded", locale);
    assert.equal(capOfSentence(t.failed, t), null, locale);
  }
});

test("somebody who pays is not offered a pass at their own plan's limit", () => {
  // Found 2026-12-31: Plus and Max holders got the free card, «get a pass» and all.
  const card = readFileSync(new URL("./chat-cap.tsx", import.meta.url), "utf8");
  assert.match(card, /kind !== "paused" && kind !== "plan" &&/, "no buttons on the plan card");
  for (const locale of LOCALES) {
    const t = getDictionary(locale).chat;
    assert.notEqual(t.caps.plan, t.dailyLimit, locale);
    assert.doesNotMatch(t.caps.plan, /pass|Pass|пропуск/, `${locale}: the plan sentence sells nothing`);
    // The count a pass gives is configurable (`caps.ts`): the sentence promises more, never a multiple.
    assert.doesNotMatch(t.dailyLimit, /three times|dreimal|drüümal|trois fois|tre volte|trais giadas|втрое/, locale);
  }
});

test("an unanswered question is said in the page's language, never chatkit's English default", () => {
  for (const locale of LOCALES) {
    const dict = getDictionary(locale);
    const labels = threadLabels(dict.chat, dict.voice);
    assert.equal(labels.unanswered, dict.chat.unanswered, locale);
    assert.doesNotMatch(labels.unanswered ?? "", /page closed/i, locale);
  }
});

test("beside a cap card, chatkit's red failure line and its actions are hidden, except Retry while the free models are only taken for now", () => {
  const css = readFileSync(new URL("../../../globals.css", import.meta.url), "utf8");
  assert.match(css, /\.ck-turn:has\(\[data-chat-cap\]\) > \.ck-failed/);
  assert.match(css, /\.ck-turn:has\(\[data-chat-cap\]\):not\(:has\(\[data-chat-cap="crowded"\]\)\) > \.ck-turn-actions/);
});

test("a role play that finds every free model taken can go on as a guided run: each one has a run", () => {
  for (const course of COURSES.filter(offered)) {
    const scenes = Object.keys(guidedFor({ tag: course.pack }).rolePlays);
    assert.ok(scenes.length > 0, `${course.id}: no role plays`);
    const data = courseData(course.id);
    for (const scene of scenes) assert.ok(courseRunScene(data, scene), `${course.id}: ${scene} has a role play and no run`);
  }
});

test("crowded says when to come back when a vendor said, in every language, and is still read as the crowded card", () => {
  const now = 1_000_000;
  for (const locale of LOCALES) {
    const t = getDictionary(locale).chat;
    const later = crowdedSentence(t.caps, undefined, now);
    const seconds = crowdedSentence(t.caps, now + 40_000, now);
    const minutes = crowdedSentence(t.caps, now + 12 * 60_000, now);
    assert.equal(later, t.caps.crowded, `${locale}: no time known is the plain sentence`);
    assert.match(seconds, /\b40\b/, `${locale}: seconds`);
    assert.match(minutes, /\b12\b/, `${locale}: minutes`);
    assert.ok(!/[{}]/.test(seconds + minutes), `${locale}: no placeholder left`);
    // Hours away is "later": a number that large is no help, and a day's limit names none.
    assert.equal(crowdedSentence(t.caps, now + 5 * 3_600_000, now), t.caps.crowded, `${locale}: hours`);
    for (const said of [later, seconds, minutes]) assert.equal(capOfSentence(said, t), "crowded", `${locale}: ${said}`);
    assert.equal(capOfSentence(t.failed, t), null, `${locale}: a failure is not a cap`);
  }
});
