import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-deviation",
  [
    say("B1", "Ruth, da stimmt öppis nöd. Häsch churz Ziit?", "Ruth, da stimmt etwas nicht. Hast du kurz Zeit?"),
    hear("A2", "Klar. Um was gaht s?", "Klar. Worum geht es?"),
    say("B1", "De Chüelruum zwei zeigt sächs Grad aa statt vier, sit em viertel vor drüü.", "Der Kühlraum zwei zeigt sechs Grad an statt vier, seit Viertel vor drei."),
    hear("B1", "Isch öppe d Tür offe gsi?", "War etwa die Tür offen?"),
    say("B1", "Am zwei hät öpper Waar gholt. Öb s vo dem chunt, weiss ich nöd.", "Um zwei hat jemand Ware geholt. Ob es davon kommt, weiss ich nicht."),
    hear("B1", "Häsch mit eme zweite Thermometer gluegt?", "Hast du mit einem zweiten Thermometer geschaut?"),
    say("B1", "Ja, das zeigt s Gliiche. Am Thermometer liit s also nöd.", "Ja, das zeigt das Gleiche. Am Thermometer liegt es also nicht."),
    hear("B1", "Wie vill Waar isch da dinne?", "Wie viel Ware ist da drin?"),
    say("B1", "Elf Chischte. Nüün sind scho prüeft, zwei no nöd.", "Elf Kisten. Neun sind schon geprüft, zwei noch nicht."),
    hear("B1", "Und isch sithär no öppis use gange?", "Und ist seither noch etwas hinausgegangen?"),
    say("B2", "Nei. Ich ha alli gsperrt und en rote Zädel dra gmacht. Niemer nimmt öppis use.", "Nein. Ich habe alle gesperrt und einen roten Zettel angebracht. Niemand nimmt etwas heraus."),
    hear("B1", "Guet. Und was meinsch, chönd mir d Waar no bruuche?", "Gut. Und was meinst du, können wir die Ware noch brauchen?"),
    say("B2", "Das chan ich nöd säge, und das entscheid ich au nöd. Das mues d Qualitätssicherig aaluege.", "Das kann ich nicht sagen, und das entscheide ich auch nicht. Das muss die Qualitätssicherung anschauen."),
    hear("B1", "Richtig. Ich lüt dört aa. Schriibsch du de Bricht?", "Richtig. Ich rufe dort an. Schreibst du den Bericht?"),
    say("B1", "Ich bi scho dra, mit allne Ziite. Am vieri häsch en.", "Ich bin schon dran, mit allen Zeiten. Um vier hast du ihn."),
  ],
  [
    { id: "thermometer", heard: 5, right: 6, wrong: [8, 14, 2], lesson: "yes-no", listen: { word: "zweite Thermometer", means: "zweiten Thermometer" } },
    { id: "how-many", heard: 7, right: 8, wrong: [6, 14, 10], lesson: "question-word", listen: { word: "Wie vill", means: "Wie viel" } },
    { id: "gone-out", heard: 9, right: 10, wrong: [6, 14, 2], lesson: "yes-no", listen: { word: "use gange", means: "hinausgegangen" } },
    { id: "report", heard: 13, right: 14, wrong: [8, 6, 4], lesson: "yes-no", listen: { word: "Bricht", means: "Bericht" } },
  ],
);
