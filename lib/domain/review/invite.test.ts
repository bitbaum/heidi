import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { invitation, viaCode } from "./invite.ts";
import { LOCALES } from "../../i18n/locales.ts";
import { getDictionary } from "../../i18n/index.ts";

describe("an invitation to check lines", () => {
  test("the code keeps only what is safe to store beside answers", () => {
    assert.equal(viaCode("Pflege Heim Zürich!"), "pflege-heim-zurich");
    assert.equal(viaCode("   "), "link");
    assert.equal(viaCode("a".repeat(50)).length, 32);
  });

  test("the link carries the language, the code and the topic", () => {
    const made = invitation({ site: "https://example.ch/", locale: "fr", via: "Amis", topic: "care", template: "x {topic} {url}", topicLine: " T: {topic}.", topicName: "Soins" });
    assert.equal(made.url, "https://example.ch/fr/situations/review?via=amis&topic=care");
    assert.equal(made.text, `x  T: Soins. ${made.url}`);
  });

  test("without a topic the message says none", () => {
    const made = invitation({ site: "https://example.ch", locale: "de", via: "freunde", template: "a{topic}\n{url}", topicLine: " Thema: {topic}." });
    assert.equal(made.text, `a\n${made.url}`);
  });

  test("every interface language has a message with a place for the link and the topic, and no unmeasured time", () => {
    for (const locale of LOCALES) {
      const t = getDictionary(locale).nativeReview;
      assert.ok(t.invitation.includes("{url}"), `${locale}: no link`);
      assert.ok(t.invitation.includes("{topic}") && t.topicLine.includes("{topic}"), `${locale}: no topic`);
      assert.ok(!/\{[a-zA-Z]*[vV]ariety[a-zA-Z]*\}/.test(t.invitation), `${locale}: the course name was not filled`);
      assert.ok(!/minute|minut|минут/i.test(t.invitation), `${locale}: promises a time nobody measured`);
    }
  });
});
