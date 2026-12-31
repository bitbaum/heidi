import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-public",
  [
    hear("B1", "Sie fahred sit nüün Jahr Bus. Worum wänd Sie jetzt a de Schalter vo de Gmeind?", "Sie fahren seit neun Jahren Bus. Warum möchten Sie jetzt an den Schalter der Gemeinde?"),
    say("B1", "Im Bus han ich di halb Gmeind kännegleert. Jetzt wett ich de Lüüt au bi andere Sache hälfe.", "Im Bus habe ich die halbe Gemeinde kennengelernt. Jetzt möchte ich den Leuten auch bei anderen Sachen helfen."),
    hear("B1", "E gueti Kollegin fragt, wo ihre Ex-Maa jetzt wohnt. Sie gsehnd s im Computer. Was säged Sie?", "Eine gute Kollegin fragt, wo ihr Ex-Mann jetzt wohnt. Sie sehen es im Computer. Was sagen Sie?"),
    say("B1", "Dass ich das für mich bhalte, au bi ere. Was ich da gseh, verzell ich niemerem.", "Dass ich das für mich behalte, auch bei ihr. Was ich da sehe, erzähle ich niemandem."),
    hear("B1", "Und wänn si bös wird?", "Und wenn sie böse wird?"),
    say("B1", "Das halt ich us. Wänn si drüber schlaft, verstaht si s sicher.", "Das halte ich aus. Wenn sie darüber schläft, versteht sie es sicher."),
    hear("B1", "Am Schalter schreit eine: Ich zale Stüüre, und Sie mached nüt! Was mached Sie dänn?", "Am Schalter schreit einer: Ich zahle Steuern, und Sie machen nichts! Was machen Sie dann?"),
    say("B2", "Ruehig blibe und frage, was er bruucht. Im Bus sind di meischte liisliger worde, sobald ihne öpper zueglost hät.", "Ruhig bleiben und fragen, was er braucht. Im Bus sind die meisten leiser geworden, sobald ihnen jemand zugehört hat."),
    hear("B1", "Und di andere?", "Und die anderen?"),
    say("B2", "Da han ich Hilf gholt. Mer mues au wüsse, wänn mer nüme elei wiiter chunt.", "Da habe ich Hilfe geholt. Man muss auch wissen, wann man allein nicht mehr weiterkommt."),
    hear("B1", "Was mached Sie, wänn Sie en Antwort nöd wüssed?", "Was machen Sie, wenn Sie eine Antwort nicht wissen?"),
    say("B1", "Ich säg s, schriib d Nummere uf und lüt am nöchschte Tag zrugg.", "Ich sage es, schreibe die Nummer auf und rufe am nächsten Tag zurück."),
    hear("B1", "Eso wett ich s au. Was möchted Sie no wüsse?", "So möchte ich es auch. Was möchten Sie noch wissen?"),
    say("B1", "Am Donnschtig händ Sie bis am sibni offe. Wie mängisch wär ich dänn dra?", "Am Donnerstag haben Sie bis sieben offen. Wie oft wäre ich dann dran?"),
    hear("B1", "Jedi dritt Wuche. Und di erschte zwei Monet hockt d Frau Bieri näbe Ihne.", "Jede dritte Woche. Und die ersten zwei Monate sitzt Frau Bieri neben Ihnen."),
  ],
  [
    { id: "why-counter", heard: 0, right: 1, wrong: [7, 11, 13], lesson: "question-word", listen: { word: "Schalter vo de Gmeind", means: "Schalter der Gemeinde" } },
    { id: "where-he-lives", heard: 2, right: 3, wrong: [7, 1, 13], lesson: "question-word", listen: { word: "wohnt", means: "wohnt" } },
    { id: "shouting", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "schreit", means: "schreit" } },
    { id: "no-idea", heard: 10, right: 11, wrong: [1, 13, 5], lesson: "question-word", listen: { word: "nöd wüssed", means: "nicht wissen" } },
  ],
);
