import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "negotiation",
  [
    say("B1", "Ihre Jacken gefallen uns, aber die Offerte liegt zwölf Prozent über unserem Budget.", "We like your jackets, but the quote is twelve per cent over our budget."),
    hear("B1", "An welchen Preis haben Sie denn gedacht?", "What price did you have in mind?"),
    say("B1", "43 statt 48 Franken pro Stück. Dann könnte ich heute zusagen.", "43 francs apiece instead of 48. Then I could say yes today."),
    hear("B2", "Bei 300 Stück geht das leider nicht. Daran verdiene ich nichts mehr.", "With 300 pieces I'm afraid that isn't possible. I wouldn't make anything on it."),
    say("B2", "Und wenn wir die Jacken für nächstes Jahr gleich mitbestellen, also 400 Stück?", "And if we order next year's jackets at the same time, so 400 pieces?"),
    hear("B2", "Dann könnte ich auf 45 Franken gehen, wenn Sie innert zehn Tagen bezahlen. Ist das machbar?", "Then I could go down to 45 francs, if you pay within ten days. Is that doable?"),
    say("B2", "Zehn Tage sind für unsere Buchhaltung zu knapp. Bei 30 Tagen bin ich mit 45 Franken einverstanden.", "Ten days are too tight for our accounts department. With 30 days I agree to 45 francs."),
    hear("B2", "Da kommen Sie mir aber nicht weit entgegen. Was bieten Sie mir dafür?", "That's not meeting me very far. What do you offer me in return?"),
    say("B2", "Sie dürfen alles auf einmal liefern. So sparen Sie zwei Fahrten.", "You may deliver everything in one go. That saves you two trips."),
    hear("B1", "Das hilft mir tatsächlich. Und das Logo?", "That does help me. And the logo?"),
    say("B2", "Das Logo muss im Preis inbegriffen sein, sonst lohnt es sich für uns nicht.", "The logo has to be included in the price, otherwise it isn't worth it for us."),
    hear("B1", "Also gut, abgemacht. Können Sie das bitte nochmals zusammenfassen?", "All right then, it's a deal. Could you sum that up again, please?"),
    say("B1", "400 Jacken mit Logo zu 45 Franken, zahlbar innert 30 Tagen, geliefert Anfang Mai.", "400 jackets with logo at 45 francs, payable within 30 days, delivered at the beginning of May."),
    hear("B1", "Stimmt genau. Die Bestätigung schicke ich Ihnen morgen früh.", "That's exactly right. I'll send you the confirmation tomorrow morning."),
  ],
  [
    { id: "welcher-preis", heard: 1, right: 2, wrong: [10, 8, ["interview-trade", 8]], lesson: "question-word", listen: { word: "Preis", means: "price" } },
    { id: "dafuer", heard: 7, right: 8, wrong: [10, ["interview-phone", 7], ["interview-phone", 9]], lesson: "question-word", listen: { word: "dafür", means: "in return" } },
    { id: "logo", heard: 9, right: 10, wrong: [6, 8, ["interview-trade", 6]], lesson: "question-word", listen: { word: "Logo", means: "logo" } },
  ],
);
