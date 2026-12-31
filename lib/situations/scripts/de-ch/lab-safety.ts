import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-safety",
  [
    hear("A2", "So, das ist dein Platz. Brille und Kittel trägst du hier immer, auch wenn du nur kurz etwas holst.", "Right, this is your place. You always wear goggles and a lab coat here, even if you're only fetching something."),
    say("A2", "Gut. Und die Handschuhe auch?", "OK. And the gloves too?"),
    hear("B1", "Nur beim Arbeiten. Bevor du die Türfalle oder das Telefon anfasst, ziehst du sie aus, sonst verteilst du alles.", "Only while you work. Before you touch the door handle or the phone you take them off, otherwise you spread everything."),
    say("A2", "Entschuldige, das war zu schnell. Wann ziehe ich die Handschuhe aus?", "Sorry, that was too fast. When do I take the gloves off?"),
    hear("A2", "Immer, bevor du etwas anfasst, das alle anfassen: Türen, Telefon, Tastatur.", "Always before you touch something that everybody touches: doors, phone, keyboard."),
    say("A2", "Jetzt ist es klar. Darf ich meine Wasserflasche hier hinstellen?", "Now it's clear. Can I put my water bottle here?"),
    hear("A2", "Nein, im Labor isst und trinkt niemand. Hast du noch etwas in der Tasche?", "No, nobody eats or drinks in the lab. Do you have anything else in your pocket?"),
    say("A2", "Nur einen Kaugummi, den werfe ich weg. Und was ist das grüne Schild neben dem Lavabo?", "Just some chewing gum; I'll throw it away. And what's the green sign next to the sink?"),
    hear("B1", "Das ist die Augendusche. Wenn dir etwas ins Auge spritzt, spülst du sofort und rufst laut um Hilfe.", "That's the eyewash. If something splashes into your eye, you rinse at once and call loudly for help."),
    say("B1", "Achtung, die Flasche! Sie ist umgekippt, es läuft auf den Boden!", "Look out, the bottle! It has tipped over, it's running onto the floor!"),
    hear("B1", "Ruhig bleiben. Was machst du jetzt zuerst?", "Stay calm. What do you do first now?"),
    say("B1", "Ich gehe zwei Schritte zurück, warne die anderen und rufe dich. Ich fasse nichts an.", "I take two steps back, warn the others and call you. I don't touch anything."),
    hear("B1", "Genau. Zum Glück ist es nur Seifenwasser. Welche Nummer rufst du an, wenn ich nicht da bin?", "Exactly. Luckily it's only soapy water. Which number do you call if I'm not here?"),
    say("B1", "Die vom roten Kleber beim Telefon. Ich sage, wo ich bin und was ausgelaufen ist.", "The one on the red sticker by the phone. I say where I am and what has leaked."),
    hear("A2", "Perfekt. Dann zeige ich dir jetzt den Notausgang.", "Perfect. Now I'll show you the emergency exit."),
  ],
  [
    { id: "tasche", heard: 6, right: 7, wrong: [11, 13, ["lab-deviation", 8]], lesson: "yes-no", listen: { word: "Tasche", means: "pocket" } },
    { id: "was-zuerst", heard: 10, right: 11, wrong: [7, 3, 5], lesson: "question-word", listen: { word: "zuerst", means: "first" } },
    { id: "nummer", heard: 12, right: 13, wrong: [7, 5, 1], lesson: "question-word", listen: { word: "Nummer", means: "number" } },
  ],
);
