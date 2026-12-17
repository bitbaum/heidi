import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SHIPPED_CONTENT } from "../../variety/content.ts";
import { SHIPPED_PACKS } from "../../variety/active.ts";
import { check } from "../../variety/check.ts";
import { INTERESTS } from "../../listening/interests.ts";
import { cardsOn, composeAnswer, deckTopics, nextCard, otherSide, type DebateDeck, type DebateLine } from "./cards.ts";
import { debateDeck } from "./deck.ts";

/** I03: debate cards, in the pack, in the course's language, neutral in their own wording. */

const decks = SHIPPED_CONTENT.flatMap((content) => (content.debates ? [{ tag: content.tag, deck: content.debates }] : []));

const linesOf = (deck: DebateDeck): DebateLine[] => [
  ...deck.openers.for,
  ...deck.openers.against,
  ...deck.cards.flatMap((card) => [card.statement, card.sides.for, card.sides.against, card.keep]),
];

test("at least one course ships a deck, and the active course's deck is read through its data", () => {
  assert.ok(decks.length > 0);
  assert.ok(Array.isArray(debateDeck().cards));
});

test("every line of a deck passes its own course's dialect gate", () => {
  for (const { tag, deck } of decks) {
    const pack = SHIPPED_PACKS.find((p) => p.tag === tag);
    assert.ok(pack, `no pack ${tag}`);
    const failures = linesOf(deck).flatMap((l) => {
      const findings = check(l.said, pack, "dispreferred").findings;
      return findings.length ? [`${l.said}: ${findings.map((f) => f.form).join(", ")}`] : [];
    });
    assert.deepEqual(failures, [], `${tag}:\n${failures.join("\n")}`);
  }
});

test("about six cards on each of sport, food, work, family, politics and culture; ids unique; every line glossed", () => {
  for (const { tag, deck } of decks) {
    for (const topic of ["sport", "food", "work", "family", "politics", "culture"] as const) {
      assert.ok(cardsOn(deck, topic).length >= 5, `${tag}: ${topic} has ${cardsOn(deck, topic).length}`);
    }
    assert.equal(new Set(deck.cards.map((c) => c.id)).size, deck.cards.length);
    for (const l of linesOf(deck)) assert.ok(l.said.trim() && l.meaning.trim(), `${tag}: an empty line`);
    for (const card of deck.cards) {
      assert.ok(INTERESTS.includes(card.topic));
      assert.notEqual(card.sides.for.said, card.sides.against.said);
    }
    assert.ok(deck.openers.for.length >= 2 && deck.openers.against.length >= 2);
  }
});

test("no statement takes a side in its own wording", () => {
  // The loaded words a claim gives itself away with, in the meanings (Standard German), where they are checkable.
  const loaded = /\b(natürlich|endlich|selbstverständlich|offensichtlich|zum Glück|leider|unbedingt|klar|dumm|lächerlich)\b/i;
  for (const { deck } of decks) for (const card of deck.cards) assert.ok(!loaded.test(card.statement.meaning), card.statement.meaning);
});

test("the phrase to keep is a piece of the card's own lines", () => {
  for (const { deck } of decks) {
    for (const card of deck.cards) {
      const own = [card.statement.said, card.sides.for.said, card.sides.against.said].join(" ").toLowerCase();
      const words = card.keep.said.toLowerCase().replace(/[.,!?]/g, "").split(/\s+/);
      assert.ok(words.every((w) => own.includes(w)), `${card.id}: «${card.keep.said}»`);
    }
  }
});

test("picking: topics in profile order, the next card goes round, a tapped answer is opener then reason", () => {
  const deck = decks[0]!.deck;
  assert.deepEqual(deckTopics(deck, INTERESTS), INTERESTS.filter((t) => deck.cards.some((c) => c.topic === t)));
  const sport = cardsOn(deck, "sport");
  assert.equal(nextCard(sport, null)?.id, sport[0]!.id);
  assert.equal(nextCard(sport, sport.at(-1)!.id)?.id, sport[0]!.id);
  assert.equal(nextCard([], null), undefined);
  assert.equal(otherSide("for"), "against");
  assert.equal(composeAnswer("A.", "B."), "A. B.");
  assert.equal(composeAnswer(null, "B."), "B.");
  assert.equal(composeAnswer("A.", "  "), "A.");
});

test("the engine names no variety", () => {
  for (const file of ["./cards.ts", "./deck.ts"]) {
    const source = readFileSync(new URL(file, import.meta.url), "utf8").toLowerCase();
    for (const name of ["gsw", "zurich", "zürich", "zurich_debates"]) assert.ok(!source.includes(name), `${file} names ${name}`);
  }
});

test("a prompt card per topic for the day: the same all day, another the next, every topic with cards", async () => {
  const { promptsOfDay } = await import("./cards.ts");
  const deck = decks[0]!.deck;
  const today = promptsOfDay(deck, INTERESTS, 20_000);
  assert.deepEqual(Object.keys(today).sort(), deckTopics(deck, INTERESTS).sort());
  assert.deepEqual(promptsOfDay(deck, INTERESTS, 20_000), today);
  assert.notEqual(promptsOfDay(deck, INTERESTS, 20_001).sport?.said, today.sport?.said);
});
