import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readContentReview, shownFor } from "./content.ts";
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
});
