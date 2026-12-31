import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "dinner-guests",
  [
    say("A2", "Häsch Luscht, am Samschtig zu eus cho ässe?", "Hast du Lust, am Samstag zu uns essen zu kommen?"),
    hear("A2", "Oh, gärn! Wänn söll ich da si?", "Oh, gern! Wann soll ich da sein?"),
    say("A2", "Am sibni. Git s öppis, wo du nöd issisch?", "Um sieben. Gibt es etwas, das du nicht isst?"),
    hear("A2", "Kei Fleisch, und vo Pilz wird s mer schlächt. Susch han ich alles gärn.", "Kein Fleisch, und von Pilzen wird mir schlecht. Sonst habe ich alles gern."),
    say("A2", "Schön, bisch da! Chumm ine. Was wotsch trinke?", "Schön, dass du da bist! Komm herein. Was willst du trinken?"),
    hear("A2", "Es Glas Wiisse, wänn d eine häsch. Das schmöckt ja guet bis is Stägehuus!", "Ein Glas Weissen, wenn du einen hast. Das riecht ja gut bis ins Treppenhaus!"),
    say("A2", "Es git Linse mit vill Zibele, wie bi mim Grosi.", "Es gibt Linsen mit viel Zwiebeln, wie bei meiner Grossmutter."),
    hear("B1", "Mmh! Isch si vo da, dis Grosi? Wie bisch du gross worde?", "Mmh! Ist sie von hier, deine Grossmutter? Wie bist du aufgewachsen?"),
    say("B1", "Nei, vo wiit. Mir sind sächs Chind gsi, und wer z spaat cho isch, hät nüt meh übercho.", "Nein, von weit her. Wir waren sechs Kinder, und wer zu spät kam, bekam nichts mehr."),
    hear("B1", "Bi eus hät ame de Hund de Räscht übercho. Dörf ich no öppis neh?", "Bei uns bekam jeweils der Hund den Rest. Darf ich noch etwas nehmen?"),
    say("A1", "Sicher, es hät no gnueg.", "Sicher, es hat noch genug."),
    hear("A2", "Oh nei, scho halbi zwölfi! Min letschte Zug fahrt am zäh vor zwölfi.", "Oh nein, schon halb zwölf! Mein letzter Zug fährt um zehn vor zwölf."),
    say("A2", "Das langet, de Bahnhof isch grad um de Egge. Wotsch no Linse mitneh für morn?", "Das reicht, der Bahnhof ist gleich um die Ecke. Willst du noch Linsen mitnehmen für morgen?"),
    hear("A2", "Oh ja, gärn. Und s nöchscht Mal chömed ihr zu mir!", "Oh ja, gern. Und das nächste Mal kommt ihr zu mir!"),
    say("A2", "Abgmacht. Chumm guet hei, und schriib mer, wänn d deheim bisch.", "Abgemacht. Komm gut nach Hause, und schreib mir, wenn du zu Hause bist."),
  ],
  [
    { id: "what-time", heard: 1, right: 2, wrong: [6, 10, 4], lesson: "question-word", listen: { word: "Wänn", means: "Wann" } },
    { id: "growing-up", heard: 7, right: 8, wrong: [10, 12, 2], lesson: "question-word", listen: { word: "gross worde", means: "aufgewachsen" } },
    { id: "some-more", heard: 9, right: 10, wrong: [2, 8, 14], lesson: "yes-no", listen: { word: "no öppis neh", means: "noch etwas nehmen" } },
  ],
);
