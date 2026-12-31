import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "join-club",
  [
    say("A1", "Hoi zäme! Isch da s Badminton?", "Hallo zusammen! Ist hier das Badminton?"),
    hear("A2", "Hoi! Ja, da bisch richtig. Häsch scho emal gspilt?", "Hallo! Ja, da bist du richtig. Hast du schon einmal gespielt?"),
    say("A2", "Nur als Chind, im Hof. Chan ich gliich mitmache?", "Nur als Kind, im Hof. Kann ich trotzdem mitmachen?"),
    hear("A2", "Klar, mir händ vo allem öppis. Häsch Halleschue debii?", "Klar, wir haben von allem etwas. Hast du Hallenschuhe dabei?"),
    say("A2", "Ja, aber kei Schläger.", "Ja, aber keinen Schläger."),
    hear("A2", "Nimm eine us em Chorb. Spilsch mit de Fatma? Si isch au nöi.", "Nimm einen aus dem Korb. Spielst du mit Fatma? Sie ist auch neu."),
    say("A1", "Gärn. Aber bitte nöd lache!", "Gern. Aber bitte nicht lachen!"),
    hear("A2", "Und, wie isch s gsi? Du bisch ja ganz rot!", "Und, wie war es? Du bist ja ganz rot!"),
    say("A2", "Streng, aber luschtig. Was choschtet s, wänn ich wiiter chume?", "Streng, aber lustig. Was kostet es, wenn ich weiterhin komme?"),
    hear("A2", "Hundertachtzg im Jahr. Drüümal chasch gratis cho, dänn muesch dich entscheide.", "Hundertachtzig im Jahr. Dreimal kannst du gratis kommen, dann musst du dich entscheiden."),
    say("A2", "Isch das immer am Zischtig? Am Donnschtig han ich Dütschkurs.", "Ist das immer am Dienstag? Am Donnerstag habe ich Deutschkurs."),
    hear("B1", "Ja, usser i de Schuelferie, dänn isch d Halle zue. Chunnsch no mit öppis go trinke?", "Ja, ausser in den Schulferien, dann ist die Halle zu. Kommst du noch mit etwas trinken?"),
    say("A2", "Gärn, aber nur uf eis. Ich mues am sächsi uf.", "Gern, aber nur auf eins. Ich muss um sechs aufstehen."),
    hear("A1", "Mir au! D Beiz isch grad dört äne.", "Wir auch! Die Beiz ist gleich dort drüben."),
    say("A1", "Super. Di erscht Rundi gaht uf mich!", "Super. Die erste Runde geht auf mich!"),
  ],
  [
    { id: "played-before", heard: 1, right: 2, wrong: [12, 8, 14], lesson: "yes-no", listen: { word: "gspilt", means: "gespielt" } },
    { id: "shoes", heard: 3, right: 4, wrong: [2, 12, 14], lesson: "yes-no", listen: { word: "Halleschue", means: "Hallenschuhe" } },
    { id: "how-was-it", heard: 7, right: 8, wrong: [4, 2, 12], lesson: "past", listen: { word: "wie isch s gsi", means: "wie war es" } },
    { id: "for-a-drink", heard: 11, right: 12, wrong: [4, 2, 8], lesson: "offer", listen: { word: "go trinke", means: "trinken" } },
  ],
);
