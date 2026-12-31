import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "networking",
  [
    say("A2", "Good evening. Is this the line for the wine or for the speaker?", "Guten Abend. Stehen die Leute hier für den Wein an oder für die Referentin?"),
    hear("A2", "For the wine, luckily. What did you think of the talk?", "Zum Glück für den Wein. Wie fanden Sie den Vortrag?"),
    say("B1", "I liked the part about small companies. The rest went over my head.", "Der Teil über kleine Firmen hat mir gefallen. Beim Rest bin ich nicht mitgekommen."),
    hear("A2", "Same here. So what brings you here tonight?", "Geht mir auch so. Und was führt Sie heute Abend hierher?"),
    say("B1", "I just changed jobs, and I hardly know anyone in the field yet.", "Ich habe gerade die Stelle gewechselt und kenne in der Branche noch fast niemanden."),
    hear("A2", "Oh, really? What's the new job?", "Ach ja? Was ist das für eine neue Stelle?"),
    say("B1", "I help hospitals buy less and throw away less. How about you?", "Ich helfe Spitälern, weniger einzukaufen und weniger wegzuwerfen. Und Sie?"),
    hear("B1", "I'm with a startup in Lausanne. We make surgical gowns you can wash.", "Ich bin bei einem Start-up in Lausanne. Wir machen Operationskittel, die man waschen kann."),
    say("B1", "Then we really should talk. Who's buying them right now?", "Dann sollten wir unbedingt reden. Wer kauft sie zurzeit?"),
    hear("B1", "Just two hospitals so far. Could you introduce me to somebody at yours?", "Erst zwei Spitäler. Könnten Sie mich bei Ihnen jemandem vorstellen?"),
    say("B2", "I can't promise anything, but I'll ask my boss. Do you have a card?", "Versprechen kann ich nichts, aber ich frage meine Chefin. Haben Sie eine Karte?"),
    hear("A2", "I just gave away my last one. Do you want me to put my number in your phone?", "Die letzte ist gerade weg. Soll ich meine Nummer in Ihr Handy tippen?"),
    say("A2", "Yes, here you go. I'll text you tomorrow, so you'll have mine too.", "Ja, bitte sehr. Ich schreibe Ihnen morgen, dann haben Sie meine auch."),
    hear("A2", "Perfect. Have you tried the little cheese tarts?", "Perfekt. Haben Sie die Käseküchlein schon probiert?"),
    say("B1", "Not yet, I'll go and get one. It was really nice meeting you.", "Noch nicht, ich hole mir gleich eines. Es war schön, Sie kennenzulernen."),
  ],
  [
    { id: "the-talk", heard: 1, right: 2, wrong: [6, 10, 12], lesson: "question-word", listen: { word: "think of", means: "finden, halten von" } },
    { id: "brings-you", heard: 3, right: 4, wrong: [2, 10, 12], lesson: "question-word", listen: { word: "brings you here", means: "Sie hierher führt" } },
    { id: "new-job", heard: 5, right: 6, wrong: [2, 12, 14], lesson: "question-word", listen: { word: "job", means: "Stelle" } },
    { id: "cheese-tarts", heard: 13, right: 14, wrong: [4, 6, 8], lesson: "yes-no", listen: { word: "tried", means: "probiert" } },
  ],
);
