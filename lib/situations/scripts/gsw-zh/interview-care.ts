import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-care",
  [
    hear("A2", "Grüezi, ich leite da d Pflege. Händ Sie de Wäg guet gfunde?", "Guten Tag, ich leite hier die Pflege. Haben Sie den Weg gut gefunden?"),
    say("A1", "Ja, de Bus haltet grad vor em Huus.", "Ja, der Bus hält direkt vor dem Haus."),
    hear("B1", "Was für Erfahrig händ Sie mit alte Lüüt?", "Was für Erfahrung haben Sie mit alten Menschen?"),
    say("B1", "Vier Jahr i eme Spital in Portugal, uf de Geriatrie. Und deheim han ich mini Grossmueter pflegt.", "Vier Jahre in einem Spital in Portugal, auf der Geriatrie. Und zu Hause habe ich meine Grossmutter gepflegt."),
    hear("B1", "Stelled Sie sich vor, e Bewohnerin wott nöd ässe. Was mached Sie?", "Stellen Sie sich vor, eine Bewohnerin will nicht essen. Was machen Sie?"),
    say("B1", "Zerscht frag ich si, was los isch. Villicht hät si Zahnweh oder eifach kei Luscht uf Suppe.", "Zuerst frage ich sie, was los ist. Vielleicht hat sie Zahnweh oder einfach keine Lust auf Suppe."),
    hear("B1", "Und wänn si immer no Nei seit?", "Und wenn sie immer noch Nein sagt?"),
    say("B1", "Dänn probier ich s nach ere halbe Stund no emal und schriib s für di nöchscht Schicht uf.", "Dann versuche ich es nach einer halben Stunde noch einmal und schreibe es für die nächste Schicht auf."),
    hear("B1", "Das gfallt mer. Wie staht s mit Ihrem Diplom?", "Das gefällt mir. Wie steht es mit Ihrem Diplom?"),
    say("B1", "D Aanerkännig laufft no. Bis dänn würd ich als Pflegehilf aafange.", "Die Anerkennung läuft noch. Bis dahin würde ich als Pflegehilfe anfangen."),
    hear("B1", "Mir händ drüü Schichte. Chönd Sie au znacht schaffe?", "Wir haben drei Schichten. Können Sie auch nachts arbeiten?"),
    say("B1", "Ja, vier Nächt im Monet gönd guet. Wie gross isch s Team?", "Ja, vier Nächte im Monat gehen gut. Wie gross ist das Team?"),
    hear("B1", "Am Tag sind mir füf Lüüt, i de Nacht zwei. Im Momänt fehlt eus öpper, das säg ich Ihne ehrlich.", "Am Tag sind wir fünf Leute, in der Nacht zwei. Im Moment fehlt uns jemand, das sage ich Ihnen ehrlich."),
    say("A2", "Chönnt ich emal en Tag cho schnuppere?", "Könnte ich einmal einen Tag schnuppern kommen?"),
    hear("A2", "Gärn, am Zischtig am sibni. Bequemi Schue bringed Sie mit, d Chleider gänd mir Ihne.", "Gern, am Dienstag um sieben. Bequeme Schuhe bringen Sie mit, die Kleider geben wir Ihnen."),
  ],
  [
    { id: "experience", heard: 2, right: 3, wrong: [7, 13, 1], lesson: "question-word", listen: { word: "Erfahrig", means: "Erfahrung" } },
    { id: "not-eating", heard: 4, right: 5, wrong: [9, 3, 1], lesson: "question-word", listen: { word: "wott nöd ässe", means: "will nicht essen" } },
    { id: "diploma", heard: 8, right: 9, wrong: [11, 7, 1], lesson: "question-word", listen: { word: "Diplom", means: "Diplom" } },
    { id: "nights", heard: 10, right: 11, wrong: [7, 1, 9], lesson: "yes-no", listen: { word: "znacht", means: "nachts" } },
  ],
);
