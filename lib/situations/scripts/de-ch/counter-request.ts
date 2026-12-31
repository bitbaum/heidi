import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-request",
  [
    hear("A2", "Guten Tag. Mein Vermieter will eine Bestätigung, aber ich weiss nicht, welche.", "Hello. My landlord wants a certificate, but I don't know which one."),
    say("A2", "Das finden wir heraus. Haben Sie seinen Brief dabei?", "We'll find out. Do you have his letter with you?"),
    hear("A2", "Ja, hier. Ich verstehe nur die Hälfte.", "Yes, here. I only understand half of it."),
    say("B1", "Er möchte wissen, ob Sie hier angemeldet sind. Das Papier heisst Wohnsitzbestätigung.", "He wants to know whether you're registered here. The paper is called a certificate of residence."),
    hear("A2", "Bekomme ich das bei Ihnen?", "Can I get that from you?"),
    say("A2", "Ja, direkt hier. Zeigen Sie mir bitte Ihren Ausweis.", "Yes, right here. Please show me your ID."),
    hear("A2", "Hier, bitte. Und was schreibe ich auf dieses Blatt?", "Here you are. And what do I write on this sheet?"),
    say("A2", "Oben den Namen, in der Mitte die Adresse. Unten unterschreiben Sie.", "Your name at the top, your address in the middle. You sign at the bottom."),
    hear("B1", "Und was heisst «Verwendungszweck»?", "And what does “Verwendungszweck” mean?"),
    say("B1", "Wofür Sie das Papier brauchen. Schreiben Sie einfach: «für den Vermieter».", "What you need the paper for. Just write “for the landlord”."),
    hear("A2", "Fertig. Was kostet das, und wie lange dauert es?", "Done. What does it cost, and how long does it take?"),
    say("A2", "20 Franken. Wenn Sie warten möchten: Es dauert etwa zehn Minuten.", "20 francs. If you'd like to wait, it takes about ten minutes."),
    hear("A2", "Oh, ich muss jetzt meinen Sohn abholen. Können Sie mir das Papier schicken?", "Oh, I have to pick up my son now. Can you send me the paper?"),
    say("A2", "Ja, per Post. Es geht heute noch weg, am Donnerstag haben Sie es.", "Yes, by post. It goes out today; you'll have it on Thursday."),
    hear("A2", "Das reicht. Danke, dass Sie es so einfach erklärt haben.", "That's soon enough. Thank you for explaining it so simply."),
  ],
  [
    { id: "bei-ihnen", heard: 4, right: 5, wrong: [9, 7, 3], lesson: "yes-no", listen: { word: "bei Ihnen", means: "from you" } },
    { id: "blatt", heard: 6, right: 7, wrong: [11, 13, 3], lesson: "question-word", listen: { word: "schreibe", means: "write" } },
    { id: "zweck", heard: 8, right: 9, wrong: [11, 5, 13], lesson: "question-word", listen: { word: "was heisst", means: "what does … mean" } },
    { id: "schicken", heard: 12, right: 13, wrong: [7, 3, 9], lesson: "yes-no", listen: { word: "schicken", means: "send" } },
  ],
);
