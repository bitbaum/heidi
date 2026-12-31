import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-return",
  [
    hear("B1", "Dieser Wasserkocher ist kaputt! Seit gestern läuft unten Wasser heraus.", "This kettle is broken! Since yesterday water has been running out at the bottom."),
    say("B1", "Das geht natürlich nicht. Gut, dass Sie ihn gebracht haben. Stellen Sie ihn bitte hier auf das Tuch.", "That's not right, of course. Good that you brought it in. Please put it here on the cloth."),
    hear("A2", "Ich will mein Geld zurück. Und ich stehe hier schon zehn Minuten!", "I want my money back. And I've been standing here for ten minutes!"),
    say("A2", "Es tut mir leid, dass Sie warten mussten. Haben Sie die Quittung dabei?", "I'm sorry you had to wait. Do you have the receipt with you?"),
    hear("B1", "Nein, die habe ich weggeworfen. Wer behält denn so etwas?", "No, I threw it away. Who keeps things like that?"),
    say("A2", "Das passiert vielen. Wann haben Sie ihn gekauft, und haben Sie mit Karte bezahlt?", "That happens to lots of people. When did you buy it, and did you pay by card?"),
    hear("B1", "Im November, mit der Karte. Warum ist das wichtig?", "In November, by card. Why does that matter?"),
    say("B1", "Dann finde ich den Kauf im System. Ohne Quittung geben wir kein Bargeld zurück, aber umtauschen darf ich ihn.", "Then I can find the purchase in the system. Without a receipt we don't give cash back, but I'm allowed to exchange it."),
    hear("B1", "Und wenn der neue auch wieder rinnt?", "And if the new one leaks as well?"),
    say("B1", "Dann bekommen Sie einen Gutschein über den ganzen Preis. Das schreibe ich Ihnen auf den neuen Beleg.", "Then you get a voucher for the full price. I'll write that on the new receipt for you."),
    hear("A2", "Also gut. Haben Sie den gleichen noch?", "All right then. Do you still have the same one?"),
    say("A2", "In Weiss leider nicht mehr, nur in Schwarz. Er kostet gleich viel.", "Not in white any more, I'm afraid, only in black. It costs the same."),
    hear("A2", "Schwarz gefällt mir sogar besser.", "I actually like black better."),
    say("A2", "Hier ist der neue Beleg. Machen Sie am besten gleich ein Foto davon.", "Here's the new receipt. It's best to take a photo of it right away."),
  ],
  [
    { id: "warum-wichtig", heard: 6, right: 7, wrong: [1, 13, 11], lesson: "question-word", listen: { word: "Warum", means: "why" } },
    { id: "rinnt-wieder", heard: 8, right: 9, wrong: [5, 11, 13], lesson: "question-word", listen: { word: "rinnt", means: "leaks" } },
    { id: "den-gleichen", heard: 10, right: 11, wrong: [9, 5, 1], lesson: "yes-no", listen: { word: "den gleichen", means: "the same one" } },
  ],
);
