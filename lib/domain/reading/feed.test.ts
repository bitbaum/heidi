import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { forYou, interestsOfText, sharedInterests, type Fields } from "./feed.ts";
import { INTERESTS } from "../../listening/interests.ts";
import { decodeProfile, readingLevel, withHears, withInterests } from "../profile/profile.ts";

const NOW = new Date("2026-12-06T08:00:00Z");
const fields = Object.fromEntries(INTERESTS.map((i) => [i, { words: [] as string[] }])) as unknown as Record<string, { words: string[] }>;
fields.sport = { words: ["Match", "Goal", "Stadion"] };
fields.food = { words: ["Rösti", "Chäs", "Brot"] };
const FIELDS = fields as unknown as Fields;

describe("what a text is about", () => {
  test("is read from its words: two words of a field make it about that interest, one is chance", () => {
    assert.deepEqual(interestsOfText([{ target: "Im Stadion isch es Goal gfalle." }], FIELDS), ["sport"]);
    assert.deepEqual(interestsOfText([{ target: "S Goal isch schön gsi." }], FIELDS), []);
    assert.deepEqual(interestsOfText([{ target: "Rösti mit Chäs." }, { target: "Nach em Match." }], FIELDS), ["food"]);
  });

  test("a text written for an interest says so itself", () => {
    assert.deepEqual(interestsOfText([{ target: "Nüüt." }], FIELDS, ["nature"]), ["nature"]);
  });
});

describe("the feed: from the profile's interests and level", () => {
  const entries = [
    { id: "a", level: 1 as const, interests: [] },
    { id: "b", level: 3 as const, interests: ["sport" as const] },
    { id: "c", level: 2 as const, interests: ["food" as const] },
    { id: "d", level: 2 as const, interests: ["sport" as const, "food" as const] },
  ];

  test("the interests chosen in the profile come first, the level breaks ties", () => {
    const profile = decodeProfile(JSON.stringify(withHears(withInterests(null, ["sport"], NOW), "some", NOW)))!;
    const feed = forYou(entries, { interests: profile.interests!, level: readingLevel(profile.hears) });
    assert.deepEqual(
      feed.map((e) => e.id),
      ["d", "b", "c", "a"],
    );
  });

  test("more shared interests before fewer", () => {
    const feed = forYou(entries, { interests: ["sport", "food"], level: 2 });
    assert.equal(feed[0]!.id, "d");
  });

  test("with no interests chosen it is the shelf by level, nearest first and easier on a tie", () => {
    assert.deepEqual(
      forYou(entries, { interests: [], level: 2 }).map((e) => e.id),
      ["c", "d", "a", "b"],
    );
    assert.deepEqual(
      forYou(entries, { interests: [], level: 1 }).map((e) => e.id),
      ["a", "c", "d", "b"],
    );
  });

  test("a text already read goes after the unread ones; one due again does not", () => {
    const feed = forYou(entries, { interests: ["sport"], level: 2 }, (id) => (id === "d" ? "read" : id === "b" ? "due" : "new"));
    assert.deepEqual(
      feed.map((e) => e.id),
      ["b", "c", "a", "d"],
    );
  });

  test("names the learner's interests a text shares", () => {
    assert.deepEqual(sharedInterests(entries[3]!, { interests: ["food"] }), ["food"]);
    assert.deepEqual(sharedInterests(entries[0]!, { interests: ["food"] }), []);
  });
});
