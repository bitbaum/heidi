import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "dinner-guests",
  [
    say("A2", "Would you like to come over for dinner on Saturday?", "Möchtest du am Samstag zu mir zum Nachtessen kommen?"),
    hear("A1", "I'd love to! What can I bring?", "Sehr gern! Was kann ich mitbringen?"),
    say("A1", "Just yourself. Is there anything you don't eat?", "Nur dich selbst. Gibt es etwas, das du nicht isst?"),
    hear("A2", "No meat, but fish is fine. See you at seven, then.", "Kein Fleisch, aber Fisch geht. Dann bis um sieben."),
    say("A2", "Come in, come in! Let me take your coat.", "Komm rein, komm rein! Gib mir deinen Mantel."),
    hear("A2", "It smells wonderful in here. What are you making?", "Hier riecht es wunderbar. Was kochst du?"),
    say("A2", "My grandmother's lentil stew. It's been on the stove since noon.", "Den Linseneintopf meiner Grossmutter. Er steht seit dem Mittag auf dem Herd."),
    hear("A2", "Then let's drink to your grandmother. Cheers! Where did she live?", "Dann trinken wir auf deine Grossmutter. Zum Wohl! Wo hat sie gelebt?"),
    say("A2", "On a farm without electricity. I spent every summer there. And you, where did you grow up?", "Auf einem Bauernhof ohne Strom. Dort war ich jeden Sommer. Und du, wo bist du aufgewachsen?"),
    hear("B1", "Above a bakery in Krakow. I woke up to the smell of bread every day.", "Über einer Bäckerei in Krakau. Ich bin jeden Tag mit dem Duft von Brot aufgewacht."),
    say("A2", "How lovely! Would you like some more? There's plenty.", "Wie schön! Möchtest du noch etwas? Es hat genug."),
    hear("B1", "Just a little. Oh no, now I've spilled wine on your tablecloth!", "Nur ein wenig. Oh nein, jetzt habe ich Wein auf dein Tischtuch geschüttet!"),
    say("A2", "Don't worry, it's seen worse. I'll get some salt.", "Macht nichts, das hat schon Schlimmeres erlebt. Ich hole Salz."),
    hear("A2", "Is it that late already? My last train leaves at ten to twelve!", "Ist es schon so spät? Mein letzter Zug fährt um zehn vor zwölf!"),
    say("A2", "Then we'd better hurry. I'll walk you to the station.", "Dann müssen wir uns beeilen. Ich begleite dich zum Bahnhof."),
    hear("A2", "Thank you for a wonderful evening. Next time you're coming to my place!", "Danke für den wunderbaren Abend. Nächstes Mal kommst du zu mir!"),
  ],
  [
    { id: "bring", heard: 1, right: 2, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "bring", means: "mitbringen" } },
    { id: "making", heard: 5, right: 6, wrong: [4, 12, 14], lesson: "question-word", listen: { word: "making", means: "kochen, zubereiten" } },
    { id: "she-live", heard: 7, right: 8, wrong: [6, 12, 14], lesson: "question-word", listen: { word: "Where", means: "wo" } },
    { id: "last-train", heard: 13, right: 14, wrong: [6, 10, 12], lesson: "word", listen: { word: "last train", means: "letzter Zug" } },
  ],
);
