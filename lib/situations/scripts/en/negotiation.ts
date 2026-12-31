import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "negotiation",
  [
    hear("B1", "Have you had a chance to look at our quote?", "Konnten Sie unsere Offerte schon anschauen?"),
    say("B2", "I have. We like the chairs, but you're twelve percent over our budget.", "Ja. Die Stühle gefallen uns, aber Sie liegen zwölf Prozent über unserem Budget."),
    hear("B2", "Quality comes at a price, I'm afraid. What figure did you have in mind?", "Qualität hat leider ihren Preis. An welche Zahl haben Sie gedacht?"),
    say("B2", "310 francs a chair. We have another offer on the table at 305.", "310 Franken pro Stuhl. Uns liegt eine andere Offerte für 305 vor."),
    hear("B2", "I can't go that low, not for eighty chairs.", "So tief kann ich nicht gehen, nicht bei achtzig Stühlen."),
    say("B2", "What if we took a hundred and twenty? Could you meet us halfway then?", "Und wenn wir hundertzwanzig nehmen? Könnten Sie uns dann entgegenkommen?"),
    hear("B2", "At that volume, I could do 325.", "Bei dieser Menge wären 325 möglich."),
    say("B2", "Make it 318, and we'll pay within ten days instead of thirty.", "Sagen wir 318, dann zahlen wir innert zehn Tagen statt dreissig."),
    hear("B2", "You drive a hard bargain. All right, but delivery would be extra.", "Sie verhandeln hart. Also gut, aber die Lieferung käme noch dazu."),
    say("B2", "Then I'd have to run it by finance again. With delivery included, I can say yes today.", "Dann müsste ich nochmals zur Finanzabteilung. Mit Lieferung kann ich heute zusagen."),
    hear("B2", "Fine, I'll throw in the delivery. When do you need them by?", "Gut, die Lieferung geht auf uns. Bis wann brauchen Sie die Stühle?"),
    say("B1", "Half by April 10, the rest by the end of the month.", "Die Hälfte bis zum 10. April, den Rest bis Ende Monat."),
    hear("B1", "That works. Should we go over everything one more time?", "Das geht. Wollen wir alles noch einmal durchgehen?"),
    say("B2", "A hundred and twenty chairs at 318, delivery included, ten days to pay. Could you confirm that by email?", "Hundertzwanzig Stühle zu 318, Lieferung inbegriffen, zahlbar in zehn Tagen. Könnten Sie das per Mail bestätigen?"),
    hear("B1", "You'll have it within the hour. It's a pleasure doing business with you.", "Das haben Sie in einer Stunde. Es ist ein Vergnügen, mit Ihnen Geschäfte zu machen."),
  ],
  [
    { id: "quote", heard: 0, right: 1, wrong: [11, 13, 9], lesson: "word", listen: { word: "quote", means: "Offerte" } },
    { id: "figure", heard: 2, right: 3, wrong: [1, 11, 9], lesson: "question-word", listen: { word: "figure", means: "Zahl, Betrag" } },
    { id: "when-by", heard: 10, right: 11, wrong: [1, 3, 9], lesson: "question-word", listen: { word: "by", means: "bis (spätestens)" } },
    { id: "go-over", heard: 12, right: 13, wrong: [3, 11, 1], lesson: "word", listen: { word: "go over", means: "durchgehen" } },
  ],
);
