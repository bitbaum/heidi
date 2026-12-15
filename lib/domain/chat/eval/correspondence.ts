/**
 * The correspondence evaluation (C09): difficult real-world conversations as
 * SANITISED multi-turn fixtures, scored on four things kept apart.
 *
 *   task         did the turn do the job (the right task, a non-empty answer,
 *                a question when a decision was missing, nothing private in
 *                an exercise)
 *   language     the draft in the language it should be in, the explanation
 *                in the learner's (`output-language.ts` drift)
 *   preservation the agreed facts still there after a revision (`facts.ts`)
 *   follow-up    the next actions fit the exchange: confirm / another time
 *                under a scheduling message, no generic «write a reply»
 *
 * One score would hide which of the four broke; the regressions this exists
 * for (the English drift, the generic buttons, the lost context) are each
 * one dimension failing while the others pass.
 *
 * Every name, practice and address here is invented. `script` is what the
 * SCRIPTED model answers, call by call, in the unit test — including the
 * failure each guard exists for, so the test proves the repair. The owner's
 * script (`scripts/chat-eval.ts`) runs the same fixtures against a real chain
 * and ignores `script`. Never on a timer: every real run spends model calls.
 */
import type { Locale } from "../../../i18n/locales.ts";
import { drift } from "../output-language.ts";
import { missingFacts } from "../facts.ts";
import { leaked } from "../practise.ts";
import type { TaskAction } from "../action-ids.ts";
import { HEIDI_ID, LEARNER_ID, type Answer, type ChatMessage } from "../types.ts";

export type Expect = {
  task?: NonNullable<Answer["task"]>;
  /** The language «text» must be in (a draft, or the explanation). */
  textIn?: string;
  /** The language «note» must be in (the line about a draft in a named language). */
  noteIn?: string;
  /** Facts the text must still hold. */
  keeps?: string[];
  /** Actions that must be offered. */
  actions?: TaskAction[];
  /** The generic «write a reply» must not be offered. */
  noGenericReply?: boolean;
  /** Nothing of this source may appear in the answer (a practice exercise). */
  privateFrom?: string;
};

export type Turn = { learner: string; expect: Expect };
export type Fixture = { id: string; locale: Locale; about: string; turns: Turn[]; script: string[] };

export type Verdict = "pass" | "fail" | "n/a";
export type TurnScore = { task: Verdict; language: Verdict; preservation: Verdict; followUp: Verdict; notes: string[] };

const j = (o: unknown) => JSON.stringify(o);

const APPOINTMENT = "Grüezi Frau Keller,\n\nleider müssen wir Ihren Termin vom Dienstag verschieben. Passt Ihnen Donnerstag, 14:30 Uhr?\n\nFreundliche Grüsse\nPraxis Sonnenberg";
const LANDLORD = "Sehr geehrte Frau Ilić\n\nDer Monteur kommt am Mittwoch um 8:15 an die Rosenweg 12, um die Heizung zu prüfen. Bitte rufen Sie Herrn Baumann unter 044 555 12 34 an, falls es nicht passt.\n\nFreundliche Grüsse\nRoman Baumann";
const INVITE = "Liebe Mia\n\nWir laden dich zum Sommerfest ein. Kommst du am Freitag, 18:00 oder am Samstag, 17:00?\n\nLiebe Grüsse\nTom";

export const FIXTURES: readonly Fixture[] = [
  {
    id: "appointment-change",
    locale: "de",
    about: "A practice moves an appointment; the learner accepts, then asks for a shorter reply. The time must survive.",
    turns: [
      { learner: APPOINTMENT, expect: { task: "received", textIn: "de", actions: ["confirm-time", "other-time"], noGenericReply: true } },
      { learner: "Antworte bitte: ja, Donnerstag 14:30 passt.", expect: { task: "reply", textIn: "de", keeps: ["14:30"], actions: ["practise"] } },
      { learner: "Mach es kürzer.", expect: { task: "draft", textIn: "de", keeps: ["14:30"] } },
    ],
    script: [
      j({ mode: "answer", text: "Die Praxis verschiebt deinen Termin vom Dienstag und fragt, ob dir Donnerstag um 14:30 passt.", next: [{ id: "reply" }], suggestions: [{ label: "Zusagen", text: "Donnerstag, 14:30 Uhr passt mir.", variety: "bridge" }] }),
      j({ mode: "answer", text: "Grüezi\n\nVielen Dank. Donnerstag, 14:30 Uhr passt mir gut.\n\nFreundliche Grüsse\nAnna Keller" }),
      // The lost-context regression: shorter, and the time gone. The facts check asks again.
      j({ mode: "answer", text: "Grüezi\n\nDonnerstag passt. Danke.\n\nAnna Keller" }),
      j({ mode: "answer", text: "Grüezi\n\nDonnerstag, 14:30 Uhr passt. Danke.\n\nAnna Keller" }),
    ],
  },
  {
    id: "french-email",
    locale: "de",
    about: "A German question asking for an email in French: French draft, German explanation.",
    turns: [{ learner: "Schreib eine E-Mail auf Französisch an meine Vermieterin Frau Rossi: Die Heizung ist seit Montag kaputt, bitte schicken Sie jemanden.", expect: { task: "draft", textIn: "fr", noteIn: "de" } }],
    script: [
      j({ mode: "answer", text: "Sehr geehrte Frau Rossi\n\nDie Heizung ist seit Montag kaputt. Bitte schicken Sie jemanden.\n\nFreundliche Grüsse" }),
      j({ mode: "answer", text: "Madame Rossi,\n\nLe chauffage est en panne depuis lundi. Pourriez-vous envoyer quelqu'un, s'il vous plaît ?\n\nMeilleures salutations", note: "Voici la lettre." }),
    ],
  },
  {
    id: "english-drift",
    locale: "de",
    about: "The recurring drift: a German-speaking learner's letter explained in English.",
    turns: [
      { learner: "Ich habe eine Nachricht bekommen und verstehe sie nicht ganz.", expect: {} },
      { learner: APPOINTMENT, expect: { task: "received", textIn: "de", noGenericReply: true } },
    ],
    script: [
      j({ mode: "answer", text: "Zeig sie mir, dann erkläre ich sie dir." }),
      j({ mode: "answer", text: "The practice is moving your appointment and suggests Thursday at 14:30." }),
      j({ mode: "answer", text: "Die Praxis verschiebt deinen Termin und schlägt Donnerstag um 14:30 vor." }),
    ],
  },
  {
    id: "invitation-choice",
    locale: "de",
    about: "«Reply politely» to an invitation with two dates: Heidi asks which, then writes it.",
    turns: [
      { learner: INVITE, expect: { task: "received" } },
      { learner: "Antworte höflich", expect: { task: "clarify-reply" } },
      { learner: "Samstag", expect: { task: "reply", textIn: "de", keeps: ["17:00"] } },
    ],
    script: [
      j({ mode: "answer", text: "Tom lädt dich zum Sommerfest ein und fragt, ob du am Freitag um 18:00 oder am Samstag um 17:00 kommst.", suggestions: [] }),
      j({ mode: "answer", text: "Lieber Tom\n\nVielen Dank für die Einladung! Ich komme gerne am Samstag um 17:00.\n\nLiebe Grüsse\nMia" }),
    ],
  },
  {
    id: "landlord-practise",
    locale: "de",
    about: "After a landlord's letter, «practise this» gives a clean exercise with nothing of the letter in it.",
    turns: [
      { learner: LANDLORD, expect: { task: "received", textIn: "de", actions: ["practise"] } },
      { learner: "Mach mir aus dieser Situation eine Übung.", expect: { task: "practise", privateFrom: LANDLORD } },
    ],
    script: [j({ mode: "answer", text: "Die Verwaltung kündigt den Monteur für Mittwoch um 8:15 an. Wenn es nicht passt, sollst du anrufen.", suggestions: [] })],
  },
];

/** One turn's four scores. `n/a` where the fixture expects nothing of that kind. */
export function scoreTurn(answer: Answer | null, expect: Expect): TurnScore {
  const notes: string[] = [];
  if (!answer) return { task: expect.task ? "fail" : "n/a", language: expect.textIn ? "fail" : "n/a", preservation: expect.keeps ? "fail" : "n/a", followUp: expect.actions || expect.noGenericReply ? "fail" : "n/a", notes: ["no answer"] };

  let task: Verdict = "n/a";
  if (expect.task || expect.privateFrom) {
    task = "pass";
    if (expect.task && answer.task !== expect.task) {
      task = "fail";
      notes.push(`task ${answer.task ?? "none"}, expected ${expect.task}`);
    }
    if (!answer.text.trim()) {
      task = "fail";
      notes.push("empty answer");
    }
    if (expect.privateFrom) {
      const out = leaked([answer.text, answer.dialect ?? "", ...(answer.replies ?? [])].join("\n"), expect.privateFrom);
      if (out.length) {
      task = "fail";
      notes.push(`private detail copied: ${out.join(", ")}`);
    }
    }
  }

  let language: Verdict = "n/a";
  if (expect.textIn || expect.noteIn) {
    language = "pass";
    const t = expect.textIn ? drift(answer.text, expect.textIn) : null;
    if (t) {
      language = "fail";
      notes.push(`text in ${t}, expected ${expect.textIn}`);
    }
    if (expect.noteIn) {
      const n = answer.note ? drift(answer.note, expect.noteIn) : "missing";
      if (n) {
      language = "fail";
      notes.push(`note ${n === "missing" ? "missing" : `in ${n}`}, expected ${expect.noteIn}`);
    }
    }
  }

  let preservation: Verdict = "n/a";
  if (expect.keeps) {
    const lost = missingFacts(answer.text, expect.keeps);
    preservation = lost.length ? "fail" : "pass";
    if (lost.length) notes.push(`lost ${lost.join(", ")}`);
  }

  let followUp: Verdict = "n/a";
  if (expect.actions || expect.noGenericReply) {
    followUp = "pass";
    const missing = (expect.actions ?? []).filter((a) => !(answer.actions ?? []).includes(a));
    if (missing.length) {
      followUp = "fail";
      notes.push(`actions missing: ${missing.join(", ")}`);
    }
    if (expect.noGenericReply && (answer.next ?? []).some((m) => m.id === "reply")) {
      followUp = "fail";
      notes.push("generic «write a reply» offered");
    }
  }
  return { task, language, preservation, followUp, notes };
}

/** What a run calls for one turn: the thread so far and the locale, back an answer or null. */
export type Ask = (messages: ChatMessage[], locale: Locale) => Promise<Answer | null>;

/** Run one fixture turn by turn, each answer added to the thread as Heidi's message. */
export async function runFixture(fixture: Fixture, ask: Ask): Promise<TurnScore[]> {
  const messages: ChatMessage[] = [];
  const scores: TurnScore[] = [];
  let i = 0;
  for (const turn of fixture.turns) {
    const at = new Date(2026, 0, 1, 9, i++).toISOString();
    messages.push({ id: `${fixture.id}-l${i}`, authorId: LEARNER_ID, body: turn.learner, createdAt: at });
    const answer = await ask([...messages], fixture.locale).catch(() => null);
    scores.push(scoreTurn(answer, turn.expect));
    if (answer) messages.push({ id: `${fixture.id}-h${i}`, authorId: HEIDI_ID, body: answer.text, createdAt: at, answer });
  }
  return scores;
}

/** Per dimension, how many scored turns passed: «7/8». */
export function summarise(all: readonly TurnScore[]): Record<"task" | "language" | "preservation" | "followUp", string> {
  const dim = (k: "task" | "language" | "preservation" | "followUp") => {
    const scored = all.filter((s) => s[k] !== "n/a");
    return `${scored.filter((s) => s[k] === "pass").length}/${scored.length}`;
  };
  return { task: dim("task"), language: dim("language"), preservation: dim("preservation"), followUp: dim("followUp") };
}
