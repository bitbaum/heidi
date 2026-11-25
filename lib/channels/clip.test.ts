import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { CLIP_MAX_CHARS, CLIP_MAX_S, CLIP_MIN_S, CLIP_SKIP_S, crossedEnd, decodeClip, inClip, pickClip } from "./clip.ts";

/** One line every `step` seconds, each a sentence unless `open` says otherwise. */
const piece = (count: number, step = 5, text = (i: number) => `Satz Nummer ${i}.`) =>
  Array.from({ length: count }, (_, i) => ({ start: i * step, end: (i + 1) * step, text: text(i) }));

describe("the clip a lesson is about", () => {
  test("skips the opening, and is between half a minute and a minute and a half", () => {
    const lines = piece(120);
    const clip = pickClip(lines);
    assert.ok(clip);
    assert.ok(clip.start >= CLIP_SKIP_S);
    assert.ok(clip.end - clip.start >= CLIP_MIN_S);
    assert.ok(clip.end - clip.start <= CLIP_MAX_S);
    assert.equal(clip.start, lines[clip.from].start);
    assert.equal(clip.end, lines[clip.to - 1].end);
  });

  test("is contiguous and the same every time", () => {
    const lines = piece(60);
    assert.deepEqual(pickClip(lines), pickClip(lines));
    const clip = pickClip(lines)!;
    assert.ok(clip.to > clip.from);
  });

  test("starts where a sentence starts and ends where one ends", () => {
    // Lines 4 and 5 are mid-sentence; the first sentence start after 20 s is line 6.
    const lines = piece(40, 5, (i) => (i === 3 || i === 4 ? "und dann hat er" : i % 7 === 0 ? "aber dann" : `Satz ${i}.`));
    const clip = pickClip(lines)!;
    assert.match(lines[clip.from - 1].text, /\.$/);
    assert.match(lines[clip.to - 1].text, /\.$/);
    assert.ok(clip.from >= 5);
  });

  test("stays near what a person says in ninety seconds", () => {
    const long = "wort ".repeat(60).trim() + ".";
    const clip = pickClip(piece(60, 5, () => long))!;
    const chars = (clip.to - clip.from) * long.length;
    assert.ok(chars <= CLIP_MAX_CHARS + long.length * Math.ceil(CLIP_MIN_S / 5), `${chars} characters`);
    assert.ok(clip.end - clip.start >= CLIP_MIN_S, "the character budget yields to the minimum length");
  });

  test("a piece too short to cut from has no clip: the lesson is about all of it", () => {
    assert.equal(pickClip(piece(8)), null, "40 s: nothing left after the opening");
    assert.equal(pickClip([]), null);
  });

  test("text without sentence marks still gets a clip", () => {
    const clip = pickClip(piece(60, 5, () => "und dann hat er"));
    assert.ok(clip);
    assert.ok(clip.end - clip.start <= CLIP_MAX_S);
  });

  test("a line with a broken clock does not make a ten-minute clip", () => {
    const lines = piece(60);
    lines[4] = { start: 20, end: 600, text: "Kaputt." };
    const clip = pickClip(lines)!;
    assert.ok(clip.end - clip.start <= CLIP_MAX_S);
  });
});

describe("a stored clip", () => {
  test("round-trips, and one that does not fit the transcript is refused", () => {
    const clip = pickClip(piece(60))!;
    assert.deepEqual(decodeClip(clip, 60), clip);
    assert.equal(decodeClip({ ...clip, to: 61 }, 60), null);
    assert.equal(decodeClip({ ...clip, from: clip.to }, 60), null);
    assert.equal(decodeClip({ ...clip, end: clip.start }, 60), null);
    assert.equal(decodeClip(null, 60), null);
    assert.equal(decodeClip({ from: "0" }, 60), null);
  });

  test("says which lines belong to it; no clip means every line", () => {
    const clip = { from: 4, to: 9, start: 20, end: 45 };
    assert.equal(inClip(clip, 3), false);
    assert.equal(inClip(clip, 4), true);
    assert.equal(inClip(clip, 8), true);
    assert.equal(inClip(clip, 9), false);
    assert.equal(inClip(null, 99), true);
  });
});

describe("a player held to a clip", () => {
  const bounds = { start: 20, end: 45 };

  test("stops once, on the way through the end", () => {
    assert.equal(crossedEnd(44.8, 45.05, bounds), true);
    assert.equal(crossedEnd(44.2, 44.8, bounds), false);
  });

  test("does not hold back somebody who went past it on purpose", () => {
    assert.equal(crossedEnd(45.05, 45.3, bounds), false);
    assert.equal(crossedEnd(120, 120.25, bounds), false);
  });

  test("without bounds nothing stops", () => {
    assert.equal(crossedEnd(44.8, 45.05, null), false);
  });
});
