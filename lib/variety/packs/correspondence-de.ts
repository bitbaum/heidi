/**
 * The correspondence evaluation's fixtures (C09, `domain/chat/eval/
 * correspondence.ts`): sanitised multi-turn conversations in the interface's
 * German. Here, with the packs, because they are language data — letters and
 * requests a learner of this product brings — which no file outside the packs
 * writes (`leak.test.ts`). Every name, practice and address is invented.
 */
import type { Fixture } from "../../domain/chat/eval/correspondence.ts";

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
