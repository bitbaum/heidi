import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "customs-papers",
  [
    hear("B1", "Hier ist Bajrami. Ich stehe in Chiasso am Zoll und darf nicht weiterfahren.", "This is Bajrami. I'm at customs in Chiasso, and they won't let me drive on."),
    say("A2", "Was genau fehlt? Lesen Sie mir bitte vor, was auf dem Blatt steht.", "What exactly is missing? Please read me what it says on the sheet."),
    hear("B1", "«Gewicht stimmt nicht.» Auf der Rechnung stehen 840 Kilo, gewogen haben sie 1120.", "“Weight incorrect.” The invoice says 840 kilos; they weighed 1,120."),
    say("B1", "Also brauchen Sie eine neue Rechnung mit dem richtigen Gewicht. Fehlt sonst noch etwas?", "So you need a new invoice with the right weight. Is anything else missing?"),
    hear("B1", "Nein, nur das. Aber beim Absender nimmt niemand mehr ab.", "No, only that. But nobody is answering at the sender's any more."),
    say("B1", "Für solche Fälle habe ich eine Handynummer. Wie lange ist der Schalter bei Ihnen offen?", "I have a mobile number for cases like this. How long is the counter open where you are?"),
    hear("A2", "Bis sieben, und ein PDF reicht. Wohin schicken Sie es?", "Until seven, and a PDF is enough. Where will you send it?"),
    say("B1", "Auf Ihr Handy und direkt an den Schalter. Fragen Sie dort bitte nach der Mailadresse.", "To your phone and straight to the counter. Please ask them for the email address."),
    hear("B1", "Mache ich. Und wenn es heute nicht mehr klappt?", "I will. And if it doesn't work out today?"),
    say("B1", "Dann übernachten Sie dort, und wir bezahlen das Zimmer. Der Kundin gebe ich Bescheid.", "Then you stay there overnight, and we pay for the room. I'll let the customer know."),
    hear("B1", "Ich habe aber noch 200 Kilo Käse geladen. Was mache ich mit der Kühlung?", "But I've also got 200 kilos of cheese on board. What do I do about the cooling?"),
    say("B1", "Lassen Sie sie laufen, und schreiben Sie jede Stunde die Temperatur auf.", "Leave it running, and write down the temperature every hour."),
    hear("A2", "In Ordnung. Wann höre ich von Ihnen?", "All right. When will I hear from you?"),
    say("A2", "Um sechs, auch wenn ich die Rechnung noch nicht habe.", "At six, even if I don't have the invoice yet."),
    hear("A2", "Danke. Dann hole ich mir jetzt etwas zu essen.", "Thanks. Then I'll get myself something to eat now."),
  ],
  [
    { id: "wohin", heard: 6, right: 7, wrong: [11, 3, 13], lesson: "question-word", listen: { word: "Wohin", means: "where to" } },
    { id: "nicht-klappt", heard: 8, right: 9, wrong: [3, 1, 11], lesson: "question-word", listen: { word: "klappt", means: "works out" } },
    { id: "kuehlung", heard: 10, right: 11, wrong: [7, 1, 13], lesson: "question-word", listen: { word: "Kühlung", means: "cooling" } },
    { id: "wann-hoeren", heard: 12, right: 13, wrong: [1, 11, 3], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  ],
);
