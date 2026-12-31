import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-advice",
  [
    say("B1", "You said on the phone that you've inherited some money. What would you like it to do for you?", "Sie haben am Telefon gesagt, dass Sie Geld geerbt haben. Was möchten Sie damit erreichen?"),
    hear("B1", "I'm not sure. It's 80,000 francs from my aunt, and I don't want to lose a single one of them.", "Ich weiss es nicht recht. Es sind 80 000 Franken von meiner Tante, und ich will keinen einzigen davon verlieren."),
    say("B1", "I understand. Will you need any of it in the next few years?", "Das verstehe ich. Brauchen Sie in den nächsten Jahren etwas davon?"),
    hear("B1", "We need a new heating system the year after next. That'll be around 25,000.", "Übernächstes Jahr brauchen wir eine neue Heizung. Das macht etwa 25 000."),
    say("B2", "Then that part stays in a savings account. We shouldn't take any risk with it.", "Dann bleibt dieser Teil auf einem Sparkonto. Damit sollten wir kein Risiko eingehen."),
    hear("B1", "And the rest? My brother keeps telling me to buy stocks.", "Und der Rest? Mein Bruder sagt ständig, ich solle Aktien kaufen."),
    say("B2", "There are two ways. With a fixed-term deposit you know today what you'll get. A fund can earn more, but it can also fall.", "Es gibt zwei Wege. Bei einer festen Laufzeit wissen Sie heute, was Sie bekommen. Ein Fonds kann mehr einbringen, aber auch sinken."),
    hear("B1", "Fall by how much? Give me a number.", "Um wie viel sinken? Nennen Sie mir eine Zahl."),
    say("B2", "In a bad year, 55,000 may turn into 45,000. That's why you'd have to leave it there for ten years or so.", "In einem schlechten Jahr können aus 55 000 auch 45 000 werden. Darum müssten Sie es etwa zehn Jahre liegen lassen."),
    hear("B2", "Ten thousand gone, just like that? I wouldn't sleep at night.", "Zehntausend einfach weg? Da könnte ich nicht mehr schlafen."),
    say("B2", "Then let's take that seriously. How would you feel about putting only 10,000 into the fund?", "Dann nehmen wir das ernst. Was halten Sie davon, nur 10 000 in den Fonds zu legen?"),
    hear("B1", "That sounds better. And what do you charge for all this?", "Das klingt besser. Und was verlangen Sie für das alles?"),
    say("B1", "The fixed-term deposit costs you nothing. The fund costs 1.2 percent a year, so 120 francs on that sum.", "Die feste Laufzeit kostet Sie nichts. Der Fonds kostet 1,2 Prozent im Jahr, bei diesem Betrag also 120 Franken."),
    hear("B1", "I'd like to talk it over with my wife first.", "Ich möchte es zuerst mit meiner Frau besprechen."),
    say("B1", "Please do. Take these two pages home, and let's meet again on the 14th at five.", "Tun Sie das. Nehmen Sie diese zwei Seiten mit nach Hause, und wir sehen uns am 14. um fünf wieder."),
  ],
  [
    { id: "rest", heard: 5, right: 6, wrong: [14, ["interview-bank", 5], ["interview-bank", 13]], lesson: "word", listen: { word: "stocks", means: "Aktien" } },
    { id: "how-much", heard: 7, right: 8, wrong: [4, 14, ["interview-bank", 3]], lesson: "question-word", listen: { word: "how much", means: "wie viel, um wie viel" } },
    { id: "charge", heard: 11, right: 12, wrong: [4, 8, 14], lesson: "word", listen: { word: "charge", means: "verlangen (Geld)" } },
  ],
);
