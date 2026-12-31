import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "incident-call",
  [
    hear("B1", "It's nine o'clock on a Monday, and nobody can pay in our store! What's going on?", "Es ist Montag, neun Uhr, und in unserem Shop kann niemand bezahlen! Was ist los?"),
    say("B1", "You're right, card payments have been down since eight twenty. Three of us are working on it.", "Sie haben recht, seit zwanzig nach acht gehen keine Kartenzahlungen. Wir sind zu dritt daran."),
    hear("B1", "Can people still order, at least?", "Kann man wenigstens noch bestellen?"),
    say("B1", "Yes, if they choose to pay by invoice. And nothing that was in a cart has been lost.", "Ja, wenn sie «auf Rechnung» wählen. Und nichts, was im Warenkorb lag, ist verloren."),
    hear("B2", "So what's causing it?", "Und woran liegt es?"),
    say("B2", "We don't know yet. We changed something last night, so we're undoing that first.", "Das wissen wir noch nicht. Gestern Abend haben wir etwas geändert, das machen wir jetzt zuerst rückgängig."),
    hear("B1", "When will it be fixed? I need a time.", "Wann läuft es wieder? Ich brauche eine Uhrzeit."),
    say("B2", "If that was it, in half an hour. If it wasn't, I honestly can't tell you yet.", "Wenn es daran lag, in einer halben Stunde. Wenn nicht, kann ich es Ihnen ehrlich noch nicht sagen."),
    hear("B2", "And what do I tell the customers who are writing to me?", "Und was sage ich den Kunden, die mir schreiben?"),
    say("B1", "Tell them that cards aren't working right now and that we're sorry. I'll send you two sentences to copy.", "Sagen Sie ihnen, dass Karten gerade nicht gehen und dass es uns leidtut. Ich schicke Ihnen zwei Sätze zum Kopieren."),
    hear("B2", "One of them says he was charged twice. Is that possible?", "Einer sagt, es sei ihm zweimal abgebucht worden. Kann das sein?"),
    say("B2", "I can't rule it out. Forward me the message, and I'll look at that case myself.", "Ausschliessen kann ich es nicht. Leiten Sie mir die Nachricht weiter, dann sehe ich mir den Fall selbst an."),
    hear("A2", "It's on its way. And when do I hear from you again?", "Schon unterwegs. Und wann höre ich wieder von Ihnen?"),
    say("B1", "At nine thirty, even if nothing has changed. And here's my direct number, so you don't have to wait in line.", "Um halb zehn, auch wenn sich nichts geändert hat. Und hier ist meine direkte Nummer, damit Sie nicht warten müssen."),
    hear("B1", "Nine thirty. I'll hold you to that.", "Halb zehn. Ich nehme Sie beim Wort."),
  ],
  [
    { id: "causing", heard: 4, right: 5, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "causing", means: "verursachen" } },
    { id: "fixed", heard: 6, right: 7, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "fixed", means: "behoben, repariert" } },
    { id: "customers", heard: 8, right: 9, wrong: [3, 13, ["user-requirements", 5]], lesson: "question-word", listen: { word: "tell", means: "sagen, mitteilen" } },
    { id: "hear-again", heard: 12, right: 13, wrong: [3, 9, 11], lesson: "question-word", listen: { word: "hear from you", means: "von Ihnen hören" } },
  ],
);
