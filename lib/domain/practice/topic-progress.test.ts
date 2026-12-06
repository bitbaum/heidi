import { test } from "node:test";
import assert from "node:assert/strict";
import { closedDifficulties, difficultiesFor, levelProgress } from "./difficulty.ts";
import { EMPTY_MODEL, LEVEL_HOLDS, lineKey, type LearnerModel } from "./model.ts";
import { PACK_ITEMS } from "./published.ts";
import { catalogOf, leadTopics, topicProgress, TOPICS_SHOWN } from "./round.ts";
import type { PracticeItem } from "./types.ts";

const model = (patch: Partial<LearnerModel>): LearnerModel => ({ ...EMPTY_MODEL, ...patch });
const line = (scene: string, n: number, id = `q:${scene}:${n}`): PracticeItem =>
  ({ id, kind: "build", source: { kind: "situation", scene, line: n } }) as unknown as PracticeItem;
const word = (w: string, group: string): PracticeItem => ({ id: `meaning:${w}`, kind: "meaning", source: { kind: "word", word: w, group } }) as unknown as PracticeItem;

const SESSION = [line("apero", 0), line("apero", 1), line("apero", 2), word("Rüebli", "food"), line("tram", 0)];
const CATALOG = catalogOf([...SESSION, line("apero", 3), line("apero", 4), word("Anke", "food"), word("Chäs", "food"), line("tram", 1)]);

test("the catalog knows each topic's size: a situation's askable lines, a group's words", () => {
  assert.deepEqual(CATALOG.lines?.apero, [0, 1, 2, 3, 4]);
  assert.deepEqual(CATALOG.groups?.food, ["Rüebli", "Anke", "Chäs"]);
  // The real course: every situation that can be asked has lines to count.
  const real = catalogOf(PACK_ITEMS);
  assert.ok(real.scenes.length > 0);
  for (const scene of real.scenes) assert.ok(real.lines?.[scene] === undefined || real.lines[scene]!.length > 0, scene);
  assert.ok(Object.keys(real.lines ?? {}).length > 0);
  assert.ok(Object.keys(real.groups ?? {}).length > 0);
});

test("«Am Apéro: 2 of 5 lines mastered, 3 left»: a line is mastered when it holds, as on the situation pages", () => {
  const m = model({
    lines: {
      [lineKey("apero", 0)]: { asked: 2, missed: 0 }, // holds
      [lineKey("apero", 1)]: { asked: 3, missed: 1 }, // a third missed: still holds
      [lineKey("apero", 2)]: { asked: 1, missed: 0 }, // asked once: not yet
      [lineKey("apero", 3)]: { asked: 2, missed: 1 }, // half missed: no
    },
  });
  const [apero] = topicProgress(m, CATALOG, SESSION);
  assert.deepEqual(apero, { kind: "scene", id: "apero", mastered: 2, total: 5, left: 3 });
});

test("a vocabulary group is counted in words that hold (four answers, at most a fifth missed)", () => {
  const m = model({ words: { Rüebli: { asked: 4, missed: 0 }, Anke: { asked: 3, missed: 0 }, Chäs: { asked: 5, missed: 2 } } });
  const food = topicProgress(m, CATALOG, [word("Rüebli", "food")])[0];
  assert.deepEqual(food, { kind: "group", id: "food", mastered: 1, total: 3, left: 2 });
});

test("the topics named are the ones the sitting asked most, then the one it hands over to, each once", () => {
  const rows = topicProgress(EMPTY_MODEL, CATALOG, SESSION, ["tram", "apero", "nowhere"]);
  assert.equal(TOPICS_SHOWN, 2);
  assert.deepEqual(rows.map((r) => `${r.kind}:${r.id}`), ["scene:apero", "group:food", "scene:tram"]);
  assert.ok(rows.every((r) => r.mastered === 0 && r.left === r.total));
  // Nothing to count, nothing said.
  assert.deepEqual(topicProgress(EMPTY_MODEL, { words: [], scenes: [] }, SESSION), []);
});

test("the topic just practised is named first, then the others, whatever the sitting asked most", () => {
  // A sitting opened on «tram»: one of its lines, and four words its lines use, all from one big group.
  const sitting = [word("Rüebli", "food"), word("Anke", "food"), word("Chäs", "food"), line("apero", 0), line("apero", 1), line("tram", 0)];
  const key = (rows: ReturnType<typeof topicProgress>) => rows.map((r) => `${r.kind}:${r.id}`);
  // Counted by questions alone, the situation it was opened on is not even on the list.
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting)), ["group:food", "scene:apero"]);
  // Opened on it, it leads; then the most asked of the others; the hand-over stays last.
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting, [], leadTopics({ kind: "scene", id: "tram" }))), ["scene:tram", "group:food"]);
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting, ["apero"], leadTopics({ kind: "scene", id: "tram" }))), ["scene:tram", "group:food", "scene:apero"]);
  // A vocabulary group practised leads the same way, and is named once.
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, [line("apero", 0), line("apero", 1), word("Anke", "food")], [], leadTopics({ kind: "group", id: "food" }))), ["group:food", "scene:apero"]);
  // The learner's own situations: the ones this sitting asked most, before anything else.
  assert.deepEqual(leadTopics({ kind: "scenes", id: "tram,apero" }), ["scene:tram", "scene:apero"]);
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting, [], leadTopics({ kind: "scenes", id: "tram,apero" }))), ["scene:apero", "scene:tram"]);
  // No topic of its own (everything, a grammar topic, named words): as before, the most asked.
  for (const scope of [{ kind: "all" }, { kind: "topic", id: "modals" }, { kind: "words", id: "Anke,Chäs" }] as const) {
    assert.deepEqual(leadTopics(scope), []);
    assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting, [], leadTopics(scope))), ["group:food", "scene:apero"]);
  }
  // A topic with nothing to count is not named, first or not.
  assert.deepEqual(key(topicProgress(EMPTY_MODEL, CATALOG, sitting, [], ["scene:nowhere"])), ["group:food"]);
});

test("a greyed setting has a reason, and it is never a plan: the first level has nothing easier, the last nothing harder", () => {
  const holds = { asked: LEVEL_HOLDS.asked, missed: 0 };
  const first = EMPTY_MODEL;
  const second = model({ levels: { "1": holds } });
  const third = model({ levels: { "1": holds, "2": holds } });

  assert.deepEqual(closedDifficulties(first), [{ setting: "easier", why: "lowest" }]);
  assert.deepEqual(closedDifficulties(second), []);
  // The owner's case: answers hold on levels 1 and 2, so «Harder» is off because there is no level 4.
  assert.deepEqual(closedDifficulties(third), [{ setting: "harder", why: "highest" }]);
  for (const m of [first, second, third]) {
    assert.equal(closedDifficulties(m).length + difficultiesFor(m).length, 3, "every setting is open or has a reason");
  }
});

test("what opens the next level is said in the learner's own numbers", () => {
  assert.deepEqual(levelProgress(EMPTY_MODEL), { level: 1, next: 2, asked: 0, need: 12, missed: 0, accurate: true });
  assert.deepEqual(levelProgress(model({ levels: { "1": { asked: 8, missed: 0 } } })), { level: 1, next: 2, asked: 8, need: 12, missed: 0, accurate: true });
  // Enough answers, too many misses: the count is there, the accuracy is what is missing.
  assert.equal(levelProgress(model({ levels: { "1": { asked: 20, missed: 8 } } }))?.accurate, false);
  assert.equal(levelProgress(model({ levels: { "1": { asked: 12, missed: 0 }, "2": { asked: 12, missed: 1 } } })), null);
});
