import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { forReader, pastedContext } from "./respond.ts";
import { decodeAnswer } from "./answer.ts";
import { HEIDI_ID, LEARNER_ID, type ChatMessage } from "./types.ts";

describe("an answer for a reader of the taught variety", () => {
  const answer = decodeAnswer({
    text: "Du wotsch, dass mer de Nachbere säged, dass du spöter chunsch.",
    suggestions: [
      { label: "neutral", text: "Ja, ich säg ems.", english: "Yes, I'll tell him." },
      { label: "formal", text: "Ich werde es ihm ausrichten.", english: "I will pass it on.", variety: "bridge" },
    ],
  })!;
  const zurich = { tag: "gsw-u-sd-chzh" };

  test("a dialect line loses the translation it could only repeat — or give in English", () => {
    const [dialect, bridge] = forReader(answer, "gsw", zurich).suggestions;
    assert.equal(dialect.english, "");
    assert.equal(bridge.english, "I will pass it on.", "a Standard German line keeps its note");
  });

  test("every other reader keeps it", () => {
    assert.equal(forReader(answer, "de", zurich).suggestions[0].english, "Yes, I'll tell him.");
  });
});

/**
 * Which turn the pasted-message note is built from.
 *
 * The model call itself is not exercised here — that needs a vendor. What is
 * exercised is the part that decides WHETHER to say anything, which is pure,
 * and which had a silent bug: see the group case below.
 */

let n = 0;
function said(authorId: string, body: string): ChatMessage {
  n += 1;
  return { id: `m${n}`, authorId, body, createdAt: new Date(2026, 0, 1, 12, n).toISOString() };
}

const EMAIL = `Von: Hausverwaltung <hv@example.ch>
Betreff: Heizungsablesung

Bitte bestätigen Sie den Termin bis Freitag.`;

describe("the pasted-message note", () => {
  test("is built from a solo thread's turn", () => {
    const context = pastedContext([said(LEARNER_ID, EMAIL)]);
    assert.match(context, /Heizungsablesung/, "the subject is what identifies it");
    assert.match(context, /LATEST TURN IS A MESSAGE THEY RECEIVED/);
    // The body stays in the user turn where it belongs — see the injection
    // test in email.test.ts.
    assert.doesNotMatch(context, /bestätigen Sie den Termin/);
  });

  test("is built from a GROUP member's turn too", () => {
    /**
     * The bug this pins, which failed silently.
     *
     * The obvious test is `authorId === LEARNER_ID` — and `LEARNER_ID` is the
     * id the SOLO thread stamps. In a group every human carries their own
     * OrangeCat actor id, so a letter pasted into a study group matched
     * nothing, got none of this, and looked exactly like a letter that had
     * been handled.
     */
    const context = pastedContext([said("oc-actor-7f3a", EMAIL)]);
    assert.match(context, /Heizungsablesung/, "a group member's paste must be recognised");
  });

  test("only the LATEST human turn counts", () => {
    // An email pasted four messages ago has already been answered.
    // Re-describing it every turn would spend the budget re-explaining a
    // letter while the reader asks about something else, and would drag the
    // model back to it.
    const context = pastedContext([
      said(LEARNER_ID, EMAIL),
      said(HEIDI_ID, "Sie sollen den Termin bestätigen."),
      said(LEARNER_ID, "Was heisst «bestätigen»?"),
    ]);
    assert.equal(context, "", "a follow-up question is not a pasted letter");
  });

  test("Heidi's own turns are skipped when looking back", () => {
    const context = pastedContext([said(LEARNER_ID, EMAIL), said(HEIDI_ID, "…")]);
    assert.match(context, /Heizungsablesung/, "the last HUMAN turn is the one that counts");
  });

  test("ordinary dialect gets no note at all", () => {
    assert.equal(pastedContext([said(LEARNER_ID, "Chunnsch du am Samschtig?")]), "");
    assert.equal(pastedContext([]), "");
  });

  test("a bare quoted chain with no envelope gets no note", () => {
    // The model reads quoting perfectly well, and the only thing to say would
    // be "some of this is older", which the quoting already shows.
    assert.equal(pastedContext([said(LEARNER_ID, "Ja gern.\n\n> Chunnsch du?")]), "");
  });
});

describe("suggested replies", () => {
  test("the prompt carries chatkit's instruction verbatim, placed after the JSON", async () => {
    const { REPLIES_PROMPT } = await import("./respond.ts");
    const { REPLIES_INSTRUCTION } = await import("@bitbaum/chatkit");
    assert.ok(REPLIES_PROMPT.startsWith(REPLIES_INSTRUCTION));
    assert.match(REPLIES_PROMPT, /AFTER the closing brace/);
  });
});

test("a suggestion that only repeats the dialect line is dropped", async () => {
  const { withoutRepeatedLine } = await import("./respond.ts");
  const answer = {
    mode: "produce" as const,
    text: "x",
    dialect: "Wie gahts?",
    glosses: [],
    model: "m",
    suggestions: [
      { label: "neutral", text: "wie gahts", english: "", clean: true, flags: [] },
      { label: "warmer", text: "Hoi, wie gahts dir?", english: "", clean: true, flags: [] },
    ],
  };
  assert.deepEqual(withoutRepeatedLine(answer).suggestions.map((s) => s.text), ["Hoi, wie gahts dir?"]);
});

test("on Translate only the latest learner message is wrapped as text", async () => {
  const { asTextToTranslate } = await import("./respond.ts");
  const at = new Date().toISOString();
  const out = asTextToTranslate(
    [
      { id: "1", authorId: LEARNER_ID, body: "first", createdAt: at },
      { id: "2", authorId: HEIDI_ID, body: "reply", createdAt: at },
      { id: "3", authorId: LEARNER_ID, body: "Which is better, US or EU?", createdAt: at },
    ],
    "V",
  );
  assert.equal(out[0].body, "first");
  assert.equal(out[1].body, "reply");
  assert.match(out[2].body, /^TRANSLATE this text/);
  assert.match(out[2].body, /"""Which is better, US or EU\?"""/);
});

test("the visual-block instructions go only with a request for structure", async () => {
  const { wantsVisuals } = await import("./respond.ts");
  const at = new Date().toISOString();
  const say = (body: string) => [{ id: "1", authorId: LEARNER_ID, body, createdAt: at }];
  for (const yes of ["Make a table of the verb sii", "Was ist der Unterschied zwischen nöd und nid?", "Konjugation von ha", "compare Züri and Bern", "Покажи таблицу"]) {
    assert.equal(wantsVisuals(say(yes)), true, yes);
  }
  for (const no of ["How do I say I'm late?", "Chunnsch au no verbi?", "Was heisst Grüezi?"]) {
    assert.equal(wantsVisuals(say(no)), false, no);
  }
});

test("a note about the answer's own buttons is dropped; any other note stays", async () => {
  const { withoutMachineryNote } = await import("./respond.ts");
  const base = { mode: "explain", text: "t", glosses: [], suggestions: [] } as unknown as Parameters<typeof withoutMachineryNote>[0];
  assert.equal(withoutMachineryNote({ ...base, note: "If you need a Swiss Standard German version, ask for the 'swiss' axis." }).note, undefined);
  assert.equal(withoutMachineryNote({ ...base, note: "The meeting time is 3 pm, not 3 am." }).note, "The meeting time is 3 pm, not 3 am.");
});
