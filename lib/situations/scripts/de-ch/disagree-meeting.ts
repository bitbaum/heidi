import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "disagree-meeting",
  [
    hear("B1", "Nächstes Traktandum: Wir zeigen den Kinderwagen im März an der Messe. Sind alle dafür?", "Next item: we show the pram at the trade fair in March. Is everyone in favour?"),
    say("B1", "Ich sehe das anders. Für mich ist der März zu früh.", "I see it differently. For me March is too early."),
    hear("B1", "Zu früh? Was fehlt denn noch?", "Too early? What's still missing?"),
    say("B1", "Zwei Dinge: Die Bremse klemmt bei jedem zehnten Modell, und die Anleitung gibt es erst auf Deutsch.", "Two things: the brake jams on every tenth model, and the instructions exist only in German so far."),
    hear("B2", "Aber die Konkurrenz wartet nicht auf uns.", "But the competition isn't waiting for us."),
    say("B2", "Das ist mir klar. Trotzdem: Eine schlechte Bremse schadet uns mehr als ein halbes Jahr Verspätung.", "I realise that. Even so, a bad brake does us more harm than half a year's delay."),
    hear("B1", "Und der Stand? Den haben wir schon bezahlt, immerhin 6000 Franken.", "And the stand? We've already paid for it, 6,000 francs after all."),
    say("B2", "Den nutzen wir. Wir zeigen einen Prototyp, nehmen aber noch keine Bestellungen an.", "We'll use it. We show a prototype but don't take any orders yet."),
    hear("B1", "Und was sagen wir, wenn ihn jemand sofort kaufen will?", "And what do we say if somebody wants to buy it on the spot?"),
    say("B1", "Wir notieren die Adresse und melden uns im September, sobald er im Laden steht.", "We take down the address and get in touch in September, as soon as it's in the shops."),
    hear("B1", "Damit kann ich leben. Wer kümmert sich um die Bremse?", "I can live with that. Who will take care of the brake?"),
    say("A2", "Das übernehme ich. Den Test machen wir in der letzten Februarwoche.", "I'll do that. We'll run the test in the last week of February."),
    hear("A2", "Gut, dann ist das beschlossen. Weiter zum nächsten Punkt.", "Good, then that's decided. On to the next item."),
  ],
  [
    { id: "alle-dafuer", heard: 0, right: 1, wrong: [11, 9, ["interview-phone", 5]], lesson: "yes-no", listen: { word: "dafür", means: "in favour" } },
    { id: "was-fehlt-noch", heard: 2, right: 3, wrong: [7, 9, ["interview-care", 1]], lesson: "question-word", listen: { word: "fehlt", means: "is missing" } },
    { id: "sofort-kaufen", heard: 8, right: 9, wrong: [11, ["difficult-feedback", 10], ["interview-care", 5]], lesson: "question-word", listen: { word: "sofort kaufen", means: "buy on the spot" } },
    { id: "wer-bremse", heard: 10, right: 11, wrong: [7, 9, ["status-update", 9]], lesson: "question-word", listen: { word: "Wer", means: "who" } },
  ],
);
