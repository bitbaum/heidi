import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { audioFor, audioIndexOf, audioKey, audioUrl, fileOf, isAudioIndex, loadAudioIndex, resetAudioIndexes, type AudioIndex } from "./audio-files.ts";

const INDEX: AudioIndex = { voice: "fr_FR-siwis-medium", name: "SIWIS", files: { "Bonjour Madame.": "0123456789abcdef" } };
const answer = (body: unknown, ok = true) => () => Promise.resolve({ ok, json: () => Promise.resolve(body) });

beforeEach(() => resetAudioIndexes());

test("a file is keyed by the words said, not by how they were typed", () => {
  assert.equal(audioKey("  Bonjour\u00a0 Madame. \n"), "Bonjour Madame.");
  // A decomposed «é» finds the file rendered from the composed one.
  assert.equal(audioKey("Ce\u0301cile"), "Cécile");
  assert.equal(fileOf(INDEX, "Bonjour  Madame."), "0123456789abcdef");
  assert.equal(fileOf(INDEX, "Bonjour Monsieur."), null);
  // A key inherited from Object.prototype is not a file.
  assert.equal(fileOf(INDEX, "constructor"), null);
  assert.equal(fileOf(null, "Bonjour Madame."), null);
});

test("only a well-formed index is believed", () => {
  assert.equal(isAudioIndex(INDEX), true);
  assert.equal(isAudioIndex(null), false);
  assert.equal(isAudioIndex({ voice: "x", name: "y", files: { a: "../../etc/passwd" } }), false, "a file name is a hash, never a path");
  assert.equal(isAudioIndex({ voice: "x", files: {} }), false);
});

test("a course's file is played once its index has arrived", async () => {
  assert.equal(audioFor("fr-ch", "Bonjour Madame."), null, "before the index: the device's voice");
  const index = await loadAudioIndex("fr-ch", answer(INDEX), "/audio");
  assert.deepEqual(index, INDEX);
  assert.equal(audioFor("fr-ch", "Bonjour Madame."), "/audio/fr-ch/0123456789abcdef.m4a");
  assert.equal(audioUrl("fr-ch", "0123456789abcdef", "https://media.example"), "https://media.example/fr-ch/0123456789abcdef.m4a");
  // A line the index does not list falls back to the device's voice.
  assert.equal(audioFor("fr-ch", "Une ligne nouvelle."), null);
});

test("no index, a failed fetch or a bad body all mean the device's voice, and are asked for once", async () => {
  let asked = 0;
  const failing = () => {
    asked += 1;
    return Promise.reject(new Error("offline"));
  };
  assert.equal(await Promise.all([loadAudioIndex("rm", failing), loadAudioIndex("rm", failing)]).then(([a]) => a), null);
  assert.equal(await loadAudioIndex("rm", failing), null);
  assert.equal(asked, 1, "one request per course and page load, even while one is in flight");
  assert.equal(audioIndexOf("rm"), null);
  assert.equal(audioFor("rm", "Bun di!"), null);

  assert.equal(await loadAudioIndex("de-ch", answer({ nope: true })), null);
  assert.equal(await loadAudioIndex("it-ch", answer(INDEX, false)), null, "a 404 is no index");
});
