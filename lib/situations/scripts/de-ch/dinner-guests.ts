import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "dinner-guests",
  [
    say("A2", "Hast du am Samstagabend Zeit? Ich möchte dich zum Nachtessen einladen.", "Are you free on Saturday evening? I'd like to invite you to dinner."),
    hear("A2", "Oh, sehr gern! Kann ich etwas mitbringen?", "Oh, I'd love to! Can I bring anything?"),
    say("A2", "Nur Hunger. Gibt es etwas, das du nicht isst?", "Just your appetite. Is there anything you don't eat?"),
    hear("A2", "Ich esse kein Fleisch, und Nüsse vertrage ich nicht.", "I don't eat meat, and I can't have nuts."),
    say("A2", "Gut, dass ich frage! Dann koche ich den Eintopf mit Linsen.", "Good thing I asked! Then I'll make the stew with lentils."),
    hear("A2", "Hallo! Entschuldige, ich bin zu spät. Das Tram ist einfach stehen geblieben.", "Hi! Sorry I'm late. The tram just stopped."),
    say("A2", "Macht nichts, das Essen ist noch warm. Was möchtest du trinken?", "Never mind, the food is still warm. What would you like to drink?"),
    hear("A1", "Ein Glas Weisswein, bitte. Zum Wohl!", "A glass of white wine, please. Cheers!"),
    say("A1", "Zum Wohl! Schön, dass du da bist.", "Cheers! It's lovely to have you here."),
    hear("A2", "Das schmeckt wunderbar. Woher hast du das Rezept?", "This tastes wonderful. Where did you get the recipe?"),
    say("A2", "Von meiner Grossmutter. Am Sonntag sassen bei ihr immer zwölf Leute am Tisch.", "From my grandmother. On Sundays there were always twelve people at her table."),
    hear("A2", "Bei uns gab es am Freitag Apfelwähe, und mein Bruder hat immer mein Stück gegessen.", "At our house there was apple tart on Fridays, and my brother always ate my piece."),
    say("A2", "Hier nimmt dir niemand etwas weg. Möchtest du noch ein wenig?", "Nobody takes anything away from you here. Would you like a little more?"),
    hear("A2", "Nein danke, ich kann nicht mehr. Oh, schon Mitternacht! Wann fährt der letzte Zug?", "No thanks, I'm full. Oh, it's midnight already! When does the last train leave?"),
    say("A2", "In zwanzig Minuten. Komm, ich begleite dich zum Bahnhof.", "In twenty minutes. Come on, I'll walk you to the station."),
    hear("A2", "Danke für den schönen Abend. Das nächste Mal essen wir bei mir.", "Thanks for the lovely evening. Next time we'll eat at my place."),
  ],
  [
    { id: "mitbringen", heard: 1, right: 2, wrong: [14, ["interview-trade", 14], ["interview-trade", 4]], lesson: "offer", listen: { word: "mitbringen", means: "bring" } },
    { id: "rezept", heard: 9, right: 10, wrong: [12, 4, ["interview-office", 11]], lesson: "question-word", listen: { word: "Woher", means: "where from" } },
    { id: "letzter-zug", heard: 13, right: 14, wrong: [6, 2, ["present-results", 6]], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  ],
);
