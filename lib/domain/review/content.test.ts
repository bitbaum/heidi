import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readContentReview, readQuestionShown, shownFor } from "./content.ts";
import { playablePool, EVERYTHING } from "../play/subject.ts";
import { answerOf, optionLabels, promptLine } from "../play/questions.ts";
import { VARIETY } from "../../variety/active.ts";
import { GRID } from "../../dialects/grid-active.ts";
import { courseData } from "../../course/data.ts";
import { ACTIVE_COURSE } from "../../course/registry.ts";

describe("«Not right?» about a word or a dialect form", () => {
  const data = courseData(ACTIVE_COURSE.id);
  const word = VARIETY.vocabulary![0]!.target;
  const map = GRID!.atlas.words.find((m) => !/[-[]/.test(m.title))!;

  test("only a word of the course or a form of the atlas can be reported, and the stored text is the server's", () => {
    assert.equal(shownFor("word", word, data), word);
    assert.equal(shownFor("word", "no-such-word-xyz", data), undefined);
    assert.ok(shownFor("atlas", `${map.id}:baerndueuetsch`, data)?.startsWith(map.title));
    assert.equal(shownFor("atlas", `${map.id}:liechtensteinerisch`, data), undefined, "Liechtenstein has no atlas form to report");
    assert.equal(shownFor("atlas", "9/999:baerndueuetsch", data), undefined);
    assert.equal(shownFor("line", "x", data), undefined);
    assert.ok(shownFor("lexicon", "li-stein", data)?.startsWith("Stein: "), "a Liechtenstein word can be reported");
    assert.equal(shownFor("lexicon", "li-no-such", data), undefined);
  });

  test("a report keeps the reader's wording and origin, tidied, and drops them on «ok»", () => {
    const read = readContentReview({ kind: "word", key: word, verdict: "other", suggestion: "  so  sage mir ", origin: " Oberland ", via: "pflege" }, data);
    assert.deepEqual(read, { kind: "word", key: word, verdict: "other", suggestion: "so sage mir", origin: "Oberland", via: "pflege", shown: word });
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "ok", suggestion: "x" }, data)?.suggestion, undefined);
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "maybe" }, data), null);
    assert.equal(readContentReview({ kind: "other", key: word, verdict: "wrong" }, data), null);
  });

  test("a learner without an invitation is heard too", () => {
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "wrong" }, data)?.via, undefined);
  });

  test("«I don't agree» under a challenge question: the question and its right answer are the server's, the choice must be one of its answers", () => {
    const pool = playablePool(EVERYTHING, data);
    const item = pool.find((i) => i.kind !== "verify")!;
    const labels = optionLabels(item, { yes: "yes", no: "no" });
    const right = labels[answerOf(item)]!;
    const other = labels.find((l) => l !== right)!;
    const shown = shownFor("question", item.id, data)!;
    assert.deepEqual(readQuestionShown(shown), { question: promptLine(item), right });
    assert.equal(shownFor("question", "no-such-question", data), undefined);

    const read = readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: other, suggestion: "  bi ois  seit mer s so ", shown: "forged" }, data);
    assert.deepEqual(read, { kind: "question", key: item.id, verdict: "wrong", suggestion: `chose: ${other} · bi ois seit mer s so`, shown });
    // A choice that is not one of the question's answers is not stored as theirs.
    assert.equal(readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: "something I never saw" }, data)?.suggestion, undefined);
    assert.equal(readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: "x", suggestion: "why" }, data)?.suggestion, "why");
    assert.equal(readContentReview({ kind: "question", key: "no-such-question", verdict: "wrong" }, data), null);

    // A wrong answer from another set the challenge may have laid out counts as one of its answers.
    const alternativesOf = (i: (typeof pool)[number]): readonly (readonly string[])[] => ("alternatives" in i ? (i.alternatives ?? []) : []);
    const withAlternatives = pool.find((i) => alternativesOf(i).length > 0);
    if (withAlternatives) {
      const drawn = alternativesOf(withAlternatives)[0]![0]!;
      assert.equal(readContentReview({ kind: "question", key: withAlternatives.id, verdict: "wrong", chose: drawn }, data)?.suggestion, `chose: ${drawn}`);
    }

    const yesNo = pool.find((i) => i.kind === "verify");
    if (yesNo) {
      assert.equal(readContentReview({ kind: "question", key: yesNo.id, verdict: "wrong", chose: "yes" }, data)?.suggestion, "chose: yes");
      assert.ok(shownFor("question", yesNo.id, data)!.endsWith(yesNo.correct ? "→ yes" : "→ no"));
    }
  });
});

test("an exercise dispute keeps the written attempt and the course's actual answer", () => {
  const data = courseData("fr-ch");
  const item = data.bank.items.find((entry) => entry.kind === "translate");
  assert.ok(item?.kind === "translate");
  const report = readContentReview({
    kind: "question", key: item.id, verdict: "wrong", written: "  Un grand merci.  ", suggestion: "Same meaning",
  }, data);
  assert.equal(report?.suggestion, "wrote: Un grand merci. · Same meaning");
  assert.deepEqual(readQuestionShown(report!.shown), { question: item.prompt, right: item.answer });
});

test("every course generates a translation with a prompt-specific alternative", () => {
  for (const id of ["gsw-zh", "de-ch", "fr-ch", "en", "it-ch", "rm"]) {
    const { bank } = courseData(id);
    assert.ok(bank.items.some((item) => item.kind === "translate" && item.acceptedAnswers?.length), id);
  }
});

test("practice publishes synonym and antonym questions for every course", () => {
  for (const id of ["gsw-zh", "de-ch", "fr-ch", "en", "it-ch", "rm"]) {
    const { bank, pool } = courseData(id);
    const relations = bank.asked.filter((item) => item.kind === "meaning" && item.relation);
    assert.deepEqual(new Set(relations.map((item) => item.kind === "meaning" && item.relation)), new Set(["synonym", "antonym"]), id);
    for (const item of relations) {
      assert.equal(item.source.kind, "word");
      if (item.source.kind !== "word") continue;
      assert.ok(pool.sittingPool({ kind: "words", id: item.source.word }).includes(item), id);
      assert.ok(!pool.sittingPool({ kind: "all" }).includes(item), id);
    }
  }
});

test("a dispute on a grid saves its prompt and expected placements", () => {
  const data = courseData(ACTIVE_COURSE.id);
  const item = data.bank.items.find((entry) => entry.kind === "match");
  assert.ok(item?.kind === "match");
  const report = readContentReview({ kind: "question", key: item.id, verdict: "wrong", suggestion: "Same meaning" }, data);
  assert.ok(report);
  assert.equal(readQuestionShown(report.shown).question, item.targets.join(", "));
  assert.match(readQuestionShown(report.shown).right, / — /u);
});
