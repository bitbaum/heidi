import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "join-club",
  [
    say("A1", "Hallo, ich bin Deniz. Ist hier das Training vom Unihockey?", "Hi, I'm Deniz. Is this the floorball training?"),
    hear("A2", "Ja, genau. Ich bin Flurina. Hast du schon einmal gespielt?", "Yes, that's right. I'm Flurina. Have you ever played before?"),
    say("A2", "Noch nie, nur Fussball. Darf ich trotzdem mitmachen?", "Never, only football. Can I join in anyway?"),
    hear("A2", "Klar! Bei uns spielen alle zusammen. Hast du Hallenschuhe dabei?", "Sure! Everybody plays together here. Have you got indoor shoes with you?"),
    say("A2", "Ich habe nur diese Turnschuhe. Gehen die auch?", "I only have these trainers. Are they all right too?"),
    hear("A2", "Leider nicht, die schwarze Sohle macht Streifen auf dem Boden. Welche Grösse hast du?", "I'm afraid not, the black soles leave marks on the floor. What size are you?"),
    say("A1", "Grösse 41.", "Size 41."),
    hear("A2", "Im Kasten hat es noch ein Paar. Nimm auch gleich einen Stock.", "There's another pair in the cupboard. Take a stick as well."),
    say("A2", "Super, danke. Wie oft trainiert ihr?", "Great, thanks. How often do you train?"),
    hear("A2", "Immer am Mittwoch um acht. In den Schulferien ist die Halle zu.", "Every Wednesday at eight. In the school holidays the hall is closed."),
    say("A2", "Und was kostet es im Jahr?", "And what does it cost a year?"),
    hear("A2", "180 Franken. Die ersten drei Trainings sind gratis.", "180 francs. The first three sessions are free."),
    say("A2", "Gut, dann komme ich nächste Woche wieder. Es macht Spass!", "Good, then I'll come again next week. It's fun!"),
    hear("A1", "Schön! Wir gehen noch etwas trinken. Kommst du mit?", "Lovely! We're going for a drink. Are you coming?"),
    say("A2", "Ja, gern. Aber nicht lange, ich muss morgen um sechs aufstehen.", "Yes, I'd love to. But not for long, I have to get up at six tomorrow."),
    hear("A2", "Kein Problem. Und beim ersten Mal zahlt bei uns der Verein.", "No problem. And the first time, the club pays."),
  ],
  [
    { id: "schon-gespielt", heard: 1, right: 2, wrong: [4, 10, 14], lesson: "yes-no", listen: { word: "schon einmal", means: "ever" } },
    { id: "hallenschuhe", heard: 3, right: 4, wrong: [6, 12, ["difficult-feedback", 10]], lesson: "yes-no", listen: { word: "Hallenschuhe", means: "indoor shoes" } },
    { id: "kommst-du-mit", heard: 13, right: 14, wrong: [2, 4, ["dinner-guests", 0]], lesson: "offer", listen: { word: "mit", means: "along" } },
  ],
);
