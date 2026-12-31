import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-safety",
  [
    hear("A2", "Guete Morge! Zerscht d Sicherheit, dänn de Kafi. Weli Grössi bruuchsch bi de Händsche?", "Guten Morgen! Zuerst die Sicherheit, dann der Kaffee. Welche Grösse brauchst du bei den Handschuhen?"),
    say("A2", "M, glaub ich. Und d Brülle, mues ich die immer träge?", "M, glaube ich. Und die Brille, muss ich die immer tragen?"),
    hear("A2", "Immer, sobald du dur die Tür gaasch. Au wänn du nur schnäll öppis holsch.", "Immer, sobald du durch diese Tür gehst. Auch wenn du nur schnell etwas holst."),
    say("A2", "Und was dörf ich nöd mit ineneh?", "Und was darf ich nicht mit hineinnehmen?"),
    hear("A2", "Nüt z ässe, nüt z trinke, au kei Kaugummi. Und s Handy blibt im Chäschtli.", "Nichts zu essen, nichts zu trinken, auch keinen Kaugummi. Und das Handy bleibt im Kästchen."),
    say("A2", "Exgüsi, das isch mer z schnäll gange. Was heisst das rote Schild da?", "Entschuldigung, das ging mir zu schnell. Was heisst das rote Schild da?"),
    hear("B1", "Stimmt, sorry, ich rede z schnäll. Das heisst: Da dinne hät s Sache, wo liecht bränned.", "Stimmt, sorry, ich rede zu schnell. Das heisst: Da drin hat es Sachen, die leicht brennen."),
    say("A2", "Alles klar. Und wo isch d Augedusche?", "Alles klar. Und wo ist die Augendusche?"),
    hear("A2", "Grad näbe de Tür. Du ziehsch am grüene Griff, und s Wasser chunt.", "Gleich neben der Tür. Du ziehst am grünen Griff, und das Wasser kommt."),
    say("B1", "Und wänn mer e Fläsche umgheit?", "Und wenn mir eine Flasche umfällt?"),
    hear("B1", "Nüt aalange und nüt sälber ufputze. Also, was machsch als Erschts?", "Nichts anfassen und nichts selbst aufputzen. Also, was machst du als Erstes?"),
    say("A2", "Ich gang en Schritt zrugg, warne di andere und rüef dich.", "Ich gehe einen Schritt zurück, warne die anderen und rufe dich."),
    hear("A2", "Gnau. Und wänn s dir emal schlächt wird?", "Genau. Und wenn dir einmal schlecht wird?"),
    say("A2", "Dänn gang ich use a di frisch Luft und säg s dir grad.", "Dann gehe ich hinaus an die frische Luft und sage es dir gleich."),
    hear("A2", "Perfekt. Underschriib no da, und jetzt git s Kafi.", "Perfekt. Unterschreib noch hier, und jetzt gibt es Kaffee."),
  ],
  [
    { id: "gloves", heard: 0, right: 1, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "Grössi", means: "Grösse" } },
    { id: "first-thing", heard: 10, right: 11, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "als Erschts", means: "als Erstes" } },
    { id: "feel-sick", heard: 12, right: 13, wrong: [1, 5, 7], lesson: "question-word", listen: { word: "schlächt", means: "schlecht" } },
  ],
);
