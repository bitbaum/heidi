import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "networking",
  [
    say("A2", "Entschuldigung, ist an diesem Tisch noch Platz? Ich kenne hier leider niemanden.", "Excuse me, is there still room at this table? I'm afraid I don't know anybody here."),
    hear("A2", "Ich auch nicht, kommen Sie nur! Wie hat Ihnen der Vortrag gefallen?", "Neither do I, do join me! How did you like the talk?"),
    say("B1", "Der Teil über die alten Häuser war spannend. Bei den vielen Zahlen habe ich ans Buffet gedacht.", "The part about the old houses was fascinating. During all those figures I was thinking of the buffet."),
    hear("A2", "Das ging mir auch so! Was machen Sie beruflich?", "Same here! What do you do for a living?"),
    say("B1", "Ich plane Solaranlagen für Mehrfamilienhäuser, in einem kleinen Büro in Winterthur. Und Sie?", "I plan solar panels for blocks of flats, in a small office in Winterthur. And you?"),
    hear("B1", "Ich verwalte Häuser. Im Moment wollen alle Solarstrom, aber niemand will den Lärm auf dem Dach.", "I manage buildings. At the moment everybody wants solar power, but nobody wants the noise on the roof."),
    say("B1", "Das kenne ich. Wie viele Parteien müssen bei Ihnen zustimmen?", "I know the feeling. How many households have to agree in your case?"),
    hear("B1", "Acht. Und bei jeder Sitzung ist eine andere dagegen!", "Eight. And at every meeting a different one is against it!"),
    say("B1", "In Uster haben wir so ein Haus in vier Tagen ausgerüstet. Soll ich Ihnen ein paar Fotos schicken?", "In Uster we fitted out a building like that in four days. Shall I send you a few photos?"),
    hear("A2", "Oh ja, das würde mir helfen! Haben Sie eine Visitenkarte?", "Oh yes, that would help me! Do you have a business card?"),
    say("A2", "Leider nicht dabei. Geben Sie mir Ihre? Dann schreibe ich Ihnen morgen.", "Not with me, I'm afraid. Will you give me yours? Then I'll write to you tomorrow."),
    hear("A2", "Gern, hier. Nehmen Sie noch ein Glas Wein?", "Sure, here you are. Will you have another glass of wine?"),
    say("A2", "Nein danke, mein Zug fährt in zehn Minuten. Es hat mich sehr gefreut.", "No thank you, my train leaves in ten minutes. It was very nice to meet you."),
    hear("A2", "Mich auch. Kommen Sie gut nach Hause!", "Nice to meet you too. Get home safely!"),
  ],
  [
    { id: "vortrag", heard: 1, right: 2, wrong: [4, 6, 10], lesson: "question-word", listen: { word: "gefallen", means: "liked" } },
    { id: "beruflich", heard: 3, right: 4, wrong: [10, 2, ["salary-offer", 7]], lesson: "question-word", listen: { word: "beruflich", means: "for a living" } },
    { id: "visitenkarte", heard: 9, right: 10, wrong: [4, 12, 2], lesson: "yes-no", listen: { word: "Visitenkarte", means: "business card" } },
    { id: "glas-wein", heard: 11, right: 12, wrong: [10, 6, 8], lesson: "offer", listen: { word: "Glas Wein", means: "glass of wine" } },
  ],
);
