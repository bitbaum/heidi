import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { VARIETY } from "../../variety/active.ts";
import { DIFFICULTIES } from "../practice/difficulty.ts";
import { matchItems } from "../practice/kinds/vocabulary.ts";
import { wayFor } from "../practice/ladder.ts";
import { matchLevelOf, withDecoys } from "../practice/match-decoys.ts";
import { ASKED_ITEMS } from "../practice/published.ts";
import { badgeTier, boardLevelOf } from "./badge.ts";
import { difficultyOf, waysOf } from "./difficulty.ts";

/**
 * QA, 2026-12-06, live: «harder» chosen, the matching board came with its
 * four extra meanings, and the badge said MEDIUM. The board read its level
 * from the learner's setting, the badge from the points. The badge now says
 * the level of the question as it is asked.
 */
const boards = matchItems(VARIETY);

test("a matching board's badge is the level the board is shown at: easier Easy, just right Medium, harder HARD", () => {
  assert.ok(boards.length > 0);
  const said = { easier: "easy", fit: "medium", harder: "hard" } as const;
  for (const board of boards) {
    for (const setting of DIFFICULTIES) {
      // Exactly what the card does: the board takes the setting's extra meanings, then is badged as shown.
      const shown = withDecoys(board, matchLevelOf(setting));
      assert.equal(badgeTier(shown, "choose"), said[setting], `${board.id} on «${setting}»`);
      assert.equal(badgeTier(shown, "choose"), matchLevelOf(setting), "one source: the badge and the board agree");
    }
  }
});

test("the badge reads the board on the screen, not the setting: fewer extra meanings than asked for is the lower level", () => {
  const board = boards[0]!;
  const few = { ...board, decoys: (board.decoys ?? []).slice(0, 2) };
  assert.equal(badgeTier(withDecoys(few, matchLevelOf("harder")), "choose"), "medium");
  const none = { ...board, decoys: [] };
  assert.equal(badgeTier(withDecoys(none, matchLevelOf("harder")), "choose"), "easy");
  assert.equal(boardLevelOf({ targets: ["a", "b", "c", "d"], bridges: ["1", "2", "3", "4", "5", "6", "7"] }), "medium", "three is not yet the Hard board");
  assert.equal(boardLevelOf({ targets: ["a", "b", "c", "d"], bridges: ["1", "2", "3", "4", "5", "6", "7", "8"] }), "hard");
});

test("every other question is badged as before: the level of the way it is asked", () => {
  let checked = 0;
  for (const item of ASKED_ITEMS) {
    if (item.kind === "match") continue;
    for (const way of waysOf(item)) {
      assert.equal(badgeTier(item, way), difficultyOf(item, way), `${item.id} ${way}`);
      checked += 1;
    }
  }
  assert.ok(checked > 1000, `${checked} questions and ways`);
  // And the way is the ladder's: a sentence never built is tiles (Medium at most), not its typed level.
  const sentence = ASKED_ITEMS.find((i) => i.kind === "translate" && difficultyOf(i, "type") === "hard")!;
  assert.equal(wayFor(sentence, {}), "tap");
  assert.notEqual(badgeTier(sentence, wayFor(sentence, {})), "hard");
  assert.equal(badgeTier(sentence, "type"), "hard");
});

test("the question card badges the question as shown, through the one function", () => {
  const card = readFileSync(new URL("../../../app/[locale]/_components/exercises/question-card.tsx", import.meta.url), "utf8");
  assert.match(card, /const tier = badgeTier\(shown, way\);/);
  assert.doesNotMatch(card, /const tier = tierOf\(/, "the points alone are not the badge any more");
});
