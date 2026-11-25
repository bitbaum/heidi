import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { QUESTION_SET_VERSION, copyFault, decodeQuestionSet, fuller, parseQuestions, questionsPrompt, withoutCopies } from "./questions.ts";
import { acceptedLanguages, allowAutomatic, questionLanguage } from "./accepted.ts";
import { VARIETY } from "../variety/active.ts";
import { DEFAULT_COURSE } from "../course/registry.ts";
import { ZURICH_GERMAN } from "../variety/packs/gsw-zh.ts";
import { UKRAINIAN } from "../variety/packs/uk.ts";

const PACKS = [ZURICH_GERMAN, UKRAINIAN];

const LINES = [
  { start: 0, end: 2, text: "Guten Morgen." },
  { start: 2, end: 5, text: "Heute testen wir Orangensaft aus dem Kühlregal." },
  { start: 5, end: 9, text: "Er kostet doppelt so viel wie der ungekühlte." },
  { start: 9, end: 12, text: "Lohnt sich das?" },
];

const q = (prompt: string, answer = 0, evidence: number[] = [1]) => ({
  prompt,
  options: ["Saft", "Milch", "Wasser"],
  answer,
  evidence,
});

const CONTEXT = { lineCount: LINES.length, linesUsed: LINES.length, truncated: false, model: "test", scope: "full", variety: "xx" } as const;
const FULL = { scope: "full", variety: "xx" } as const;
const GIST = { scope: "gist", variety: "xx" } as const;

describe("the request", () => {
  test("numbers the lines and names the bridge, never a language of its own", () => {
    const { system, user } = questionsPrompt({ title: "Saft", lines: LINES, askIn: "Bridgish" });
    assert.ok(system.includes("Write every prompt and every option in Bridgish."));
    assert.ok(user.includes("1: Heute testen wir Orangensaft aus dem Kühlregal."));
    assert.ok(user.startsWith("Title: Saft"));
    for (const word of ["German", "Deutsch", "Swiss", "Zurich", "English"]) {
      assert.ok(!system.includes(word), `the prompt names ${word}`);
    }
  });

  test("the pack says which languages a caption track may be in and which the questions are asked in", () => {
    const accepted = acceptedLanguages(VARIETY);
    assert.equal(accepted[0], VARIETY.tag, "the target variety itself first");
    assert.ok(accepted.length >= 2, "and at least one bridge");
    assert.ok(!accepted.some((t) => VARIETY.bridges.find((b) => b.tag === t)?.relation === "gloss"), "a gloss language is not a transcript");
    assert.equal(questionLanguage(VARIETY), VARIETY.bridges.find((b) => b.relation === "sibling")?.name);
    for (const pack of PACKS) {
      assert.ok(questionLanguage(pack).length > 0);
      assert.equal(typeof allowAutomatic(pack), "boolean");
    }
  });
});

describe("what the model sent back", () => {
  test("a well-formed set is kept, fenced or not", () => {
    const raw = "```json\n" + JSON.stringify({ gist: q("Worum geht es?", 0, []), detail: [q("A"), q("B", 1, [2]), q("C", 2, [3])] }) + "\n```";
    const set = parseQuestions(raw, CONTEXT);
    assert.ok(set);
    assert.equal(set.detail.length, 3);
    assert.deepEqual(set.gist.evidence, []);
    assert.deepEqual(set.detail[1].evidence, [2]);
    assert.equal(set.model, "test");
  });

  test("a detail question that cites no real line is dropped, and too few left is no set", () => {
    const raw = JSON.stringify({ gist: q("G"), detail: [q("A", 0, [99]), q("B"), q("C")] });
    assert.equal(parseQuestions(raw, CONTEXT), null);
    const ok = JSON.stringify({ gist: q("G"), detail: [q("A", 0, [99, 1]), q("B"), q("C")] });
    assert.equal(parseQuestions(ok, CONTEXT)?.detail[0].evidence.length, 1, "the bad citation goes, the good one stays");
  });

  test("an answer outside the options, duplicate options or two options are refused", () => {
    const bad = (detail: unknown) => parseQuestions(JSON.stringify({ gist: q("G"), detail }), CONTEXT);
    assert.equal(bad([q("A", 3), q("B"), q("C")]), null);
    assert.equal(bad([{ ...q("A"), options: ["x", "X", "y"] }, q("B"), q("C")]), null);
    assert.equal(bad([{ ...q("A"), options: ["x", "y"] }, q("B"), q("C")]), null);
    assert.equal(parseQuestions("no json here", CONTEXT), null);
    assert.equal(parseQuestions(JSON.stringify({ detail: [q("A"), q("B"), q("C")] }), CONTEXT), null, "no gist, no set");
  });

  test("more than five detail questions are cut, an answer given as a string is read", () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ ...q(`Q${i}`), answer: "1" }));
    const set = parseQuestions(JSON.stringify({ gist: q("G"), detail: many }), CONTEXT);
    assert.equal(set?.detail.length, 5);
    assert.equal(set?.detail[0].answer, 1);
  });

  test("the stored shape round-trips and rejects a stranger", () => {
    const set = parseQuestions(JSON.stringify({ gist: q("G"), detail: [q("A"), q("B"), q("C")] }), CONTEXT);
    assert.deepEqual(decodeQuestionSet(set, LINES.length, FULL), set);
    assert.equal(decodeQuestionSet({ gist: q("G") }, LINES.length, FULL), null);
    assert.equal(decodeQuestionSet(null, LINES.length, FULL), null);
  });
});

describe("machine text of speech the recogniser does not return faithfully", () => {
  const raw = JSON.stringify({ gist: q("Worum geht es?", 0, [1]), detail: [q("A"), q("B"), q("C")] });

  test("the request asks for the one question and no detail questions", () => {
    const { system } = questionsPrompt({ title: "Saft", lines: LINES, askIn: "Bridgish", scope: "gist" });
    assert.ok(system.includes("Write ONLY that one question."));
    assert.ok(!system.includes('"detail"'), "the answer shape has no detail list");
    assert.ok(questionsPrompt({ title: "Saft", lines: LINES, askIn: "Bridgish" }).system.includes('"detail"'));
  });

  test("detail questions the model writes anyway are not kept, and the gist cites no line", () => {
    const set = parseQuestions(raw, { ...CONTEXT, scope: "gist" });
    assert.ok(set);
    assert.equal(set.scope, "gist");
    assert.deepEqual(set.detail, []);
    assert.deepEqual(set.gist.evidence, []);
  });

  test("a set of just the gist question is a set under this scope, and no set under the full one", () => {
    const only = JSON.stringify({ gist: q("Worum geht es?", 0, []) });
    assert.ok(parseQuestions(only, { ...CONTEXT, scope: "gist" }));
    assert.equal(parseQuestions(only, CONTEXT), null);
  });

  test("a set carries its version, its scope and the variety it was written for", () => {
    const set = parseQuestions(raw, CONTEXT);
    assert.equal(set?.version, QUESTION_SET_VERSION);
    assert.equal(set?.version, 2);
    assert.equal(set?.scope, "full");
    assert.equal(set?.variety, "xx");
  });
});

describe("what was stored before", () => {
  const stored = parseQuestions(JSON.stringify({ gist: q("G", 0, []), detail: [q("A"), q("B"), q("C")] }), CONTEXT);

  test("a set from before the version existed is not a set: it is written again on the next open", () => {
    const { version: _version, scope: _scope, variety: _variety, ...old } = stored!;
    void [_version, _scope, _variety];
    assert.equal(decodeQuestionSet(old, LINES.length, FULL), null);
    assert.equal(decodeQuestionSet({ ...stored, version: 1 }, LINES.length, FULL), null);
  });

  test("a full set is not shown where the policy now allows only the gist, nor the other way round", () => {
    assert.equal(decodeQuestionSet(stored, LINES.length, GIST), null);
    const gist = parseQuestions(JSON.stringify({ gist: q("G", 0, []) }), { ...CONTEXT, scope: "gist" });
    assert.deepEqual(decodeQuestionSet(gist, LINES.length, GIST), gist);
    assert.equal(decodeQuestionSet(gist, LINES.length, FULL), null);
    assert.equal(decodeQuestionSet(gist, LINES.length, { scope: "none", variety: "xx" }), null);
  });

  test("a set written for another variety is not this one's", () => {
    assert.equal(decodeQuestionSet(stored, LINES.length, { scope: "full", variety: "yy" }), null);
  });

  test("a set stored under the pack's tag is the course's set: it is not written again for a rename", () => {
    const tagged = { ...stored!, variety: DEFAULT_COURSE.pack };
    const read = decodeQuestionSet(tagged, LINES.length, { scope: "full", variety: DEFAULT_COURSE.id });
    assert.equal(read?.variety, DEFAULT_COURSE.id);
    assert.equal(read?.detail.length, stored!.detail.length);
    assert.equal(decodeQuestionSet({ ...stored!, variety: DEFAULT_COURSE.id }, LINES.length, { scope: "full", variety: DEFAULT_COURSE.id })?.variety, DEFAULT_COURSE.id);
  });

  test("a stored gist set never yields detail questions, whatever the row holds", () => {
    const forged = { ...stored, scope: "gist" };
    assert.deepEqual(decodeQuestionSet(forged, LINES.length, GIST)?.detail, []);
  });
});

describe("a question may not give itself away by its wording", () => {
  const SAID = [
    { start: 0, end: 4, text: "Der Zug nach Bern fährt heute von Gleis sieben." },
    { start: 4, end: 8, text: "Wegen einer Störung hat er zwanzig Minuten Verspätung." },
    { start: 8, end: 12, text: "Reisende nach Basel steigen bitte in Olten um." },
    { start: 12, end: 16, text: "Wir danken für Ihr Verständnis." },
  ];
  const ask = (options: string[], answer = 0, evidence = [1]) => ({ prompt: "Was ist los?", options, answer, evidence });

  test("a right option that repeats four words of its evidence line is a copy", () => {
    assert.equal(copyFault(ask(["Wegen einer Störung hat er Verspätung", "Er fällt aus", "Er ist pünktlich"]), SAID), "answer-copies-evidence");
    assert.equal(copyFault(ask(["WEGEN einer Störung, hat er Verspätung!", "Er fällt aus", "Er ist pünktlich"]), SAID), "answer-copies-evidence", "case and punctuation do not hide a copy");
  });

  test("three shared words are a paraphrase, not a copy", () => {
    assert.equal(copyFault(ask(["Der Zug hat zwanzig Minuten Verspätung", "Er fällt aus", "Er ist pünktlich"]), SAID), null);
    assert.equal(copyFault(ask(["Der Zug kommt später", "Er fällt aus", "Er ist pünktlich"]), SAID), null);
  });

  test("the run is looked for in the evidence line, not in the whole transcript", () => {
    assert.equal(copyFault(ask(["Reisende nach Basel steigen um", "Er fällt aus", "Er ist pünktlich"], 0, [1]), SAID), null);
  });

  test("a wrong option that was said word for word is refused", () => {
    assert.equal(copyFault(ask(["Der Zug kommt später", "Gleis sieben", "Er ist pünktlich"]), SAID), "distractor-in-transcript");
    assert.equal(copyFault(ask(["Der Zug kommt später", "in olten", "Er ist pünktlich"]), SAID), "distractor-in-transcript");
    assert.equal(copyFault(ask(["Der Zug kommt später", "Olt", "Er ist pünktlich"]), SAID), null, "part of a word is not the word");
  });

  test("with a clip, only what is heard counts as said", () => {
    const clip = { from: 0, to: 2, start: 0, end: 8 };
    assert.equal(copyFault(ask(["Der Zug kommt später", "in Olten", "Er ist pünktlich"]), SAID, clip), null);
    assert.equal(copyFault(ask(["Der Zug kommt später", "Gleis sieben", "Er ist pünktlich"]), SAID, clip), "distractor-in-transcript");
  });

  const good = ask(["Der Zug kommt später", "Er fällt aus", "Er ist pünktlich"]);
  const copy = ask(["Wegen einer Störung hat er Verspätung", "Er fällt aus", "Er ist pünktlich"]);
  const set = (detail: unknown[], gist: unknown = { ...good, evidence: [] }) =>
    parseQuestions(JSON.stringify({ gist, detail }), { ...CONTEXT, lineCount: SAID.length })!;

  test("a faulty detail question is dropped and counted, the rest stay", () => {
    const { set: left, dropped } = withoutCopies(set([good, copy, good]), SAID);
    assert.equal(dropped, 1);
    assert.equal(left?.detail.length, 2);
    assert.deepEqual(withoutCopies(set([good, good, good]), SAID).dropped, 0);
  });

  test("a faulty gist question leaves no set, and neither does a full set with nothing left", () => {
    assert.equal(withoutCopies(set([good, good, good], { ...copy, evidence: [1] }), SAID).set, null);
    const none = withoutCopies(set([copy, copy, copy]), SAID);
    assert.equal(none.set, null);
    assert.equal(none.dropped, 3);
  });

  test("of two attempts the one that asks more is kept, and a set of one detail question still decodes", () => {
    const two = withoutCopies(set([good, copy, good]), SAID).set;
    const one = withoutCopies(set([copy, copy, good]), SAID).set;
    assert.equal(fuller(one, two), two);
    assert.equal(fuller(two, one), two);
    assert.equal(fuller(null, one), one);
    assert.equal(fuller(null, null), null);
    assert.equal(decodeQuestionSet(one, SAID.length, FULL)?.detail.length, 1);
  });
});

describe("a set about a clip", () => {
  const MANY = Array.from({ length: 12 }, (_, i) => ({ start: i * 5, end: i * 5 + 5, text: `Zeile ${i} sagt etwas.` }));
  const clip = { from: 4, to: 9, start: 20, end: 45 };

  test("the model reads the clip only, under the transcript's own line numbers", () => {
    const { user, linesUsed, truncated } = questionsPrompt({ title: "T", lines: MANY, askIn: "Bridgish", clip });
    assert.ok(user.includes("4: Zeile 4 sagt etwas."));
    assert.ok(user.includes("8: Zeile 8 sagt etwas."));
    assert.ok(!user.includes("Zeile 3 ") && !user.includes("Zeile 9 "));
    assert.equal(linesUsed, 5);
    assert.equal(truncated, true);
  });

  test("evidence outside the clip is not evidence", () => {
    const raw = JSON.stringify({ gist: q("G", 0, []), detail: [q("A", 0, [2, 5]), q("B", 0, [6]), q("C", 0, [8]), q("D", 0, [10])] });
    const made = parseQuestions(raw, { ...CONTEXT, lineCount: MANY.length, clip });
    assert.deepEqual(made?.detail.map((d) => d.evidence), [[5], [6], [8]]);
    assert.deepEqual(made?.clip, clip);
  });

  test("the clip is stored with the set; a set from before clips is written again", () => {
    const raw = JSON.stringify({ gist: q("G", 0, []), detail: [q("A", 0, [5]), q("B", 0, [6]), q("C", 0, [8])] });
    const made = parseQuestions(raw, { ...CONTEXT, lineCount: MANY.length, clip })!;
    assert.deepEqual(decodeQuestionSet(made, MANY.length, FULL), made);
    const { clip: _clip, ...before } = made;
    void _clip;
    assert.equal(decodeQuestionSet(before, MANY.length, FULL), null);
    assert.equal(decodeQuestionSet({ ...made, clip: { ...clip, to: 99 } }, MANY.length, FULL), null);
  });
});
