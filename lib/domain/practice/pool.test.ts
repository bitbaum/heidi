import { test } from "node:test";
import assert from "node:assert/strict";
import { MOMENTS } from "../../situations/moments/index.ts";
import { saysWord } from "../../text/words.ts";
import { SCENES } from "../../situations/display.ts";
import { MAX_SCOPE_WORDS, coveredWords, itemsInScope, wordsIn, wordsScope } from "./scope.ts";
import { orderSession } from "./session.ts";
import { SESSION_SIZE, type PracticeItem } from "./types.ts";
import { PRACTISABLE, sittingPool } from "./pool.ts";
import { TEST_MIN, itemsFor, testable } from "./mode.ts";

const handover = SCENES.find((s) => s.id === "handover")!;

test("a scene's sitting asks its sentences AND the words said in it", () => {
  const pool = sittingPool({ kind: "scene", id: "handover" });
  const sentences = pool.filter((i) => i.source.kind === "situation");
  const words = pool.filter((i) => i.source.kind === "word");

  assert.deepEqual(sentences, itemsInScope(pool, { kind: "scene", id: "handover" }));
  assert.ok(sentences.length > 0);
  assert.ok(words.length > 0, "the handover's words are asked too");
  for (const item of words) {
    const word = (item.source as { word: string }).word;
    assert.ok(handover.phrases.some((p) => saysWord(p.target, word)), `${word} is said in the handover`);
  }
});

test("a scene's sitting never asks about a line of another scene", () => {
  // THE REGRESSION. «nöd» is said in the handover, its gap question is cut
  // into «Händ Sie s ____ chliiner?», and so "practise the handover" asked
  // about a line from the till. The word is still asked — by a question that
  // quotes no other scene.
  const every = sittingPool({ kind: "all" });
  assert.ok(every.some((i) => i.kind === "pick" && i.scene === "shopping"), "the pack no longer cuts a gap into a shopping line: this test proves nothing");
  for (const scene of SCENES) {
    const pool = sittingPool({ kind: "scene", id: scene.id });
    for (const item of pool) {
      if (item.source.kind === "situation") assert.equal(item.source.scene, scene.id, item.id);
      if (item.kind === "pick") assert.ok(item.scene === undefined || item.scene === scene.id, `${scene.id} asks ${item.id}, cut into a line of ${item.scene}`);
    }
    // A gap question that quotes a scene says which, and the line is really that scene's.
    for (const item of pool) {
      if (item.kind !== "pick" || !item.scene) continue;
      const word = item.options[item.answer]!;
      assert.ok(scene.phrases.some((p) => p.bridge === item.bridge && saysWord(p.target, word)), item.id);
    }
  }
  const handoverPool = sittingPool({ kind: "scene", id: "handover" });
  assert.ok(handoverPool.some((i) => i.source.kind === "word" && i.source.word === "nöd"), "«nöd» is still asked in the handover");
  const both = sittingPool({ kind: "scenes", id: "handover,shopping" });
  assert.ok(both.some((i) => i.kind === "pick" && i.scene === "shopping"), "two chosen scenes may quote either");
});

test("other scopes are exactly their scope", () => {
  const topic = { kind: "topic", id: "am-progressive" } as const;
  assert.equal(sittingPool(topic).length, itemsInScope(sittingPool({ kind: "all" }), topic).length);
  assert.deepEqual(sittingPool({ kind: "scene", id: "no-such-scene" }), []);
});

test("a topic's sitting includes the questions the pack says it explains", () => {
  // Every article question came from a word and every time from a scene; both
  // are what their topic looks like in use, so a topic session drills them.
  const articles = sittingPool({ kind: "topic", id: "articles" });
  assert.ok(articles.some((i) => i.kind === "article"), "articles drills the article questions");
  const clock = sittingPool({ kind: "topic", id: "clock-time" });
  assert.ok(clock.some((i) => i.kind === "clock"), "clock-time drills the clock questions");
  assert.equal(testable(clock), true);
  // «ich cha, du chasch» is read off «ich kann, du kannst»: the standard
  // (2026-12-03) drops those forms, and keeps the modal forms that are not.
  const modals = sittingPool({ kind: "topic", id: "modals" });
  assert.ok(modals.some((i) => i.kind === "form"), "modals drills the forms of a modal");
  const words = sittingPool({ kind: "group", id: "everyday" });
  assert.ok(words.every((i) => i.source.kind === "word"), "a group is still only its words");
});

test("a words sitting asks exactly the words it names", () => {
  // The vocabulary page's «learn the next ten» and each row's «practise this
  // word» are this scope; a stray item from another word would break the promise.
  const pool = sittingPool(wordsScope(["nöd", "mir"]));
  assert.ok(pool.length > 0);
  const asked = new Set(pool.map((i) => (i.source.kind === "word" ? i.source.word : "—")));
  assert.deepEqual([...asked].sort(), ["mir", "nöd"]);
  assert.deepEqual(wordsIn(" nöd, mir,nöd ,,"), ["nöd", "mir"]);
  const many = Array.from({ length: MAX_SCOPE_WORDS + 5 }, (_, i) => `w${i}`);
  assert.equal(wordsIn(many.join(",")).length, MAX_SCOPE_WORDS, "a URL cannot ask for the whole pack");
});

test("«learn these ten» asks every one of the ten", () => {
  // Shipped broken: the vocabulary page's button named ten words and the
  // sitting held eight seats balanced by kind, so two never came up.
  const ten = ["mir", "no", "hüt", "nöd", "grad", "ächli", "öppis", "si", "au", "wo"];
  const scope = wordsScope(ten);
  const now = new Date("2026-10-01T08:00:00Z");
  const wordsOf = (items: PracticeItem[]) => new Set(items.map((i) => (i.source.kind === "word" ? i.source.word : "")));

  const before = orderSession({ items: sittingPool(scope), saved: [], now });
  assert.ok(wordsOf(before).size < ten.length, "without a cover the sitting is too small — the test proves nothing");

  const session = orderSession({ items: sittingPool(scope), saved: [], now, cover: coveredWords(scope) });
  assert.deepEqual([...wordsOf(session)].sort(), [...ten].sort());
  assert.equal(session.length, ten.length, "it grows to hold them, and no further");
  assert.ok(new Set(session.map((i) => i.kind)).size > 1, "ten named words are not ten of one kind");

  const three = orderSession({ items: sittingPool(wordsScope(["mir", "nöd", "au"])), saved: [], now, cover: ["mir", "nöd", "au"] });
  assert.equal(three.length, SESSION_SIZE, "a short list still fills a normal sitting");
  assert.equal(wordsOf(three).size, 3);
  assert.deepEqual(coveredWords({ kind: "topic", id: "articles" }), []);
});

test("every scene and every listed topic can be practised", () => {
  assert.equal(PRACTISABLE.scene.length, SCENES.length);
  for (const id of PRACTISABLE.topic) assert.ok(sittingPool({ kind: "topic", id }).length > 0, id);
});

test("a scope offers a test only when it can fill half a run", () => {
  // The regression: «Bsitz andersume» offered a "test" of two questions. That
  // topic has its ten now; the particles are still the thin one.
  const thin = sittingPool({ kind: "topic", id: "modal-particles" });
  assert.ok(itemsFor(thin, "mixed", "test").length < TEST_MIN);
  assert.equal(testable(thin), false);

  assert.equal(testable(sittingPool({ kind: "all" })), true);
  // A scene whose questions are mostly read off German has too few fair ones
  // for a test (the standard, 2026-12-03): it is practised, not tested.
  const untestable = PRACTISABLE.scene.filter((id) => !testable(sittingPool({ kind: "scene", id })));
  // («at-the-door» left the list when the nine paradigm verbs gained ihr/si questions, and «buenzli»
  // joined it when the «Stimmt das?» claims left the sittings, DHE-21.)
  // The 144 call is one of them: most of what the dispatcher says reads like German.
  // («medication-round», «evening-unrest» and «at-the-door» joined it on 2026-12-06: a word
  // question whose only wrong options were unrelated words is no longer asked, `semanticFields`.)
  // («buenzli» and «evening-unrest» left it again on 2026-12-14, when the fair «Stimmt das?» claims came back.)
  // («asking-the-way», «evening-unrest» and «shift-colleagues» joined it on 2026-12-16: their verb-form
  // and transform questions were answered by the German ending or by elimination, and are no longer asked.)
  // («apartment-handover» joined it on 2026-12-31, when the shared conversations joined the course: more
  // of their dialect words look like a German word the course now writes, and those are not asked.)
  const older = untestable.filter((id) => !MOMENTS.some((moment) => moment.id === id));
  assert.deepEqual(older, ["asking-the-way", "school-parents", "emergency-call", "shift-colleagues", "coffee-break", "apartment-handover"]);
});

test("my situations: a sitting draws only from the chosen scenes, plus the words said in them", async () => {
  const { scenesScope, parseScope } = await import("./scope.ts");
  const [a, b] = PRACTISABLE.scene;
  const scope = scenesScope([a, b, a]);
  assert.deepEqual(scope, { kind: "scenes", id: `${a},${b}` }, "deduplicated, comma-joined");
  assert.deepEqual(parseScope({ scenes: `${a},${b}` }), scope, "round-trips through the URL");

  const pool = sittingPool(scope);
  const lines = pool.filter((i) => i.source.kind === "situation");
  assert.ok(lines.length > 0);
  for (const item of lines) assert.ok(item.source.kind === "situation" && [a, b].includes(item.source.scene));
  // Each scene's own sitting is contained in the combined one.
  const ids = new Set(pool.map((i) => i.id));
  for (const one of [a, b]) for (const item of sittingPool({ kind: "scene", id: one })) assert.ok(ids.has(item.id), item.id);
});

test("my situations: one choice is the ordinary scene scope, none is everything", async () => {
  const { scenesScope, ALL } = await import("./scope.ts");
  assert.deepEqual(scenesScope(["doctor"]), { kind: "scene", id: "doctor" });
  assert.deepEqual(scenesScope([]), ALL);
});
