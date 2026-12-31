import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unhappy-client",
  [
    hear("B1", "Was isch eigetli los bi Ihne? D Stüel sind drüü Täg z spaat cho, und vier fehled!", "Was ist eigentlich los bei Ihnen? Die Stühle sind drei Tage zu spät gekommen, und vier fehlen!"),
    say("A2", "Das tuet mer leid. Verzelled Sie mer bitte alles vo Aafang aa.", "Das tut mir leid. Erzählen Sie mir bitte alles von Anfang an."),
    hear("B1", "Vierzg han ich bstellt, am Zischtig hetted si sölle da si. Hüt isch Friitig, und es sind nur sächsedrissg.", "Vierzig habe ich bestellt, am Dienstag hätten sie da sein sollen. Heute ist Freitag, und es sind nur sechsunddreissig."),
    say("B1", "Ich verstah, dass Sie sich ärgered. Bis wänn bruuched Sie di letschte vier?", "Ich verstehe, dass Sie sich ärgern. Bis wann brauchen Sie die letzten vier?"),
    hear("B1", "Bis morn, da han ich e Hochziit im Saal. Wo sind si überhaupt?", "Bis morgen, da habe ich eine Hochzeit im Saal. Wo sind sie überhaupt?"),
    say("B1", "Ich gseh s grad: Si stönd no bi eus im Lager. Worum, weiss ich no nöd.", "Ich sehe es gerade: Sie stehen noch bei uns im Lager. Warum, weiss ich noch nicht."),
    hear("B1", "Das hilft mir nüt. Was mached Sie jetzt?", "Das hilft mir nichts. Was machen Sie jetzt?"),
    say("B1", "Ich schick hüt no öpper mit em Auto. D Stüel sind am Aabig am sibni bi Ihne.", "Ich schicke heute noch jemanden mit dem Auto. Die Stühle sind am Abend um sieben bei Ihnen."),
    hear("B1", "Und das söll ich glaube? Susch gang ich s nöchscht Mal zu öpper anderem.", "Und das soll ich glauben? Sonst gehe ich das nächste Mal zu jemand anderem."),
    say("B1", "Ich lüt Ihne aa, sobald s Auto abfahrt. Und ich gib Ihne mini direkti Nummere.", "Ich rufe Sie an, sobald das Auto abfährt. Und ich gebe Ihnen meine direkte Nummer."),
    hear("B1", "Und s Gäld? Ich zale doch nöd de voll Priis für so es Theater.", "Und das Geld? Ich zahle doch nicht den vollen Preis für so ein Theater."),
    say("B1", "D Lieferig zaled Sie nöd. Öb no meh drin liit, säg ich Ihne am Mäntig.", "Die Lieferung zahlen Sie nicht. Ob noch mehr drinliegt, sage ich Ihnen am Montag."),
    hear("A2", "Guet. Wänn s hüt klappt, blib ich bi Ihne.", "Gut. Wenn es heute klappt, bleibe ich bei Ihnen."),
    say("A2", "Merci für Ihri Geduld. Ich mälde mich no vor em sächsi.", "Danke für Ihre Geduld. Ich melde mich noch vor sechs."),
  ],
  [
    { id: "where-chairs", heard: 4, right: 5, wrong: [11, 13, 9], lesson: "question-word", listen: { word: "Wo", means: "Wo" } },
    { id: "what-now", heard: 6, right: 7, wrong: [3, 11, ["at-work", 7]], lesson: "question-word", listen: { word: "Was mached Sie", means: "Was machen Sie" } },
    { id: "the-money", heard: 10, right: 11, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "Gäld", means: "Geld" } },
  ],
);
