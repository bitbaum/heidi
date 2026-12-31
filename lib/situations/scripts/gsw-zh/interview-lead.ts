import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lead",
  [
    hear("B1", "Sie würded es Team mit acht Lüüt überneh. Wie füered Sie?", "Sie würden ein Team mit acht Leuten übernehmen. Wie führen Sie?"),
    say("B1", "Ich säg klar, was ich bruuche, aber nöd wie. Und jedi Wuche han ich für alli e Viertelstund.", "Ich sage klar, was ich brauche, aber nicht wie. Und jede Woche habe ich für alle eine Viertelstunde."),
    hear("B2", "Zwei im Team reded sit eme halbe Jahr nüme mitenand. Was mached Sie?", "Zwei im Team reden seit einem halben Jahr nicht mehr miteinander. Was machen Sie?"),
    say("B2", "Zerscht red ich mit jedem elei. Ich frag nöd, wer schuld isch, sondern was a de Arbet nöd gaht.", "Zuerst rede ich mit jedem allein. Ich frage nicht, wer schuld ist, sondern was an der Arbeit nicht geht."),
    hear("B2", "Und wänn s nachher immer no chlämmt?", "Und wenn es danach immer noch klemmt?"),
    say("B2", "Dänn hocked mir zu dritt ane. Fründ müend si nöd wärde, aber s Nötige müend si sich säge.", "Dann setzen wir uns zu dritt hin. Freunde müssen sie nicht werden, aber das Nötige müssen sie sich sagen."),
    hear("B1", "Händ Sie das scho emal erläbt?", "Haben Sie das schon einmal erlebt?"),
    say("B2", "Ja, zwüsche de Chuchi und em Service. Sit alli am elfi churz zämestönd, isch Rueh.", "Ja, zwischen der Küche und dem Service. Seit alle um elf kurz zusammenstehen, ist Ruhe."),
    hear("B1", "Was händ Sie i de erschte drüü Monet vor?", "Was haben Sie in den ersten drei Monaten vor?"),
    say("B2", "Im erschte lose ich und schaffe mit. Im zweite ändere ich öppis Chliises. Erscht dänn red ich über Ziil.", "Im ersten höre ich zu und arbeite mit. Im zweiten ändere ich etwas Kleines. Erst dann rede ich über Ziele."),
    hear("B2", "Mir hetted gärn zäh Prozänt weniger Überstunde bis im Summer. Schaffed Sie das?", "Wir hätten bis im Sommer gern zehn Prozent weniger Überstunden. Schaffen Sie das?"),
    say("B2", "Verspräche chan ich s nöd, ich kenn d Plän no nöd. Nach sächs Wuche säg ich Ihne, was drin liit.", "Versprechen kann ich es nicht, ich kenne die Pläne noch nicht. Nach sechs Wochen sage ich Ihnen, was drinliegt."),
    hear("B1", "Ehrlich gseit isch mer das lieber eso. Was bruuched Sie vo eus?", "Ehrlich gesagt ist mir das lieber so. Was brauchen Sie von uns?"),
    say("B1", "E Stellvertretig vom erschte Tag aa, und jedi Wuche e Stund mit Ihne.", "Eine Stellvertretung vom ersten Tag an, und jede Woche eine Stunde mit Ihnen."),
    hear("B1", "Das laht sich mache. Nöchscht Wuche stell ich Sie em Team vor.", "Das lässt sich machen. Nächste Woche stelle ich Sie dem Team vor."),
  ],
  [
    { id: "not-talking", heard: 2, right: 3, wrong: [13, ["interview-office", 3], ["interview-tech", 7]], lesson: "question-word", listen: { word: "nüme mitenand", means: "nicht mehr miteinander" } },
    { id: "three-months", heard: 8, right: 9, wrong: [7, ["interview-hospitality", 11], ["interview-office", 7]], lesson: "question-word", listen: { word: "drüü Monet", means: "drei Monate" } },
    { id: "overtime", heard: 10, right: 11, wrong: [1, 13, 3], lesson: "yes-no", listen: { word: "weniger Überstunde", means: "weniger Überstunden" } },
    { id: "need", heard: 12, right: 13, wrong: [7, 9, 5], lesson: "question-word", listen: { word: "bruuched", means: "brauchen" } },
  ],
);
