import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-return",
  [
    hear("B1", "This kettle has been leaking since yesterday. I want my money back!", "Dieser Wasserkocher rinnt seit gestern. Ich will mein Geld zurück!"),
    say("A2", "I'm sorry, that's really annoying. May I take a look?", "Das tut mir leid, das ist wirklich ärgerlich. Darf ich ihn mir ansehen?"),
    hear("A2", "Here. This morning there was water all over my counter.", "Hier. Heute Morgen war die ganze Küchenablage voll Wasser."),
    say("A2", "Yes, I can see the crack at the bottom. Do you have the receipt?", "Ja, ich sehe den Riss am Boden. Haben Sie die Quittung?"),
    hear("B1", "No, I threw it out. Who keeps a receipt for a kettle?", "Nein, die habe ich weggeworfen. Wer behält denn eine Quittung für einen Wasserkocher?"),
    say("B1", "That happens a lot. When did you buy it, and how did you pay?", "Das kommt oft vor. Wann haben Sie ihn gekauft, und wie haben Sie bezahlt?"),
    hear("B1", "Three weeks ago, by card. How long is this going to take? There are four people behind me.", "Vor drei Wochen, mit Karte. Wie lange dauert das noch? Hinter mir stehen vier Leute."),
    say("A2", "Just a minute. If you can find the payment on your phone, that's enough for me.", "Nur eine Minute. Wenn Sie die Zahlung auf dem Handy finden, genügt mir das."),
    hear("A2", "Hang on. Here, on the third, 59.90. So do I get my money back?", "Moment. Hier, am dritten, 59.90. Bekomme ich also mein Geld zurück?"),
    say("B1", "Not in cash without the receipt. But I can give you a new one right now, or store credit.", "Ohne Quittung nicht in bar. Aber ich kann Ihnen sofort einen neuen geben oder einen Gutschein."),
    hear("B1", "The same one? So it can leak again in three weeks?", "Den gleichen? Damit er in drei Wochen wieder rinnt?"),
    say("B1", "Then I'd take the credit. You can pick a different one today, or come back when you have more time.", "Dann würde ich den Gutschein nehmen. Sie können heute einen anderen aussuchen oder wiederkommen, wenn Sie mehr Zeit haben."),
    hear("B1", "How long is the credit good for?", "Wie lange ist der Gutschein gültig?"),
    say("A2", "Two years, for everything in the store. I'll write my name on it, in case you have a question.", "Zwei Jahre, für alles im Laden. Ich schreibe meinen Namen darauf, falls Sie eine Frage haben."),
    hear("A2", "All right, I'll take that. Sorry I got so loud.", "Gut, den nehme ich. Entschuldigen Sie, dass ich laut geworden bin."),
  ],
  [
    { id: "how-long", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "take", means: "dauern" } },
    { id: "money-back", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "word", listen: { word: "get my money back", means: "mein Geld zurückbekommen" } },
    { id: "leak-again", heard: 10, right: 11, wrong: [3, 7, 13], lesson: "word", listen: { word: "leak", means: "rinnen, undicht sein" } },
    { id: "good-for", heard: 12, right: 13, wrong: [1, 3, 5], lesson: "word", listen: { word: "good for", means: "gültig" } },
  ],
);
