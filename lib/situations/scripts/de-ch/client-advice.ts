import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-advice",
  [
    say("B1", "Bevor wir über Produkte reden: Wofür soll das Geld einmal da sein, Frau Camenzind?", "Before we talk about products: what is the money meant for one day, Ms Camenzind?"),
    hear("B1", "Ich habe von meiner Tante 80 000 Franken geerbt. Ich möchte nichts davon verlieren.", "I've inherited 80,000 francs from my aunt. I don't want to lose any of it."),
    say("B1", "Das verstehe ich gut. Wann brauchen Sie das Geld wieder?", "I quite understand that. When will you need the money again?"),
    hear("B1", "Einen Teil in drei Jahren, für eine neue Küche. Den Rest vielleicht erst in fünfzehn.", "Part of it in three years, for a new kitchen. The rest perhaps not for fifteen."),
    say("B2", "Dann trennen wir das. Die 30 000 Franken für die Küche bleiben auf dem Sparkonto.", "Then we'll keep the two apart. The 30,000 francs for the kitchen stay in the savings account."),
    hear("A2", "Und was mache ich mit den anderen 50 000?", "And what do I do with the other 50,000?"),
    say("B2", "Da sehe ich zwei Wege: Obligationen schwanken weniger, bringen aber auch wenig. Ein gemischter Fonds kann mehr bringen und stärker fallen.", "I see two ways: bonds go up and down less, but don't bring in much either. A mixed fund can bring in more, and fall further."),
    hear("B1", "Wie stark kann so ein Fonds fallen?", "How far can a fund like that fall?"),
    say("B2", "In einem schlechten Jahr vielleicht um ein Fünftel. Aus 50 000 Franken werden dann 40 000. Schlafen Sie da noch ruhig?", "In a bad year perhaps by a fifth. Then 50,000 francs turn into 40,000. Would you still sleep well?"),
    hear("B1", "Ehrlich gesagt, nein. Mit der Hälfte vielleicht. Und was kostet mich das bei Ihnen?", "To be honest, no. With half of it, perhaps. And what does that cost me with you?"),
    say("B1", "Beim Fonds 1,2 Prozent im Jahr, also 300 Franken bei 25 000. Bei den Obligationen ist es die Hälfte.", "For the fund 1.2 per cent a year, so 300 francs on 25,000. For the bonds it's half that."),
    hear("B1", "Das muss ich zuerst mit meinem Mann besprechen.", "I have to talk that over with my husband first."),
    say("B1", "Unbedingt. Ich gebe Ihnen beides auf einer Seite mit. Passt es Ihnen beiden am 14. März um 17 Uhr?", "Please do. I'll give you both options on one page. Does 14 March at 5 pm suit you both?"),
    hear("B1", "Ja, das geht. Muss ich bis dahin etwas unterschreiben?", "Yes, that works. Do I have to sign anything before then?"),
    say("A2", "Nein, gar nichts. Bringen Sie einfach Ihre Fragen mit.", "No, nothing at all. Just bring your questions."),
  ],
  [
    { id: "die-anderen", heard: 5, right: 6, wrong: [2, ["claim-call", 8], ["claim-call", 14]], lesson: "question-word", listen: { word: "den anderen", means: "the others" } },
    { id: "wie-stark", heard: 7, right: 8, wrong: [14, 4, 0], lesson: "question-word", listen: { word: "Wie stark", means: "how far" } },
    { id: "was-kostet", heard: 9, right: 10, wrong: [6, 4, ["unusual-payment", 11]], lesson: "question-word", listen: { word: "kostet", means: "costs" } },
    { id: "unterschreiben", heard: 13, right: 14, wrong: [8, 4, ["unusual-payment", 5]], lesson: "yes-no", listen: { word: "unterschreiben", means: "sign" } },
  ],
);
