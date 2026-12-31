import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "site-delay",
  [
    say("A2", "Hoi Reto, mir händ es Problem. De Beton chunt nöd.", "Hallo Reto, wir haben ein Problem. Der Beton kommt nicht."),
    hear("A2", "Was? Dä hett doch am sibni sölle da si! Häsch aaglüte?", "Was? Der hätte doch um sieben da sein sollen! Hast du angerufen?"),
    say("B1", "Ja, im Wärch isch e Maschine kaputt. Vor em eis chunt nüt.", "Ja, im Werk ist eine Maschine kaputt. Vor eins kommt nichts."),
    hear("B1", "Und jetzt stönd alli ume?", "Und jetzt stehen alle herum?"),
    say("B1", "Nei. De Sami und d Petra mached im Chäller wiiter, und ich bi dusse am Ufrume.", "Nein. Sami und Petra machen im Keller weiter, und ich räume draussen auf."),
    hear("B1", "Guet. Aber am zwei söll s rägne. Was mached mir dänn mit em Beton?", "Gut. Aber um zwei soll es regnen. Was machen wir dann mit dem Beton?"),
    say("B1", "D Garage mached mir hüt, die hät es Dach. D Terrasse würd ich erscht morn mache.", "Die Garage machen wir heute, die hat ein Dach. Die Terrasse würde ich erst morgen machen."),
    hear("B1", "Am Donnschtig chömed aber scho d Elektriker. Isch das es Problem?", "Am Donnerstag kommen aber schon die Elektriker. Ist das ein Problem?"),
    say("B1", "Für d Garage nöd. Uf d Terrasse chönd si halt erscht am Friitig.", "Für die Garage nicht. Auf die Terrasse können sie halt erst am Freitag."),
    hear("A2", "Das gaht. Wer seit ihne das?", "Das geht. Wer sagt ihnen das?"),
    say("A2", "Ich, grad jetzt. Ich ha d Nummere vo de Chefin.", "Ich, gleich jetzt. Ich habe die Nummer der Chefin."),
    hear("B1", "Super. Und wänn de Beton am eis au nöd da isch?", "Super. Und wenn der Beton um eins auch nicht da ist?"),
    say("B1", "Dänn lüt ich dir grad aa, und mir verschiebed alles uf morn.", "Dann rufe ich dich gleich an, und wir verschieben alles auf morgen."),
    hear("A2", "Isch guet. Merci, dass du früe aaglüte häsch.", "Ist gut. Danke, dass du früh angerufen hast."),
  ],
  [
    { id: "called", heard: 1, right: 2, wrong: [8, 6, 12], lesson: "yes-no", listen: { word: "aaglüte", means: "angerufen" } },
    { id: "in-the-rain", heard: 5, right: 6, wrong: [2, 10, 0], lesson: "question-word", listen: { word: "rägne", means: "regnen" } },
    { id: "who-tells", heard: 9, right: 10, wrong: [6, 2, 12], lesson: "question-word", listen: { word: "Wer", means: "wer" } },
    { id: "not-at-one", heard: 11, right: 12, wrong: [4, 8, 10], lesson: "question-word", listen: { word: "am eis", means: "um eins" } },
  ],
);
