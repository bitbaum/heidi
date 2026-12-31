import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "delivery-late",
  [
    hear("B1", "Da isch no emal d Druckerei Egli. Bi mir stönd vier Lüüt ume und warted uf s Papier!", "Hier ist noch einmal die Druckerei Egli. Bei mir stehen vier Leute herum und warten auf das Papier!"),
    say("B1", "Grüezi Frau Egli. De Lastwage staht vor Winterthur im Stau. Ich ha grad mit em Fahrer gredt.", "Guten Tag Frau Egli. Der Lastwagen steht vor Winterthur im Stau. Ich habe gerade mit dem Fahrer geredet."),
    hear("B1", "Am achti händ Sie gseit, i ere Stund. Jetzt isch es zähni!", "Um acht haben Sie gesagt, in einer Stunde. Jetzt ist es zehn!"),
    say("B1", "Das stimmt, das isch euse Fähler. Wänn s guet laufft, isch er am halbi zwölfi bi Ihne.", "Das stimmt, das ist unser Fehler. Wenn es gut läuft, ist er um halb zwölf bei Ihnen."),
    hear("B1", "Und wänn s nöd guet laufft?", "Und wenn es nicht gut läuft?"),
    say("B1", "Dänn wird s eis. Sobald er us em Stau isch, lüt ich Ihne aa und säg Ihne di gnaui Ziit.", "Dann wird es eins. Sobald er aus dem Stau ist, rufe ich Sie an und sage Ihnen die genaue Zeit."),
    hear("A2", "Isch wenigschtens alles druf?", "Ist wenigstens alles drauf?"),
    say("B1", "Nei, leider nöd. Drüü Palette chömed hüt, di viert staht no im Lager und chunt morn am sibni.", "Nein, leider nicht. Drei Paletten kommen heute, die vierte steht noch im Lager und kommt morgen um sieben."),
    hear("B1", "Und was mached mini Lüüt bis am Mittag?", "Und was machen meine Leute bis am Mittag?"),
    say("B1", "Langed zwei Chischte für de Aafang? Dänn schick ich es chliises Auto, das isch i vierzg Minute da.", "Reichen zwei Kisten für den Anfang? Dann schicke ich ein kleines Auto, das ist in vierzig Minuten da."),
    hear("B1", "Ja, demit chönd mir aafange. Choschtet das extra?", "Ja, damit können wir anfangen. Kostet das extra?"),
    say("A2", "Nei, das zaled mir.", "Nein, das zahlen wir."),
    hear("A2", "Guet. Und de Fahrer findet eus?", "Gut. Und der Fahrer findet uns?"),
    say("A2", "Ja, er isch scho emal bi Ihne gsi. Er lütet aa, wänn er um de Egge isch.", "Ja, er war schon einmal bei Ihnen. Er ruft an, wenn er um die Ecke ist."),
    hear("A2", "Merci. Und s nöchscht Mal bitte früener Bscheid gä!", "Danke. Und das nächste Mal bitte früher Bescheid geben!"),
  ],
  [
    { id: "not-well", heard: 4, right: 5, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "nöd guet", means: "nicht gut" } },
    { id: "everything", heard: 6, right: 7, wrong: [5, 9, 3], lesson: "yes-no", listen: { word: "alles", means: "alles" } },
    { id: "my-people", heard: 8, right: 9, wrong: [11, 13, 7], lesson: "question-word", listen: { word: "mini Lüüt", means: "meine Leute" } },
    { id: "extra-cost", heard: 10, right: 11, wrong: [5, 7, 13], lesson: "yes-no", listen: { word: "extra", means: "extra" } },
  ],
);
