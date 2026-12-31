import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "client-advice",
  [
    hear("A2", "Min Vatter hät mir sächzgtuusig Franke hinderlah. Ich wott nüt Falsches mache.", "Mein Vater hat mir sechzigtausend Franken hinterlassen. Ich will nichts Falsches machen."),
    say("B1", "Das verstah ich. Zerscht wett ich wüsse: Wänn bruuched Sie das Gäld wider?", "Das verstehe ich. Zuerst möchte ich wissen: Wann brauchen Sie das Geld wieder?"),
    hear("A2", "I drüü, vier Jahr villicht. Ich wett gärn e chli Wohnig chaufe.", "In drei, vier Jahren vielleicht. Ich würde gern eine kleine Wohnung kaufen."),
    say("B1", "Und wänn us sächzgtuusig uf eimal füfzgtuusig wärded, wie schlafed Sie dänn?", "Und wenn aus sechzigtausend auf einmal fünfzigtausend werden, wie schlafen Sie dann?"),
    hear("A2", "Gar nöd! Ich ha scho Angscht, wänn s tuusig weniger sind.", "Gar nicht! Ich habe schon Angst, wenn es tausend weniger sind."),
    say("B2", "Dänn zeig ich Ihne zwei Wäg. De erscht: Alles blibt uf eme Sparkonto. Es git wenig Zins, aber de Betrag schwankt nöd.", "Dann zeige ich Ihnen zwei Wege. Der erste: Alles bleibt auf einem Sparkonto. Es gibt wenig Zins, aber der Betrag schwankt nicht."),
    hear("A2", "Und de zweit?", "Und der zweite?"),
    say("B2", "En chliine Teil chunt in en Fonds mit vill verschidene Firme. Dä cha stiige, aber au falle.", "Ein kleiner Teil kommt in einen Fonds mit vielen verschiedenen Firmen. Der kann steigen, aber auch fallen."),
    hear("A2", "Was choschtet mich das?", "Was kostet mich das?"),
    say("B1", "S Sparkonto nüt. Bim Fonds sind s achtzg Franke im Jahr uf zähtuusig. Da staht s schwarz uf wiiss.", "Das Sparkonto nichts. Beim Fonds sind es achtzig Franken im Jahr auf zehntausend. Hier steht es schwarz auf weiss."),
    hear("B1", "Min Brüeder seit, ich söll alles in Fonds tue.", "Mein Bruder sagt, ich soll alles in den Fonds tun."),
    say("B2", "Für ihn passt das villicht. Sie bruuched s Gäld aber bald, und dänn chönnt de Kurs grad tüüf si.", "Für ihn passt das vielleicht. Sie brauchen das Geld aber bald, und dann könnte der Kurs gerade tief sein."),
    hear("A2", "Mues ich mich hüt entscheide?", "Muss ich mich heute entscheiden?"),
    say("B1", "Nei, nämed Sie alles mit hei und schlafed Sie drüber. Gaht s Ihne am drizähte, am drüü?", "Nein, nehmen Sie alles mit nach Hause und schlafen Sie darüber. Geht es Ihnen am dreizehnten, um drei?"),
    hear("A2", "Ja, das gaht. Dänn bring ich min Brüeder grad mit.", "Ja, das geht. Dann bringe ich meinen Bruder gleich mit."),
  ],
  [
    { id: "second", heard: 6, right: 7, wrong: [13, 1, 11], lesson: "question-word", listen: { word: "zweit", means: "zweite" } },
    { id: "cost", heard: 8, right: 9, wrong: [1, 13, 3], lesson: "question-word", listen: { word: "choschtet", means: "kostet" } },
    { id: "today", heard: 12, right: 13, wrong: [7, 9, 5], lesson: "yes-no", listen: { word: "hüt entscheide", means: "heute entscheiden" } },
  ],
);
