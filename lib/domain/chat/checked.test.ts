import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkClaim } from "./checked.ts";

const bare = { dialect: "", suggestions: [] };

test("a reply the detector read nothing of makes no claim", () => {
  assert.equal(checkClaim(bare), "none");
  // decodeAnswer reads a missing verdict as clean: with no dialect line that is still nothing read.
  assert.equal(checkClaim({ ...bare, dialectClean: true }), "none");
  assert.equal(checkClaim({ ...bare, suggestions: [{ label: "x", english: "", text: "Their line", variety: "bridge", clean: true, flags: [] }] }), "none");
});

test("a Standard German question with clean suggested replies makes no claim", () => {
  // «Was heißt "Kommst du auch vorbei?"» → text in German, replies «Ja, ich chum au.» / «Ja, ich bi au do.» (QA, 2026-12-02)
  const suggestions = [
    { label: "a", english: "", text: "Ja, ich chum au.", clean: true, flags: [] },
    { label: "b", english: "", text: "Ja, ich bi au do.", clean: true, flags: [] },
  ];
  assert.equal(checkClaim({ dialect: "", dialectClean: true, suggestions }), "none");
});

test("a dialect line that passed, or an explanation in the variety that passed, is a claim of clean", () => {
  assert.equal(checkClaim({ ...bare, dialect: "Ja, chume gern.", dialectClean: true }), "clean");
  assert.equal(checkClaim({ ...bare, textClean: true }), "clean");
});

test("anything flagged wins over what passed", () => {
  assert.equal(checkClaim({ dialect: "Ja.", dialectClean: false, suggestions: [] }), "flagged");
  assert.equal(checkClaim({ dialect: "Ja.", dialectClean: true, suggestions: [{ label: "x", english: "", text: "Nei", clean: false, flags: ["x"] }] }), "flagged");
});

test("the answer view prints the claim only through checkClaim", () => {
  const view = readFileSync(new URL("../../../app/[locale]/_components/chat/answer-view.tsx", import.meta.url), "utf8");
  assert.match(view, /checkClaim\(a\)/);
  assert.doesNotMatch(view, /allClean \? t\.checkedNote/);
});
