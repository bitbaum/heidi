import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { INTERESTS } from "../../listening/interests.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";
import { courseData } from "../../course/data.ts";
import { fieldsFor } from "../../variety/fields.ts";
import { saysWord } from "../../text/words.ts";
import { CHALLENGE_SIZE, drawQuestions } from "./questions.ts";
import { EVERYTHING, parseSubject, playablePool, subjectChoices, subjectKey, topicScope } from "./subject.ts";
import { decodePlayDevice, madeChallenges, withMade } from "./device.ts";

const data = courseData(ACTIVE_COURSE.id);

/** I05: a challenge by topic, drawn from what the course pack files under that interest. */

test("a topic is a subject: parsed, keyed, and unknown topics refused", () => {
  assert.deepEqual(parseSubject("topic:sport", data.domains), { kind: "topic", id: "sport" });
  assert.equal(subjectKey({ kind: "topic", id: "food" }), "topic:food");
  assert.equal(parseSubject("topic:football", data.domains), null);
  assert.equal(parseSubject("topic:", data.domains), null);
});

test("every question of a topic belongs to it through the course's own field", () => {
  const fields = fieldsFor(data.pack);
  const sceneLines = (ids: readonly string[]) => data.scenes.filter((s) => ids.includes(s.id)).flatMap((s) => s.phrases.map((p) => p.target));
  for (const id of ["sport", "food", "work", "family"] as const) {
    const field = fields[id];
    if (!field) continue;
    const pool = playablePool({ kind: "topic", id }, data);
    assert.ok(pool.length >= CHALLENGE_SIZE, `${id}: ${pool.length} questions`);
    const lines = sceneLines(field.scenes);
    for (const item of pool) {
      const s = item.source;
      const belongs: boolean =
        (s.kind === "situation" && field.scenes.includes(s.scene)) ||
        (s.kind === "word" && (field.words.includes(s.word) || lines.some((line) => saysWord(line, s.word)))) ||
        (s.kind === "convention" && s.topic === id);
      assert.ok(belongs, `${id}: ${item.id} (${s.kind}) does not belong`);
    }
    assert.equal(new Set(pool.map((i) => i.id)).size, pool.length, `${id}: a question twice`);
  }
});

test("a topic round keeps the game's standard: ten one-tap questions, no yes-or-no", () => {
  const drawn = drawQuestions(playablePool({ kind: "topic", id: "food" }, data), 7, CHALLENGE_SIZE);
  assert.equal(drawn.length, CHALLENGE_SIZE);
  assert.ok(drawn.every((item) => item.kind !== "verify"));
});

test("only topics with a round's worth of questions are offered, in the profile's order", () => {
  const { topics } = subjectChoices(CHALLENGE_SIZE, data);
  assert.deepEqual(topics, INTERESTS.filter((id) => topics.includes(id)));
  for (const id of topics) assert.ok(playablePool({ kind: "topic", id }, data).length >= CHALLENGE_SIZE);
});

test("a topic's «practise on your own» is its scenes, or everything without any", () => {
  const scope = topicScope("food", data);
  assert.ok(scope.kind === "scenes" || scope.kind === "scene" || scope.kind === "all");
});

test("the engine names no variety: topics come from the pack, not from a list here", () => {
  const source = readFileSync(new URL("./subject.ts", import.meta.url), "utf8");
  for (const name of ["gsw", "zurich", "zürich", "ZURICH_FIELDS", "de-ch", "fr-ch", "it-ch"]) {
    assert.ok(!source.toLowerCase().includes(name.toLowerCase()), `subject.ts names ${name}`);
  }
});

test("a solo round is remembered as solo, and the flag survives a reload", () => {
  const now = Date.now();
  const device = withMade(null, "AbCdEfGhIjKl", { subject: "topic:sport", solo: true }, now);
  const back = decodePlayDevice(JSON.stringify(device));
  assert.equal(back?.made?.AbCdEfGhIjKl?.solo, true);
  assert.equal(madeChallenges(back, now)[0]?.subject, "topic:sport");
  const plain = decodePlayDevice(JSON.stringify(withMade(null, "AbCdEfGhIjKl", { subject: "all" }, now)));
  assert.equal(plain?.made?.AbCdEfGhIjKl?.solo, undefined);
});

test("another course offers its own subjects: its situations, and only topics with a round's worth of its own questions", () => {
  const fr = courseData("fr-ch");
  const { topics, areas, scenes } = subjectChoices(CHALLENGE_SIZE, fr);
  for (const id of topics) assert.ok(playablePool({ kind: "topic", id }, fr).length >= CHALLENGE_SIZE, `fr-ch topic ${id}`);
  for (const id of INTERESTS.filter((i) => !topics.includes(i))) assert.ok(playablePool({ kind: "topic", id }, fr).length < CHALLENGE_SIZE, `fr-ch topic ${id} withheld`);
  assert.ok(areas.every((id) => fr.domains.some((d) => d.id === id)), "every area is one of fr-ch's");
  assert.ok(scenes.every(({ id }) => fr.scenes.some((s) => s.id === id)), "every situation is one of fr-ch's");
  assert.ok(playablePool(EVERYTHING, fr).every((item) => item.id.startsWith("fr-ch/")), "every question is fr-ch's");
  assert.equal(parseSubject("area:no-such-area", fr.domains), null);
});

test("a topic round asks no word three times while the pool has others", () => {
  // «Sport» drew «er ___ (cho)», «si ___ (cho)», «du ___ (cho)» in one round of ten (2026-12-17).
  for (const id of ["sport", "food", "work", "family"] as const) {
    const pool = playablePool({ kind: "topic", id }, data);
    if (pool.length < CHALLENGE_SIZE) continue;
    const wordOf = (item: (typeof pool)[number]) => (item.source.kind === "word" ? item.source.word : item.id);
    for (let seed = 1; seed <= 100; seed++) {
      const counts = new Map<string, number>();
      for (const item of drawQuestions(pool, seed, CHALLENGE_SIZE)) counts.set(wordOf(item), (counts.get(wordOf(item)) ?? 0) + 1);
      assert.ok(Math.max(...counts.values()) <= 2, `${id} seed ${seed}: ${[...counts].join(" ")}`);
    }
  }
});
