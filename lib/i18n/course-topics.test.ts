import { test } from "node:test";
import assert from "node:assert/strict";
import { COURSE_TOPICS, inTaughtLanguage } from "./dictionaries/course-topics.ts";

test("a rule made only of the taught words is known as one, and one that explains is not", () => {
  const course = Object.keys(COURSE_TOPICS).find((id) => Object.keys(COURSE_TOPICS[id]!.en).some((topic) => inTaughtLanguage(id, topic, "rule")));
  assert.ok(course, "no course has a rule that is only its own forms");
  for (const id of Object.keys(COURSE_TOPICS)) for (const topic of Object.keys(COURSE_TOPICS[id]!.en)) assert.ok(!inTaughtLanguage(id, topic, "watch"), `${id} ${topic}: the warning is the same in every language, so it explains nothing`);
  // Written the same way in all but one language, a table of forms would lose its label there.
  for (const [id, own] of Object.entries(COURSE_TOPICS)) for (const topic of Object.keys(own.en)) {
    const rules = Object.values(own).flatMap((topics) => topics[topic]?.rule ?? []);
    const most = Math.max(...rules.map((rule) => rules.filter((other) => other === rule).length));
    assert.ok(most === 1 || most === rules.length, `${id} ${topic}: the rule differs in ${rules.length - most} of ${rules.length} languages`);
  }
});
