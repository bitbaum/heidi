import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { KIND_META } from "./kinds/meta.ts";
import { PACK_ITEMS } from "./published.ts";
import { DRILL_SKILLS, inScope, isDrillSkill, itemsInScope, parseScope, scopeQuery } from "./scope.ts";
import type { PracticeItem } from "./types.ts";

describe("a drill: every question that tests one thing", () => {
  test("is spelled in the address like every other scope, and read back the same", () => {
    assert.deepEqual(parseScope({ skill: "forms" }), { kind: "skill", id: "forms" });
    assert.equal(scopeQuery({ kind: "skill", id: "forms" }), "?skill=forms");
    // A topic named beside it still wins: the order of the keys is the rule.
    assert.deepEqual(parseScope({ skill: "forms", topic: "articles" }), { kind: "topic", id: "articles" });
  });

  test("holds exactly the questions of that kind, whatever word or situation they come from", () => {
    for (const skill of DRILL_SKILLS) {
      const drill = itemsInScope(PACK_ITEMS, { kind: "skill", id: skill });
      // «register» is 7 since 2026-12-16: «furzen» and «pupsen» left, their key («Blähungen haben») was another act (`register.ts`).
      assert.ok(drill.length >= (skill === "register" ? 7 : 8), `${skill}: ${drill.length} questions is not a sitting`);
      assert.ok(drill.every((item) => KIND_META[item.kind].skill === skill), skill);
      assert.equal(drill.length, PACK_ITEMS.filter((item) => KIND_META[item.kind].skill === skill).length, skill);
    }
  });

  test("the verb forms come from many verbs, not one", () => {
    const forms = itemsInScope(PACK_ITEMS, { kind: "skill", id: "forms" });
    const verbs = new Set(forms.flatMap((item) => (item.source.kind === "word" ? [item.source.word] : [])));
    assert.ok(verbs.size >= 20, `${verbs.size} verbs`);
  });

  test("a skill the course does not have matches nothing, and a kept word is never drawn in", () => {
    assert.deepEqual(itemsInScope(PACK_ITEMS, { kind: "skill", id: "telepathy" }), []);
    const kept = { kind: "form", source: { kind: "saved" } } as unknown as PracticeItem;
    assert.equal(inScope(kept, { kind: "skill", id: "forms" }), false);
  });

  test("only the narrow skills are drills", () => {
    assert.deepEqual([...DRILL_SKILLS], ["forms", "articles", "sounds", "register"]);
    assert.equal(isDrillSkill("produce"), false);
    for (const skill of DRILL_SKILLS) {
      const share = itemsInScope(PACK_ITEMS, { kind: "skill", id: skill }).length / PACK_ITEMS.length;
      // A fifth, not 15%: every scene line can be asked as «tap the words», so the
      // sound questions grow with the scenes (14.95% before three scenes were added
      // on 2026-12-03, 15.2% after), and the bound must not fail on a new scene.
      assert.ok(share < 0.2, `${skill} is ${Math.round(share * 100)}% of the course: that is the mixed sitting, not a drill`);
    }
  });
});
