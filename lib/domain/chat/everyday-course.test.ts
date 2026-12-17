import { test } from "node:test";
import assert from "node:assert/strict";
import { isReceivedLetter, letterParties, replyDetailsQuestion } from "./everyday.ts";
import { inPack } from "../../variety/scope.ts";
import { VARIETY } from "../../variety/active.ts";
import { SWISS_FRENCH } from "../../variety/packs/fr-ch.ts";

/**
 * The chat reads a letter with the greetings of the course it is answering
 * for (`packInScope`), not the deployment's: the pattern was built once at
 * module load from the default course, so a Swiss French learner's letter
 * was read with Zurich greetings (overnight 2026-12-16).
 */
const own = VARIETY.correspondence!;
// No sign-off: «Liebe Grüsse» opens with a shared greeting word, and the letter would be found by it.
const letter = (greeting: string) => `${greeting} Anna,\nwir sehen uns am Donnerstag.\nMarco`;

test("the default course reads its own greetings", () => {
  assert.equal(isReceivedLetter(letter(own.greetings[own.greetings.length - 1]!)), true);
  assert.deepEqual(letterParties(`${own.greetings[own.greetings.length - 1]!} Anna,\nbis Donnerstag.\nLiebe Grüsse\nMarco`), { sender: "Marco", recipient: "Anna" });
});

test("another course does not read the default course's own greetings, and keeps the shared ones", () => {
  // The last of the default course's greetings is one no other course shares («Grüezi»).
  const zurichOnly = own.greetings[own.greetings.length - 1]!;
  assert.equal(SWISS_FRENCH.correspondence?.greetings.includes(zurichOnly) ?? false, false);
  inPack(SWISS_FRENCH, () => {
    assert.equal(isReceivedLetter(letter(zurichOnly)), false);
    assert.equal(isReceivedLetter(letter("Bonjour")), true);
  });
  // And the default's scope is untouched afterwards.
  assert.equal(isReceivedLetter(letter(zurichOnly)), true);
});

test("the question before a reply is the course's own only in its own language", () => {
  const language = VARIETY.tag.split("-")[0]!;
  assert.equal(replyDetailsQuestion(language), own.replyDecisionQuestion);
  inPack(SWISS_FRENCH, () => assert.notEqual(replyDetailsQuestion(language), own.replyDecisionQuestion));
});
