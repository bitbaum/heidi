import { test } from "node:test";
import assert from "node:assert/strict";
import { CHALLENGE_SIZE, isPlayable, type PlayItem } from "./questions.ts";
import { cueOf, drawListening, heardBy, hearable, isListenable, lineKey, parseStored, storedSubject } from "./listening.ts";
import { EVERYTHING, playablePool, subjectKey } from "./subject.ts";
import { heardCueOf } from "./service.ts";
import { PACK_ITEMS } from "../practice/published.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";

const DATA = courseData(ACTIVE_COURSE.id);

/**
 * G02, the asynchronous listening challenge: which questions can be heard,
 * how each is heard, and that hearing never plays the answer.
 */
const POOL = playablePool(EVERYTHING, DATA);
const LISTENABLE = POOL.filter(isListenable);

test("the course has enough questions about one heard line each for a listening challenge", () => {
  const lines = new Set(LISTENABLE.map((item) => lineKey(cueOf(item)!)));
  assert.ok(lines.size >= CHALLENGE_SIZE, `${lines.size} lines`);
  for (const item of LISTENABLE) assert.ok(["gist", "clock", "reply"].includes(item.kind), item.kind);
});

test("the format rides in the subject column and comes back out; a read challenge's subject is unchanged", () => {
  assert.equal(storedSubject("read", "scene:apero"), "scene:apero");
  assert.deepEqual(parseStored(storedSubject("listen", subjectKey(EVERYTHING))), { format: "listen", subject: "all" });
  assert.deepEqual(parseStored("area:care"), { format: "read", subject: "area:care" });
});

test("a line is heard in a person's recording when there is one; the machine reads only a reply question's cue; otherwise it is read", () => {
  const gist = LISTENABLE.find((i) => i.kind === "gist")!;
  const reply = LISTENABLE.find((i) => i.kind === "reply");
  assert.equal(heardBy(gist, true, true), "person");
  // The machine never reads a line whose MEANING is asked: that would be reading out the answer.
  assert.equal(heardBy(gist, false, true), "text");
  if (reply) {
    assert.equal(heardBy(reply, false, true), "machine");
    assert.equal(heardBy(reply, false, false), "text", "a device without a voice reads");
  }
});

test("what travels to the screen: the line for every question, the heard line's meaning only for a reply question", () => {
  for (const item of LISTENABLE) {
    const cue = heardCueOf(item, DATA.scenes)!;
    assert.deepEqual({ scene: cue.scene, line: cue.line }, cueOf(item));
    if (item.kind === "reply") assert.ok(cue.bridge, `${item.id}: the cue's meaning for the machine voice`);
    else assert.equal(cue.bridge, undefined, `${item.id}: a meaning question must not carry its meaning`);
  }
  // And it is never the answer to a reply question: the options are replies in the variety.
  for (const item of LISTENABLE.filter((i) => i.kind === "reply")) {
    const cue = heardCueOf(item, DATA.scenes)!;
    assert.ok(!("options" in item) || !item.options.includes(cue.bridge!), item.id);
  }
});

test("the draw: ten questions on ten different lines, the ones that can be heard first, the same for the same seed", () => {
  const gists = LISTENABLE.filter((i) => i.kind === "gist");
  const recorded = new Set(gists.slice(0, 3).map((i) => lineKey(cueOf(i)!)));
  const drawn = drawListening(POOL, 1234, CHALLENGE_SIZE, recorded);
  assert.equal(drawn.length, CHALLENGE_SIZE);
  assert.equal(new Set(drawn.map((i) => lineKey(cueOf(i)!))).size, CHALLENGE_SIZE, "one question per line");
  const heard = drawn.map((i) => hearable(i, recorded));
  const firstUnheard = heard.indexOf(false);
  if (firstUnheard !== -1) assert.ok(heard.slice(firstUnheard).every((h) => !h), "every hearable question comes before any read one");
  const hearableLines = new Set(POOL.filter((i) => hearable(i, recorded)).map((i) => lineKey(cueOf(i)!)));
  if (hearableLines.size >= CHALLENGE_SIZE) assert.ok(heard.every(Boolean), "enough lines can be heard: none is read");
  assert.deepEqual(drawListening(POOL, 1234, CHALLENGE_SIZE, recorded).map((i) => i.id), drawn.map((i) => i.id));
  // Only listenable questions, and only playable ones.
  for (const item of drawn) assert.ok(isListenable(item) && isPlayable(item as PlayItem));
});

test("nothing that is not about one heard line is listenable", () => {
  for (const item of PACK_ITEMS.filter(isPlayable).slice(0, 2000)) {
    if (!isListenable(item)) continue;
    const source = item.source;
    assert.ok(source.kind === "situation" && typeof source.line === "number");
    assert.ok("said" in item && item.said);
  }
});
