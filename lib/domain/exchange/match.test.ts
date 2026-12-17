import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { VARIETY_LANG, parseLearned, parseSpoken } from "./languages.ts";
import { exchangeOf, partnersFor, type ExchangeCandidate } from "./match.ts";

describe("the language-exchange match", () => {
  const me = { speaks: parseSpoken([{ lang: "en", level: "native" }]), learns: parseLearned([{ lang: VARIETY_LANG, level: 1 }]) };
  const c = (publicId: string, speaks: unknown, learns: unknown): ExchangeCandidate => ({
    publicId,
    handle: publicId,
    avatar: "🦊",
    city: null,
    speaks: parseSpoken(speaks),
    learns: parseLearned(learns),
  });

  test("mutual: they speak what I learn and learn what I speak", () => {
    const them = c("aaaaaaaaaaaa", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "en", level: 2 }]);
    assert.deepEqual(exchangeOf(me, them), { gives: [VARIETY_LANG], gets: ["en"], mutual: true });
  });

  test("mutual first, then one-way help, then they learn mine; nobody with nothing either way", () => {
    const list = [
      c("dddddddddddd", [{ lang: "fr", level: "native" }], [{ lang: "it", level: 1 }]),
      c("cccccccccccc", [{ lang: "ru", level: "native" }], [{ lang: "en", level: 1 }]),
      c("bbbbbbbbbbbb", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "de", level: 1 }]),
      c("aaaaaaaaaaaa", [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "en", level: 2 }]),
    ];
    const out = partnersFor(me, list);
    assert.deepEqual(out.map((p) => p.publicId), ["aaaaaaaaaaaa", "bbbbbbbbbbbb", "cccccccccccc"]);
    assert.deepEqual(out.map((p) => p.mutual), [true, false, false]);
  });

  test("deterministic: the same input gives the same order, ties by public id", () => {
    const list = ["zzzzzzzzzzzz", "mmmmmmmmmmmm", "aaaaaaaaaaaa"].map((id) => c(id, [{ lang: VARIETY_LANG, level: "native" }], [{ lang: "en", level: 1 }]));
    assert.deepEqual(partnersFor(me, list).map((p) => p.publicId), ["aaaaaaaaaaaa", "mmmmmmmmmmmm", "zzzzzzzzzzzz"]);
    assert.deepEqual(partnersFor(me, [...list].reverse()), partnersFor(me, list));
  });

  test("only known languages, each once, at most four", () => {
    assert.deepEqual(parseSpoken([{ lang: "xx" }, { lang: "de" }, { lang: "de" }, { lang: "fr", level: "native" }]), [
      { lang: "de", level: "fluent" },
      { lang: "fr", level: "native" },
    ]);
    assert.equal(parseLearned(["de", "fr", "it", "rm", "en", "ru"].map((lang) => ({ lang, level: 2 }))).length, 4);
  });
});
