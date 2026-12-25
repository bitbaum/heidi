import { test } from "node:test";
import assert from "node:assert/strict";
import { aboutTheirLines, activeRoleplay, asLinesToJudge, readRoleplayStart, roleplayPrompt } from "./roleplay.ts";
import { courseData } from "../../course/data.ts";
import { guidedFor } from "../../variety/guided.ts";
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

test("the feedback judges what they said in the scene, never the message that ended it", () => {
  const messages = thread(START, "Bonjour !", "Je veux deux croissant.", "Et avec ceci ?", "Hint", "Say «C'est tout».", "C'est tout.", "Huit francs.", "End the role-play");
  const play = activeRoleplay(messages)!;
  assert.deepEqual(play.lines, ["Je veux deux croissant.", "C'est tout."]);
  const read = asLinesToJudge(messages, play);
  assert.equal(read.length, messages.length);
  assert.match(read.at(-1)!.body, /1\. Je veux deux croissant\.\n2\. C'est tout\./);
  assert.doesNotMatch(read.at(-1)!.body, /End the role-play/);
  const prompt = roleplayPrompt(play, courseData("fr-ch").pack, { level: "beginner", explainIn: "English" });
  assert.match(prompt, /ALL 2 of their numbered lines/);
});

test("a role-play ended before a line was said gets no verdict", () => {
  const play = activeRoleplay(thread(START, "Bonjour !", "End the role-play"))!;
  assert.equal(play.phase, "feedback");
  assert.match(roleplayPrompt(play, courseData("fr-ch").pack, { level: "beginner", explainIn: "English" }), /before saying a line/);
});

test("a fix about a line nobody said is dropped", () => {
  const play = activeRoleplay(thread(START, "Bonjour !", "Je veux deux croissant.", "Et avec ceci ?", "End the role-play"))!;
  const fix = (said: string) => ({ said, better: "x", means: "y" });
  assert.deepEqual(aboutTheirLines([fix("je veux deux croissant"), fix("deux croissant"), fix("End the role-play"), fix("Bonjour !"), fix("crois")], play).map((f) => f.said), ["je veux deux croissant", "deux croissant"]);
});

test("the scene's tasks are the learner's: Heidi opens as the other person, in every course", () => {
  for (const id of ["gsw-zh", "de-ch", "fr-ch", "en"] as const) {
    const { pack } = courseData(id);
    const guided = guidedFor(pack);
    for (const scene of Object.keys(guided.rolePlays)) {
      const play = activeRoleplay(thread(guided.conversationPrompt(scene, undefined, "en")!));
      assert.equal(play?.phase, "start", `${id}: ${scene} does not start a role-play`);
      const prompt = roleplayPrompt(play!, pack, { level: "beginner", explainIn: "English" });
      assert.match(prompt, /WHO IS WHO: the scene is written TO THE LEARNER/);
      assert.match(prompt, /BEGIN the scene now with the other person's first line/);
    }
  }
});

test("feedback from a model that may not correct says so, in the scene's shape", async () => {
  const { roleplayAnswer } = await import("./respond.ts");
  const play = activeRoleplay(thread(START, "Bonjour !", "Un pain, s'il vous plaît.", "Et avec ceci ?", "End the role-play"))!;
  const shown = roleplayAnswer(play, { mode: "understand", text: "Well done.", dialect: "", glosses: [], suggestions: [], model: "groq/small", correctionsPaused: true } as never);
  assert.equal(shown.correctionsPaused, true);
  assert.equal(shown.corrections, undefined);
});
