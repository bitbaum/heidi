import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { interfaceSentences, nextRound, readUiReview, referenceLocale, sentencesOf, ROUND } from "./interface.ts";
import { invitation } from "./invite.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { getDictionary } from "../../i18n/index.ts";

describe("Heidi's own wording, checked by people who speak it", () => {
  test("a sentence is a string leaf with letters, keyed by its path; functions are left out", () => {
    const got = sentencesOf({ a: "Hello there", b: { c: ["One", "x", "Two words"] }, d: () => "code", e: "42" });
    assert.deepEqual(got, [
      { key: "a", text: "Hello there" },
      { key: "b.c[0]", text: "One" },
      { key: "b.c[2]", text: "Two words" },
    ]);
  });

  test("every interface language has sentences to read, and every page string of the review is among them", () => {
    for (const locale of LOCALES) {
      const { list, byKey } = interfaceSentences(locale);
      assert.ok(list.length > 1000, `${locale}: only ${list.length}`);
      assert.ok(byKey.has("interfaceReview.title"), locale);
    }
  });

  test("a round asks the least-answered first, in dictionary order", () => {
    const s = ["a", "b", "c", "d"].map((key) => ({ key, text: key }));
    assert.deepEqual(nextRound(s, new Map([["a", 2], ["c", 1]]), 2).map((x) => x.key), ["b", "d"]);
    assert.equal(nextRound(interfaceSentences("rm").list, new Map()).length, ROUND);
  });

  test("only a sentence that exists in that language is accepted, and the stored wording is the server's", () => {
    const key = "interfaceReview.title";
    const read = readUiReview({ locale: "rm", key, verdict: "other", suggestion: "  a   b ", via: "pflege" });
    assert.deepEqual(read, { locale: "rm", key, verdict: "other", suggestion: "a b", via: "pflege", shown: getDictionary("rm").interfaceReview.title });
    assert.equal(readUiReview({ locale: "rm", key: "no.such.key", verdict: "ok" }), null);
    assert.equal(readUiReview({ locale: "xx", key, verdict: "ok" }), null);
    assert.equal(readUiReview({ locale: "rm", key, verdict: "maybe" }), null);
    assert.equal(readUiReview({ locale: "rm", key, verdict: "ok", suggestion: "dropped" })?.suggestion, undefined);
  });

  test("German readers are shown English as meant; everyone else German", () => {
    assert.equal(referenceLocale("de"), "en");
    assert.equal(referenceLocale("rm"), "de");
  });

  test("an interface invitation links to the interface page and carries no topic", () => {
    const made = invitation({ site: "https://x.ch", kind: "interface", locale: "rm", via: "chur", topic: "care", template: "{topic}{url}", topicLine: "T {topic}", topicName: "Care" });
    assert.equal(made.url, "https://x.ch/rm/review/interface?via=chur");
    assert.equal(made.text, made.url);
  });

  test("every language's interface invitation has a link and promises no time", () => {
    for (const locale of LOCALES) {
      const text = getDictionary(locale).interfaceReview.invitation;
      assert.ok(text.includes("{url}"), locale);
      assert.ok(!/minute|minut|минут/i.test(text), locale);
    }
  });
});
