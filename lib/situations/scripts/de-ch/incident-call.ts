import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "incident-call",
  [
    hear("B1", "In unserem Onlineshop kann niemand mehr bezahlen! Wissen Sie das schon?", "Nobody can pay in our online shop any more! Do you know about it already?"),
    say("B1", "Ja, seit 8.20 Uhr. Wir arbeiten zu dritt daran, und Sie erreichen immer mich.", "Yes, since 8.20. Three of us are working on it, and I'm the one you can always reach."),
    hear("B1", "Ist der ganze Shop betroffen?", "Is the whole shop affected?"),
    say("B1", "Nein. Die Leute können alles ansehen und in den Warenkorb legen. Nur das Bezahlen bricht ab.", "No. People can look at everything and put it in the basket. Only the payment breaks off."),
    hear("B1", "Und woran liegt es?", "And what's causing it?"),
    say("B2", "Das wissen wir noch nicht. Am Wochenende haben wir etwas geändert, und das machen wir gerade rückgängig.", "We don't know yet. We changed something at the weekend, and we're undoing that right now."),
    hear("B1", "Wann läuft es wieder? Ich brauche eine Uhrzeit!", "When will it be working again? I need a time!"),
    say("B2", "Jede Zeit wäre im Moment geraten. Versprechen kann ich Ihnen, dass ich Sie um halb zehn wieder anrufe.", "Any time I gave you now would be a guess. What I can promise is that I'll call you again at half past nine."),
    hear("B2", "Und was sage ich den Leuten, die gerade bestellen wollen?", "And what do I tell the people who are trying to order right now?"),
    say("B2", "Schreiben Sie oben auf die Seite, dass das Bezahlen heute Morgen gestört ist und der Warenkorb gespeichert bleibt.", "Put at the top of the page that there's a problem with payments this morning and that the basket stays saved."),
    hear("B1", "Gehen uns Bestellungen verloren?", "Are we losing orders?"),
    say("B1", "Die von gestern sind alle da. Ob heute Morgen etwas fehlt, prüfen wir, sobald es wieder läuft.", "Yesterday's are all there. Whether anything is missing from this morning, we'll check as soon as it's running again."),
    hear("B1", "Es ist halb zehn. Gibt es etwas Neues?", "It's half past nine. Is there any news?"),
    say("B1", "Ja, seit fünf Minuten kann man wieder bezahlen. Machen Sie bitte selbst eine Testbestellung.", "Yes, for the past five minutes payment has been working again. Please place a test order yourself."),
    hear("A2", "Es geht! Schicken Sie mir bis morgen bitte einen kurzen Bericht.", "It works! Please send me a short report by tomorrow."),
  ],
  [
    { id: "woran", heard: 4, right: 5, wrong: [9, 3, ["user-requirements", 13]], lesson: "question-word", listen: { word: "woran", means: "what … caused by" } },
    { id: "wann-wieder", heard: 6, right: 7, wrong: [3, 9, ["user-requirements", 13]], lesson: "question-word", listen: { word: "Uhrzeit", means: "time of day" } },
    { id: "was-sagen-leuten", heard: 8, right: 9, wrong: [1, ["user-requirements", 13], ["user-requirements", 3]], lesson: "question-word", listen: { word: "den Leuten", means: "to the people" } },
    { id: "verloren", heard: 10, right: 11, wrong: [9, 7, ["user-requirements", 1]], lesson: "yes-no", listen: { word: "verloren", means: "lost" } },
  ],
);
