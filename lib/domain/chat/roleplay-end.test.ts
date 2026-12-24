import { test } from "node:test";
import assert from "node:assert/strict";
import { activeRoleplay, readRoleplayStart } from "./roleplay.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";

const START = "Let us do a role-play. You are the baker, I am the customer. You start.";
const thread = (...said: string[]): ChatMessage[] =>
  said.map((body, i) => ({ id: `m${i}`, authorId: i % 2 === 0 ? LEARNER_ID : HEIDI_ID, body, createdAt: new Date(1_700_000_000_000 + i * 1000).toISOString() }));
const phaseAfter = (last: string) => activeRoleplay(thread(START, "Bonjour !", "Un pain, s'il vous plaît.", "Et avec ceci ?", last))?.phase;

test("a typed end that names the role-play brings the feedback, not a new scene", () => {
  for (const end of [
    "End the role-play",
    "Please end the roleplay.",
    "Stop the role play now",
    "Finish the scene",
    "Beende das Rollenspiel",
    "Termine le jeu de rôle",
    "Termina il gioco di ruolo",
    "Закончи ролевую игру",
    "стоп",
    "Stop",
  ]) {
    assert.equal(readRoleplayStart(end), null, `${end}: not a start`);
    assert.equal(phaseAfter(end), "feedback", end);
  }
});

test("what is said IN a scene does not end it", () => {
  for (const line of ["Termine habe ich diese Woche keine.", "Finissez-vous à midi ?", "Hören Sie mich gut?", "C'est tout, merci."]) assert.equal(phaseAfter(line), "turn", line);
});

test("a new role-play can still be started after one", () => {
  assert.ok(readRoleplayStart("Let us do another role-play. You are the doctor, I am the patient."));
  assert.ok(readRoleplayStart("Rollenspiel: Sie sind am Schalter, ich kaufe ein Billett."));
});
