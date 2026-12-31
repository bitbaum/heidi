import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "claim-call",
  [
    hear("A2", "Grüezi, bi mir staht di ganz Chuchi under Wasser! Was söll ich mache?", "Guten Tag, bei mir steht die ganze Küche unter Wasser! Was soll ich machen?"),
    say("A2", "Eis nach em andere. Laufft s Wasser no, oder händ Sie s chönne abstelle?", "Eins nach dem anderen. Läuft das Wasser noch, oder haben Sie es abstellen können?"),
    hear("A2", "De Hahne isch zue. Es isch vo de Abwäschmaschine cho.", "Der Hahn ist zu. Es kam von der Abwaschmaschine."),
    say("A2", "Guet. Wie isch Ihre Name, und was staht uf de Police für e Nummere?", "Gut. Wie ist Ihr Name, und welche Nummer steht auf der Police?"),
    hear("A2", "Nadja Widmer. D Nummere isch vier, sibe, null, zwei, nüün. Händ Sie s?", "Nadja Widmer. Die Nummer ist vier, sieben, null, zwei, neun. Haben Sie es?"),
    say("A2", "Vier, sibe, null, zwei, nüün. Und wänn isch das passiert?", "Vier, sieben, null, zwei, neun. Und wann ist das passiert?"),
    hear("B1", "Am Morge irgendwänn. Am halbi eis bin ich hei cho, da isch de Teppich scho gschwumme.", "Irgendwann am Morgen. Um halb eins bin ich nach Hause gekommen, da ist der Teppich schon geschwommen."),
    say("A2", "Oje. Was isch susch no kaputt?", "Oje. Was ist sonst noch kaputt?"),
    hear("B1", "De Holzbode chunt ufe, und bi de Nachberin under mir hät s en Fläck a de Decki.", "Der Holzboden kommt hoch, und bei der Nachbarin unter mir hat es einen Fleck an der Decke."),
    say("B1", "Mached Sie bitte vo allem Fotos, au vo de Maschine, bevor Sie ufrumed.", "Machen Sie bitte von allem Fotos, auch von der Maschine, bevor Sie aufräumen."),
    hear("A2", "Dörf ich de Teppich scho furtrüere? Er stinkt.", "Darf ich den Teppich schon wegwerfen? Er stinkt."),
    say("B1", "Nei, bhalted Sie en bitte no. Öpper vo eus mues en zerscht gseh.", "Nein, behalten Sie ihn bitte noch. Jemand von uns muss ihn zuerst sehen."),
    hear("A2", "Und wänn chunt öpper?", "Und wann kommt jemand?"),
    say("B1", "Morn oder übermorn. D Expertin lütet Ihne hüt no aa und macht d Ziit ab.", "Morgen oder übermorgen. Die Expertin ruft Sie heute noch an und macht die Zeit ab."),
    hear("A2", "Guet, dänn mach ich jetzt d Fotos. Merci, Sie händ mich beruehiget.", "Gut, dann mache ich jetzt die Fotos. Danke, Sie haben mich beruhigt."),
  ],
  [
    { id: "number", heard: 4, right: 5, wrong: [11, 9, 13], lesson: "word", listen: { word: "Nummere", means: "Nummer" } },
    { id: "throw-away", heard: 10, right: 11, wrong: [3, 5, 13], lesson: "yes-no", listen: { word: "furtrüere", means: "wegwerfen" } },
    { id: "somebody", heard: 12, right: 13, wrong: [9, 3, 7], lesson: "question-word", listen: { word: "wänn", means: "wann" } },
  ],
);
