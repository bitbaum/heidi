import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readContentReview, readQuestionShown, shownFor } from "./content.ts";
import { playablePool, EVERYTHING } from "../play/subject.ts";
import { answerOf, optionLabels, promptLine } from "../play/questions.ts";
import { VARIETY } from "../../variety/active.ts";
import { GRID } from "../../dialects/grid-active.ts";

describe("«Not right?» about a word or a dialect form", () => {
  const word = VARIETY.vocabulary![0]!.target;
  const map = GRID!.atlas.words.find((m) => !/[-[]/.test(m.title))!;

  test("only a word of the course or a form of the atlas can be reported, and the stored text is the server's", () => {
    assert.equal(shownFor("word", word), word);
    assert.equal(shownFor("word", "no-such-word-xyz"), undefined);
    assert.ok(shownFor("atlas", `${map.id}:baerndueuetsch`)?.startsWith(map.title));
    assert.equal(shownFor("atlas", `${map.id}:liechtensteinerisch`), undefined, "Liechtenstein has no atlas form to report");
    assert.equal(shownFor("atlas", "9/999:baerndueuetsch"), undefined);
    assert.equal(shownFor("line", "x"), undefined);
    assert.ok(shownFor("lexicon", "li-stein")?.startsWith("Stein: "), "a Liechtenstein word can be reported");
    assert.equal(shownFor("lexicon", "li-no-such"), undefined);
  });

  test("a report keeps the reader's wording and origin, tidied, and drops them on «ok»", () => {
    const read = readContentReview({ kind: "word", key: word, verdict: "other", suggestion: "  so  sage mir ", origin: " Oberland ", via: "pflege" });
    assert.deepEqual(read, { kind: "word", key: word, verdict: "other", suggestion: "so sage mir", origin: "Oberland", via: "pflege", shown: word });
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "ok", suggestion: "x" })?.suggestion, undefined);
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "maybe" }), null);
    assert.equal(readContentReview({ kind: "other", key: word, verdict: "wrong" }), null);
  });

  test("a learner without an invitation is heard too", () => {
    assert.equal(readContentReview({ kind: "word", key: word, verdict: "wrong" })?.via, undefined);
  });

  test("«I don't agree» under a challenge question: the question and its right answer are the server's, the choice must be one of its answers", () => {
    const pool = playablePool(EVERYTHING);
    const item = pool.find((i) => i.kind !== "verify")!;
    const labels = optionLabels(item, { yes: "yes", no: "no" });
    const right = labels[answerOf(item)]!;
    const other = labels.find((l) => l !== right)!;
    const shown = shownFor("question", item.id)!;
    assert.deepEqual(readQuestionShown(shown), { question: promptLine(item), right });
    assert.equal(shownFor("question", "no-such-question"), undefined);

    const read = readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: other, suggestion: "  bi ois  seit mer s so ", shown: "forged" });
    assert.deepEqual(read, { kind: "question", key: item.id, verdict: "wrong", suggestion: `chose: ${other} · bi ois seit mer s so`, shown });
    // A choice that is not one of the question's answers is not stored as theirs.
    assert.equal(readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: "something I never saw" })?.suggestion, undefined);
    assert.equal(readContentReview({ kind: "question", key: item.id, verdict: "wrong", chose: "x", suggestion: "why" })?.suggestion, "why");
    assert.equal(readContentReview({ kind: "question", key: "no-such-question", verdict: "wrong" }), null);

    // A wrong answer from another set the challenge may have laid out counts as one of its answers.
    const alternativesOf = (i: (typeof pool)[number]): readonly (readonly string[])[] => ("alternatives" in i ? (i.alternatives ?? []) : []);
    const withAlternatives = pool.find((i) => alternativesOf(i).length > 0);
    if (withAlternatives) {
      const drawn = alternativesOf(withAlternatives)[0]![0]!;
      assert.equal(readContentReview({ kind: "question", key: withAlternatives.id, verdict: "wrong", chose: drawn })?.suggestion, `chose: ${drawn}`);
    }

    const yesNo = pool.find((i) => i.kind === "verify");
    if (yesNo) {
      assert.equal(readContentReview({ kind: "question", key: yesNo.id, verdict: "wrong", chose: "yes" })?.suggestion, "chose: yes");
      assert.ok(shownFor("question", yesNo.id)!.endsWith(yesNo.correct ? "→ yes" : "→ no"));
    }
  });
});
