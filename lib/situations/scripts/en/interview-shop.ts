import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-shop",
  [
    hear("A2", "You wrote that you're a customer here. What do you like about our store?", "Sie haben geschrieben, dass Sie bei uns einkaufen. Was gefällt Ihnen an unserem Laden?"),
    say("A2", "Your people know their products. Somebody once showed me how to sharpen a knife, and since then I've been coming back.", "Ihre Leute kennen die Produkte. Jemand hat mir einmal gezeigt, wie man ein Messer schleift, und seither komme ich immer wieder."),
    hear("A2", "What have you done with customers so far?", "Was haben Sie bisher mit Kundschaft gemacht?"),
    say("A2", "Four years at a bakery. I sold bread, ran the register and opened the store at six.", "Vier Jahre in einer Bäckerei. Ich habe Brot verkauft, die Kasse gemacht und um sechs den Laden geöffnet."),
    hear("A2", "I need somebody for two Saturdays a month. Does that work for you?", "Ich brauche jemanden für zwei Samstage im Monat. Geht das für Sie?"),
    say("A2", "Yes, two are fine. Just not the first Saturday, because I coach a kids' team then.", "Ja, zwei sind gut. Nur nicht der erste Samstag, da trainiere ich eine Kindermannschaft."),
    hear("B1", "That's easy to arrange. Now, it's closing time, and the register is 40 francs short. What do you do?", "Das lässt sich gut einrichten. Nun ist Ladenschluss, und in der Kasse fehlen 40 Franken. Was machen Sie?"),
    say("B1", "I count again and go through the receipts. If it's still short, I write it down and tell you the same evening.", "Ich zähle nochmals und gehe die Belege durch. Wenn es immer noch fehlt, schreibe ich es auf und sage es Ihnen noch am selben Abend."),
    hear("B1", "You wouldn't just put in your own money?", "Sie würden nicht einfach eigenes Geld hineinlegen?"),
    say("B1", "No, because then nobody would look for the mistake.", "Nein, denn dann würde niemand den Fehler suchen."),
    hear("A2", "Good answer. Is there anything you'd like to know?", "Gute Antwort. Möchten Sie noch etwas wissen?"),
    say("A2", "Yes. How many of us are in the store, and how do the breaks work?", "Ja. Zu wievielt sind wir im Laden, und wie sind die Pausen geregelt?"),
    hear("A2", "Three during the week, five on Saturdays. You get an hour at noon and fifteen minutes in the afternoon.", "Unter der Woche drei, am Samstag fünf. Sie haben über Mittag eine Stunde und am Nachmittag fünfzehn Minuten."),
    say("A2", "That sounds good. When could I come in for a trial day?", "Das klingt gut. Wann könnte ich zum Schnuppern kommen?"),
    hear("A2", "On Thursday, from one to six. Wear dark pants. We'll give you the apron.", "Am Donnerstag, von eins bis sechs. Ziehen Sie dunkle Hosen an, die Schürze bekommen Sie von uns."),
  ],
  [
    { id: "customers", heard: 2, right: 3, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "customers", means: "Kundschaft" } },
    { id: "saturdays", heard: 4, right: 5, wrong: [3, 7, 9], lesson: "yes-no", listen: { word: "Saturdays", means: "Samstage" } },
    { id: "short", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "word", listen: { word: "short", means: "zu wenig, es fehlt etwas" } },
    { id: "own-money", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "word", listen: { word: "your own money", means: "Ihr eigenes Geld" } },
  ],
);
