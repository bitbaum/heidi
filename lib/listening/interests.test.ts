import { test } from "node:test";
import assert from "node:assert/strict";
import { hasFeed } from "./feed.ts";
import { suggestable } from "./flow.ts";
import { INTERESTS, INTEREST_TOPICS, decodeInterests, forYou, interestsOf, toggleInterest, type Suggestable } from "./interests.ts";
import { LISTENING_SOURCES } from "./sources.ts";
import { getDictionary } from "../i18n/index.ts";
import { LOCALES } from "../i18n/locales.ts";
import { VARIETY } from "../variety/active.ts";

test("every row of the register answers to at least one interest", () => {
  for (const source of LISTENING_SOURCES) {
    assert.ok(interestsOf(source).length > 0, `${source.id} (${source.topics.join(", ")}) belongs to no interest`);
  }
});

test("every interest that names topics has rows behind it, and one of them can be followed", () => {
  // The five with no topics (food, family, work, nature, games) lead to a word
  // field instead; `lib/domain/interests/fields.test.ts` holds them to one.
  for (const interest of INTERESTS.filter((i) => INTEREST_TOPICS[i].length > 0)) {
    const rows = LISTENING_SOURCES.filter((s) => interestsOf(s).includes(interest));
    assert.ok(rows.length > 0, `«${interest}» is offered and no row is about it`);
    assert.ok(rows.some(hasFeed), `«${interest}» has no podcast or channel to follow`);
  }
});

test("a topic belongs to exactly one interest", () => {
  const all = Object.values(INTEREST_TOPICS).flat();
  assert.equal(new Set(all).size, all.length, "a topic is listed under two interests");
  const used = new Set(LISTENING_SOURCES.flatMap((s) => s.topics));
  for (const topic of used) assert.ok(all.includes(topic), `topic ${topic} is in the register and under no interest`);
});

test("every interest has a name in every language", () => {
  for (const locale of LOCALES) {
    const options = getDictionary(locale).profile.interests.options;
    for (const interest of INTERESTS) assert.ok(options[interest], `${locale} has no name for ${interest}`);
  }
});

test("a stored list keeps known values only, once each, in the offered order", () => {
  assert.deepEqual(decodeInterests(["sport", "politics", "sport", "chess", 4]), ["politics", "sport"]);
  assert.deepEqual(decodeInterests([]), []);
  assert.equal(decodeInterests("sport"), undefined);
  assert.equal(decodeInterests(undefined), undefined);
});

test("a tap adds an interest and a second tap takes it out", () => {
  assert.deepEqual(toggleInterest([], "sport"), ["sport"]);
  assert.deepEqual(toggleInterest(["sport"], "politics"), ["politics", "sport"]);
  assert.deepEqual(toggleInterest(["politics", "sport"], "sport"), ["politics"]);
});

const row = (id: string, interests: Suggestable["interests"], over: Partial<Suggestable> = {}): Suggestable => ({
  id,
  interests,
  scope: "gist",
  standard: false,
  ...over,
});

test("nothing chosen: nothing suggested", () => {
  assert.deepEqual(forYou([], [row("a", ["sport"])]), []);
});

test("each chosen interest gets a row before any gets a second", () => {
  const candidates = [row("p1", ["politics"]), row("p2", ["politics"]), row("p3", ["politics"]), row("s1", ["sport"])];
  assert.deepEqual(
    forYou(["sport", "politics"], candidates).map((s) => [s.id, s.because]),
    [
      ["p1", "politics"],
      ["s1", "sport"],
      ["p2", "politics"],
    ],
  );
});

test("a row is suggested once, for the first interest that takes it", () => {
  const picked = forYou(["politics", "everyday"], [row("both", ["politics", "everyday"]), row("e", ["everyday"])]);
  assert.deepEqual(
    picked.map((s) => [s.id, s.because]),
    [
      ["both", "politics"],
      ["e", "everyday"],
    ],
  );
});

test("one Standard German row at most while dialect is left, and it carries its scope", () => {
  const candidates = [
    row("std1", ["politics"], { scope: "full", standard: true }),
    row("std2", ["culture"], { scope: "full", standard: true }),
    row("d1", ["politics"]),
    row("d2", ["culture"]),
  ];
  assert.deepEqual(forYou(["politics", "culture"], candidates), [
    { id: "std1", because: "politics", scope: "full" },
    { id: "d2", because: "culture", scope: "gist" },
    { id: "d1", because: "politics", scope: "gist" },
  ]);
});

test("when only Standard German is left for a choice, it is still offered", () => {
  const candidates = [row("std1", ["science"], { standard: true, scope: "full" }), row("std2", ["science"], { standard: true, scope: "full" })];
  assert.deepEqual(
    forYou(["science"], candidates).map((s) => s.id),
    ["std1", "std2"],
  );
});

test("the register, ranked: trusted text first, then dialect, and only rows with a feed that plays anywhere", () => {
  const ranked = suggestable(VARIETY);
  assert.ok(ranked.length > 0);
  const byId = new Map(LISTENING_SOURCES.map((s) => [s.id, s]));
  for (const candidate of ranked) {
    const source = byId.get(candidate.id)!;
    assert.ok(hasFeed(source), `${candidate.id} cannot be followed`);
    assert.equal(source.reach, "open", `${candidate.id} does not play outside Switzerland`);
    assert.equal(candidate.standard, source.spoken === "standard");
  }
  const scopes = ranked.map((c) => c.scope);
  assert.deepEqual(scopes, [...scopes].sort(), "a gist row is ranked before a full one");
  // Machine text of dialect is never called trustworthy.
  for (const candidate of ranked) {
    const source = byId.get(candidate.id)!;
    if (source.subtitles !== "standard" && source.spoken !== "standard") assert.equal(candidate.scope, "gist", candidate.id);
  }
});

test("a learner who chose sport and politics is shown both", () => {
  const picked = forYou(["sport", "politics"], suggestable(VARIETY));
  assert.equal(picked.length, 3);
  assert.ok(picked.some((s) => s.because === "sport"));
  assert.ok(picked.some((s) => s.because === "politics"));
});
