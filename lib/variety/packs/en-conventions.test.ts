import { test } from "node:test";
import assert from "node:assert/strict";
import { check } from "../check.ts";
import { spellingOf } from "../pack.ts";
import { conventionQuestions } from "../../domain/practice/kinds/convention.ts";
import { inOwnStandard, matchingTypedAnswer, selfVerdict, typedVerdict } from "../../domain/practice/compare.ts";
import { situationsFor } from "../../situations/active.ts";
import { EN_CONVENTIONS, EN_SOURCES } from "./en-conventions.ts";
import { ENGLISH } from "./en.ts";

/** The English course is American, and a British answer is right (the owner, 2026-12-31). */
const SPELLING = spellingOf(ENGLISH);
const BRITISH: readonly (readonly [british: string, american: string])[] = [
  ["organise", "organize"], ["organisation", "organization"], ["prioritising", "prioritizing"], ["recognised", "recognized"], ["analyse", "analyze"],
  ["colour", "color"], ["favourite", "favorite"], ["neighbours", "neighbors"], ["behaviour", "behavior"],
  ["centre", "center"], ["kilometres", "kilometers"], ["centred", "centered"], ["travelled", "traveled"], ["cancelling", "canceling"],
  ["fulfil", "fulfill"], ["enrolment", "enrollment"], ["practise", "practice"], ["practising", "practicing"], ["licence", "license"],
  ["programme", "program"], ["cheque", "check"], ["grey", "gray"], ["learnt", "learned"],
];
const flagged = (text: string) => !check(text, ENGLISH, "dispreferred").ok;
const words = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];

test("every convention's right forms pass, and each quotes a listed source in under fifteen words", () => {
  for (const c of EN_CONVENTIONS) {
    for (const right of c.right) assert.equal(flagged(right), false, `${c.id}: «${right}»`);
    assert.ok(c.source in EN_SOURCES, c.id);
    assert.ok(c.quote.length > 20 && c.quote.split(/\s+/).length < 15, c.id);
  }
});

test("neither the American nor the British way is a tip", () => {
  for (const ok of ["Dear Mr. Khan", "Dear Mr Khan", "Dr Moser", "at 4:30 p.m.", "at 4.30pm", "at 16:30", "March 12, 2026", "12 March 2026", "I travelled to the centre."]) assert.equal(flagged(ok), false, ok);
  for (const tip of ["3'000 people", "«Hello»", "at 16.30 o'clock"]) assert.equal(flagged(tip), true, tip);
});

test("no writing question marks a British form wrong", () => {
  const items = conventionQuestions(ENGLISH);
  assert.ok(items.length >= 4, `${items.length} questions`);
  const british = /^(?:Dear )?(?:Mr|Mrs|Ms|Dr) |\d\.\d{2} ?[ap]\.?m|^\d{1,2} \p{L}+ \d{4}$/u;
  for (const item of items) {
    for (const [i, option] of item.options.entries()) if (i !== item.answer) assert.doesNotMatch(option, british, item.id);
  }
});

test("a British spelling is the same word as the course's own; a wrong one is not", () => {
  for (const [british, american] of BRITISH) assert.equal(inOwnStandard(british, SPELLING), american);
  for (const same of ["exercise", "advise", "realist", "hour", "four", "called", "before", "there", "emphasis", "practice", "analysis"]) assert.equal(inOwnStandard(same, SPELLING), same);
  assert.equal(typedVerdict("I organise the travelling", "I organize the traveling.", SPELLING), "right");
  assert.equal(typedVerdict("I organice the traveling", "I organize the traveling.", SPELLING), "wrong");
  assert.equal(selfVerdict("Do you know Mr Keller?", "Do you know Mr. Keller?", SPELLING), "same");
  assert.equal(selfVerdict("I organise it", "I organize it.", SPELLING), "spelling");
});

test("British wording a learner may well type is accepted where a line changed", () => {
  const lines = situationsFor(ENGLISH).flatMap((d) => d.situations.flatMap((s) => s.phrases)).filter((p) => p.direction === "say");
  for (const typed of ["could we have the bill please", "Yes, but there's a lift behind the church.", "Yes, I have a booking for two nights. The name is Moser."]) {
    assert.ok(lines.some((p) => matchingTypedAnswer(typed, [p.target, ...(p.acceptedAnswers ?? [])], SPELLING)), typed);
  }
});

test("no line, word or drill of the course is spelled the British way", () => {
  const texts = [
    ...situationsFor(ENGLISH).flatMap((d) => d.situations.flatMap((s) => s.phrases.map((p) => p.target))),
    ...(ENGLISH.vocabulary ?? []).flatMap((v) => [v.target, v.example?.target ?? ""]),
    ...(ENGLISH.grammar ?? []).flatMap((t) => [...t.examples.map((e) => e.target), ...(t.drills ?? []).map((d) => d.target)]),
  ];
  assert.ok(texts.length > 300);
  for (const text of texts) {
    for (const word of words(text)) assert.equal(inOwnStandard(word, SPELLING), word, `«${text}»`);
    assert.doesNotMatch(text, /\b(?:Mr|Mrs|Ms|Dr)\b(?!\.)/u, text);
  }
});
