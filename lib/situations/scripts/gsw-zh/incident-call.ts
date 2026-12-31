import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "incident-call",
  [
    hear("B1", "Sit em halbi nüüni chan bi eus niemer meh es Billett chaufe! Was isch los?", "Seit halb neun kann bei uns niemand mehr ein Billett kaufen! Was ist los?"),
    say("B1", "Grüezi Frau Caduff. Mir händ s au gseh. D Website laufft, nur s Zale gaht nöd, und zwar bi allne.", "Guten Tag Frau Caduff. Wir haben es auch gesehen. Die Website läuft, nur das Bezahlen geht nicht, und zwar bei allen."),
    hear("B1", "Und a was liit s?", "Und woran liegt es?"),
    say("B2", "Das wüssed mir no nöd sicher. Geschter am Aabig händ mir öppis gänderet, und das nämed mir jetzt zrugg.", "Das wissen wir noch nicht sicher. Gestern Abend haben wir etwas geändert, und das nehmen wir jetzt zurück."),
    hear("B1", "Also sind Sie schuld!", "Also sind Sie schuld!"),
    say("B2", "Das cha si. Jetzt flicked mir s zerscht, und nachher säg ich Ihne ehrlich, was passiert isch.", "Das kann sein. Jetzt flicken wir es zuerst, und danach sage ich Ihnen ehrlich, was passiert ist."),
    hear("B1", "Wänn laufft s wider? Ich bruuch e Ziit.", "Wann läuft es wieder? Ich brauche eine Zeit."),
    say("B2", "Alles andere wär grate. Sicher isch: Am viertel ab nüüni lüt ich Ihne aa, au wänn s no nöd gaht.", "Alles andere wäre geraten. Sicher ist: Um Viertel nach neun rufe ich Sie an, auch wenn es noch nicht geht."),
    hear("B1", "Und was säg ich de Lüüt, wo jetzt aalüted?", "Und was sage ich den Leuten, die jetzt anrufen?"),
    say("B1", "Säged Sie, s Zale gaht grad nöd, und si sölled s am Mittag no emal probiere. Mir schriibed s au uf d Website.", "Sagen Sie, das Bezahlen geht gerade nicht, und sie sollen es am Mittag noch einmal versuchen. Wir schreiben es auch auf die Website."),
    hear("B1", "Isch öppe bi öpper zweimal Gäld abzoge worde?", "Ist etwa bei jemandem zweimal Geld abgezogen worden?"),
    say("B1", "Bis jetzt gsehnd mir kei Fall. Ich lah s prüefe und säg s Ihne am Telefon.", "Bis jetzt sehen wir keinen Fall. Ich lasse es prüfen und sage es Ihnen am Telefon."),
    hear("B1", "Guet. Aber ich verlah mich druf: am viertel ab nüüni!", "Gut. Aber ich verlasse mich darauf: um Viertel nach neun!"),
    say("B1", "Versproche. Und bis am Aabig händ Sie vo mir schriftlich, was mir gmacht händ.", "Versprochen. Und bis am Abend haben Sie von mir schriftlich, was wir gemacht haben."),
  ],
  [
    { id: "cause", heard: 2, right: 3, wrong: [7, 9, 13], lesson: "question-word", listen: { word: "a was", means: "woran" } },
    { id: "time", heard: 6, right: 7, wrong: [9, 1, 13], lesson: "question-word", listen: { word: "laufft s wider", means: "läuft es wieder" } },
    { id: "callers", heard: 8, right: 9, wrong: [11, 13, 5], lesson: "question-word", listen: { word: "de Lüüt", means: "den Leuten" } },
    { id: "charged-twice", heard: 10, right: 11, wrong: [7, 9, 1], lesson: "yes-no", listen: { word: "zweimal", means: "zweimal" } },
  ],
);
