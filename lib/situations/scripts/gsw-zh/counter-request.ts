import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "counter-request",
  [
    hear("A2", "Grüezi. D Musigschuel wott e Bestätigig vo de Gmeind. Ich weiss aber nöd, weli.", "Guten Tag. Die Musikschule will eine Bestätigung von der Gemeinde. Ich weiss aber nicht, welche."),
    say("A2", "Händ Sie de Brief vo de Schuel debii? Dänn läsed mir en zäme.", "Haben Sie den Brief der Schule dabei? Dann lesen wir ihn zusammen."),
    hear("A2", "Ja, da. De letscht Satz verstah ich nöd. Was wänd die?", "Ja, hier. Den letzten Satz verstehe ich nicht. Was wollen die?"),
    say("A2", "D Schuel wott wüsse, öb Sie da i de Gmeind wohned. Das isch e Wohnsitzbestätigig.", "Die Schule will wissen, ob Sie hier in der Gemeinde wohnen. Das ist eine Wohnsitzbestätigung."),
    hear("A2", "Ah so! Und was bruuched Sie defür vo mir?", "Ach so! Und was brauchen Sie dafür von mir?"),
    say("A2", "Nur Ihre Uuswiis. Isch d Bestätigig für Sie oder für es Chind?", "Nur Ihren Ausweis. Ist die Bestätigung für Sie oder für ein Kind?"),
    hear("A2", "Für mini Tochter, si lernt Giige. Ihre Pass han ich nöd debii. Isch das schlimm?", "Für meine Tochter, sie lernt Geige. Ihren Pass habe ich nicht dabei. Ist das schlimm?"),
    say("B1", "Nei, ich find si im Computer. Schriibed Sie da no ihre Name und s Geburtsdatum ine.", "Nein, ich finde sie im Computer. Schreiben Sie hier noch ihren Namen und das Geburtsdatum hinein."),
    hear("A2", "Und was chunt uf die Linie da, bi «Zwäck»?", "Und was kommt auf diese Linie hier, bei «Zweck»?"),
    say("A2", "Da schriibed Sie eifach: für d Musigschuel.", "Da schreiben Sie einfach: für die Musikschule."),
    hear("A2", "Guet. Chan ich grad druf warte?", "Gut. Kann ich gleich darauf warten?"),
    say("A2", "Leider nöd. D Kollegin, wo underschriibt, isch erscht morn wider da.", "Leider nicht. Die Kollegin, die unterschreibt, ist erst morgen wieder da."),
    hear("A2", "Oje. Am Friitig mues es i de Schuel si. Langet das no?", "Oje. Am Freitag muss es in der Schule sein. Reicht das noch?"),
    say("A2", "Ja, das langet. Ich schick si morn grad a d Schuel, dänn müend Sie nöd no emal cho.", "Ja, das reicht. Ich schicke sie morgen gleich an die Schule, dann müssen Sie nicht noch einmal kommen."),
    hear("A2", "Super. Und ich ha tänkt, ich mues drüümal aastah!", "Super. Und ich habe gedacht, ich muss dreimal anstehen!"),
  ],
  [
    { id: "need-from-me", heard: 4, right: 5, wrong: [9, 3, 11], lesson: "question-word", listen: { word: "vo mir", means: "von mir" } },
    { id: "purpose", heard: 8, right: 9, wrong: [11, 13, 5], lesson: "question-word", listen: { word: "Zwäck", means: "Zweck" } },
    { id: "wait-for-it", heard: 10, right: 11, wrong: [1, 5, 3], lesson: "yes-no", listen: { word: "warte", means: "warten" } },
    { id: "friday", heard: 12, right: 13, wrong: [9, 5, 1], lesson: "yes-no", listen: { word: "Am Friitig", means: "Am Freitag" } },
  ],
);
