import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "status-update",
  [
    hear("A2", "Wie wiit bisch mit em Umbau vom Lade?", "Wie weit bist du mit dem Umbau des Ladens?"),
    say("B1", "De Bode und s Liecht sind fertig. D Regal fähled no, de Lieferant isch z spaat.", "Der Boden und das Licht sind fertig. Die Regale fehlen noch, der Lieferant ist zu spät."),
    hear("A2", "Aber mir mached doch am Friitig uf! Gaht das no?", "Aber wir machen doch am Freitag auf! Geht das noch?"),
    say("B1", "Nei, am Friitig gaht s nöd. Das säg ich lieber hüt als am Donnschtig.", "Nein, am Freitag geht es nicht. Das sage ich lieber heute als am Donnerstag."),
    hear("B1", "Sit wänn weisch du das?", "Seit wann weisst du das?"),
    say("B1", "Sit geschter am vieri. De Lastwage staht am Zoll, es fehlt es Papier.", "Seit gestern um vier. Der Lastwagen steht am Zoll, es fehlt ein Papier."),
    hear("B1", "Und vorher häsch nüt gmerkt?", "Und vorher hast du nichts gemerkt?"),
    say("B1", "Doch, d Bestätigig isch nie cho. Da hett ich sölle nachefrage.", "Doch, die Bestätigung ist nie gekommen. Da hätte ich nachfragen sollen."),
    hear("B1", "Guet, das isch jetzt halt eso. Was schlaasch vor?", "Gut, das ist jetzt halt so. Was schlägst du vor?"),
    say("B1", "Mir mached am Mittwuch uf. D Regal chömed am Mäntig, und zum Ufbaue bruuch ich ein Tag.", "Wir machen am Mittwoch auf. Die Regale kommen am Montag, und zum Aufbauen brauche ich einen Tag."),
    hear("B1", "Isch de Mittwuch sicher, oder hoffsch du das nur?", "Ist der Mittwoch sicher, oder hoffst du das nur?"),
    say("B1", "Wänn de Lastwage morn am Mittag dur de Zoll isch, isch er sicher. Susch lüt ich dir am eis aa.", "Wenn der Lastwagen morgen Mittag durch den Zoll ist, ist er sicher. Sonst rufe ich dich um eins an."),
    hear("A2", "Und wer seit s de Gescht?", "Und wer sagt es den Gästen?"),
    say("A2", "Ich. Hüt no schriib ich allne es Mail und lad si uf de Mittwuch ii.", "Ich. Heute noch schreibe ich allen ein Mail und lade sie auf Mittwoch ein."),
    hear("A2", "Guet. Merci, dass du s grad gseit häsch.", "Gut. Danke, dass du es gleich gesagt hast."),
  ],
  [
    { id: "since-when", heard: 4, right: 5, wrong: [9, 13, 7], lesson: "since", listen: { word: "Sit wänn", means: "Seit wann" } },
    { id: "propose", heard: 8, right: 9, wrong: [5, 7, 1], lesson: "question-word", listen: { word: "schlaasch vor", means: "schlägst du vor" } },
    { id: "certain", heard: 10, right: 11, wrong: [13, 1, ["client-needs", 3]], lesson: "either-or", listen: { word: "sicher", means: "sicher" } },
    { id: "tell-guests", heard: 12, right: 13, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "Gescht", means: "Gäste" } },
  ],
);
