import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-safety",
  [
    hear("A2", "Morning! Before you touch anything: goggles on, coat closed, hair tied back.", "Morgen! Bevor du etwas anfasst: Brille auf, Kittel zu, Haare zusammen."),
    say("A2", "OK. Do I wear the gloves all the time too?", "Gut. Trage ich die Handschuhe auch die ganze Zeit?"),
    hear("B1", "Only at the bench. Take them off before you open a door or pick up the phone.", "Nur am Arbeitstisch. Zieh sie aus, bevor du eine Tür aufmachst oder das Telefon nimmst."),
    say("A2", "Good to know. What's that green thing next to the sink?", "Gut zu wissen. Was ist das Grüne da neben dem Waschbecken?"),
    hear("B1", "The eyewash station. If something gets in your eyes, go there at once, rinse, keep rinsing and shout.", "Die Augendusche. Wenn dir etwas in die Augen kommt, geh sofort hin, spüle, spüle weiter und ruf laut."),
    say("A2", "Sorry, that was fast. I rinse first and shout after that?", "Entschuldige, das ging schnell. Zuerst spülen und danach rufen?", { skill: "clarify" }),
    hear("A2", "Both at the same time! Somebody will come to you. Now, what do you never bring in here?", "Beides gleichzeitig! Es kommt dann jemand zu dir. Also, was bringst du nie hier herein?"),
    say("A2", "Food and drinks. Is my water bottle OK if it's closed?", "Essen und Getränke. Geht meine Wasserflasche, wenn sie zu ist?"),
    hear("A2", "No, leave it outside. Careful, that bottle's tipping over! What do you do now?", "Nein, lass sie draussen. Achtung, die Flasche da kippt um! Was machst du jetzt?"),
    say("B1", "I step back, warn everybody and call the safety officer. What was in it?", "Ich trete zurück, warne alle und rufe die Sicherheitsbeauftragte an. Was war darin?"),
    hear("B1", "Just alcohol, for cleaning. And do you wipe it up by yourself?", "Nur Alkohol zum Putzen. Und wischst du es selbst auf?"),
    say("A2", "No, not on my first day. I keep the others away until she's here.", "Nein, nicht am ersten Tag. Ich halte die anderen fern, bis sie da ist."),
    hear("A2", "Exactly. Her number's on the red sticker, on every phone.", "Genau. Ihre Nummer steht auf dem roten Kleber, auf jedem Telefon."),
    say("A1", "Red sticker, OK. Thank you, that was a lot!", "Roter Kleber, gut. Danke, das war viel!"),
    hear("A2", "You did fine. Most people reach for a paper towel first.", "Du hast das gut gemacht. Die meisten greifen zuerst zum Haushaltpapier."),
  ],
  [
    { id: "never-bring", heard: 6, right: 7, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "bring in", means: "hereinbringen" } },
    { id: "tipping", heard: 8, right: 9, wrong: [3, 7, 13], lesson: "question-word", listen: { word: "tipping over", means: "umkippen" } },
    { id: "wipe", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "word", listen: { word: "wipe it up", means: "es aufwischen" } },
  ],
);
