import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-shop",
  [
    hear("A2", "Sie haben sich für unser Haushaltsgeschäft beworben. Kennen Sie den Laden?", "You've applied to our housewares shop. Do you know the place?"),
    say("A2", "Ja, ich kaufe hier selbst ein. Letzte Woche habe ich eine Pfanne geholt, und Ihre Kollegin hat mich sehr gut beraten.", "Yes, I shop here myself. Last week I got a frying pan, and your colleague gave me very good advice."),
    hear("A2", "Das freut mich. Haben Sie schon an einer Kasse gearbeitet?", "I'm glad. Have you worked at a till before?"),
    say("A2", "Ja, zwei Jahre in einer Papeterie. Bargeld, Karten, Gutscheine: Das kenne ich alles.", "Yes, two years in a stationery shop. Cash, cards, vouchers: I know all of that."),
    hear("B1", "Am Abend fehlen 20 Franken in der Kasse. Was machen Sie?", "In the evening the till is 20 francs short. What do you do?"),
    say("B1", "Ich zähle noch einmal und schaue die Belege an. Wenn es nicht stimmt, sage ich es Ihnen am gleichen Abend.", "I count again and look at the receipts. If it still doesn't add up, I tell you the same evening."),
    hear("A2", "Genau so möchte ich es. Ich brauche jemanden für zwei Samstage im Monat. Geht das?", "That's just how I want it. I need somebody for two Saturdays a month. Is that possible?"),
    say("A2", "Zwei gehen gut. Nur am ersten Samstag im Monat kann ich nicht, da singe ich im Chor.", "Two are fine. It's only the first Saturday of the month I can't do; I sing in a choir then."),
    hear("A2", "Das können wir einplanen. Was möchten Sie noch wissen?", "We can plan around that. What else would you like to know?"),
    say("A2", "Wie gross ist das Team, und wie lange ist die Pause?", "How big is the team, and how long is the break?"),
    hear("A2", "Wir sind zu sechst. Am Mittag haben Sie eine Stunde Pause, am Nachmittag eine Viertelstunde.", "There are six of us. You have an hour's break at noon and a quarter of an hour in the afternoon."),
    say("A2", "Gut. Kann ich zuerst einen Tag schnuppern?", "Good. Can I do a trial day first?"),
    hear("A2", "Ja, gern. Am Dienstag kommt neue Ware. Können Sie um halb neun hier sein?", "Yes, of course. New stock is coming in on Tuesday. Can you be here at half past eight?"),
    say("A2", "Ja, das geht. Was soll ich anziehen?", "Yes, that's fine. What should I wear?"),
    hear("A2", "Eine dunkle Hose und flache Schuhe. Die Schürze bekommen Sie von uns.", "Dark trousers and flat shoes. You'll get the apron from us."),
  ],
  [
    { id: "kasse-erfahrung", heard: 2, right: 3, wrong: [5, 7, ["interview-lab", 3]], lesson: "yes-no", listen: { word: "Kasse", means: "till" } },
    { id: "geld-fehlt", heard: 4, right: 5, wrong: [13, 9, 11], lesson: "question-word", listen: { word: "fehlen", means: "are missing" } },
    { id: "samstage", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "yes-no", listen: { word: "Samstage", means: "Saturdays" } },
    { id: "halb-neun", heard: 12, right: 13, wrong: [5, 3, ["interview-warehouse", 13]], lesson: "yes-no", listen: { word: "um halb neun", means: "at half past eight" } },
  ],
);
