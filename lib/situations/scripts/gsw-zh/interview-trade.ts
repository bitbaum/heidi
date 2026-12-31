import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-trade",
  [
    hear("A2", "Hoi, ich bi de Beat, de Polier. Uf em Bau sind alli per Du.", "Hallo, ich bin Beat, der Polier. Auf dem Bau sind alle per Du."),
    say("A1", "Hoi Beat. Merci, dass du Ziit häsch.", "Hallo Beat. Danke, dass du Zeit hast."),
    hear("A2", "Was häsch bis jetzt gmacht?", "Was hast du bis jetzt gemacht?"),
    say("A2", "Drüü Jahr uf em Bau, vor allem Gips, und nachher im Lager.", "Drei Jahre auf dem Bau, vor allem Gips, und danach im Lager."),
    hear("A2", "Häsch en Uuswiis für de Stapler?", "Hast du einen Ausweis für den Stapler?"),
    say("A2", "Ja, sit em letschte Jahr. Für de Chran no nöd.", "Ja, seit letztem Jahr. Für den Kran noch nicht."),
    hear("B1", "Und wänn eine ohni Helm uf s Grüscht wott?", "Und wenn einer ohne Helm aufs Gerüst will?"),
    say("B1", "Dänn säg ich Stopp. Lieber füf Minute warte als eine im Spital.", "Dann sage ich Stopp. Lieber fünf Minuten warten als einer im Spital."),
    hear("A2", "Gnau eso. Mir fanged am sibni aa, im Summer am sächsi.", "Genau so. Wir fangen um sieben an, im Sommer um sechs."),
    say("A2", "Das gaht. Was mues ich sälber mitbringe?", "Das geht. Was muss ich selbst mitbringen?"),
    hear("A2", "Nur d Sicherheitsschue. Helm und Händsche häsch vo eus.", "Nur die Sicherheitsschuhe. Helm und Handschuhe hast du von uns."),
    say("A2", "Chan ich zerscht en Probetag mache?", "Kann ich zuerst einen Probetag machen?"),
    hear("A2", "Klar, am Mäntig. Chunnsch mit em Auto? Parkplätz hät s leider kei.", "Klar, am Montag. Kommst du mit dem Auto? Parkplätze gibt es leider keine."),
    say("A2", "Nei, mit em Bus. De erscht isch aber erscht am zäh ab sibni da.", "Nein, mit dem Bus. Der erste ist aber erst um zehn nach sieben da."),
    hear("A2", "Dänn nimmt dich de Luan mit. Am viertel ab sächsi, vor em Bahnhof Altstette.", "Dann nimmt dich Luan mit. Um Viertel nach sechs, vor dem Bahnhof Altstetten."),
    say("A1", "Super, merci. Bis am Mäntig!", "Super, danke. Bis Montag!"),
  ],
  [
    { id: "so-far", heard: 2, right: 3, wrong: [9, 5, 13], lesson: "question-word", listen: { word: "bis jetzt", means: "bis jetzt" } },
    { id: "forklift", heard: 4, right: 5, wrong: [9, 15, 7], lesson: "yes-no", listen: { word: "Stapler", means: "Stapler" } },
    { id: "no-helmet", heard: 6, right: 7, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "ohni Helm", means: "ohne Helm" } },
    { id: "by-car", heard: 12, right: 13, wrong: [3, 7, 11], lesson: "yes-no", listen: { word: "mit em Auto", means: "mit dem Auto" } },
  ],
);
