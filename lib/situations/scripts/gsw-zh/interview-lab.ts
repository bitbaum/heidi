import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lab",
  [
    hear("B1", "Sie chömed us ere Bäckerei. Was hät das mit eme Labor z tue?", "Sie kommen aus einer Bäckerei. Was hat das mit einem Labor zu tun?"),
    say("B1", "Meh, als mer tänkt. Ich ha jede Tag gwoge, d Temperatur gmässe und alles ufgschriebe.", "Mehr, als man denkt. Ich habe jeden Tag gewogen, die Temperatur gemessen und alles aufgeschrieben."),
    hear("B1", "Sie mässed öppis, und d Zahl chunt Ihne komisch vor. Was mached Sie?", "Sie messen etwas, und die Zahl kommt Ihnen komisch vor. Was machen Sie?"),
    say("B1", "Ich schriib si gliich uf, so wie si isch. Und ich mäld s, bevor ich no emal mässe.", "Ich schreibe sie trotzdem auf, so wie sie ist. Und ich melde es, bevor ich noch einmal messe."),
    hear("B1", "Und wänn Sie sich verschriibed?", "Und wenn Sie sich verschreiben?"),
    say("B1", "En Striich dure, so dass mer d Zahl no cha läse, und di richtig nebedra, mit Datum und Name.", "Ein Strich durch, sodass man die Zahl noch lesen kann, und die richtige daneben, mit Datum und Namen."),
    hear("B2", "Vill würded s Blatt lieber nöi schriibe. Worum Sie nöd?", "Viele würden das Blatt lieber neu schreiben. Warum Sie nicht?"),
    say("B2", "Wil dänn niemer meh gseht, was passiert isch. En Fähler, wo versteckt wird, isch schlimmer als eine, wo da staht.", "Weil dann niemand mehr sieht, was passiert ist. Ein Fehler, der versteckt wird, ist schlimmer als einer, der dasteht."),
    hear("B1", "Bi eus dörfed Sie im Ruum kei Schmuck und kei Schminki träge. Isch das es Problem für Sie?", "Bei uns dürfen Sie im Raum keinen Schmuck und keine Schminke tragen. Ist das ein Problem für Sie?"),
    say("A2", "Nei, i de Backstube isch das au eso gsi. De Ring lah ich immer deheim.", "Nein, in der Backstube war das auch so. Den Ring lasse ich immer zu Hause."),
    hear("B1", "Mir schaffed i drüü Schichte, jedi dritt Wuche i de Nacht. Chönd Sie das iirichte?", "Wir arbeiten in drei Schichten, jede dritte Woche in der Nacht. Können Sie das einrichten?"),
    say("B1", "Ja, am Morge am drüü ufstah kenn ich scho. Wänn gseh ich de Plan?", "Ja, um drei Uhr am Morgen aufstehen kenne ich schon. Wann sehe ich den Plan?"),
    hear("B1", "En Monet vorher. Zerscht schaffed Sie aber nur am Tag, bis Sie alles kenned.", "Einen Monat vorher. Zuerst arbeiten Sie aber nur am Tag, bis Sie alles kennen."),
    say("A2", "Das isch guet. Und wer zeigt mir d Grät?", "Das ist gut. Und wer zeigt mir die Geräte?"),
    hear("B1", "D Frau Zogg. Si isch streng, aber bi ere händ scho vierzäh Lüüt glernt.", "Frau Zogg. Sie ist streng, aber bei ihr haben schon vierzehn Leute gelernt."),
  ],
  [
    { id: "odd-number", heard: 2, right: 3, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "chunt Ihne komisch vor", means: "kommt Ihnen komisch vor" } },
    { id: "wrong-line", heard: 4, right: 5, wrong: [9, 1, 11], lesson: "question-word", listen: { word: "verschriibed", means: "verschreiben" } },
    { id: "rewrite", heard: 6, right: 7, wrong: [1, 9, 11], lesson: "question-word", listen: { word: "nöi schriibe", means: "neu schreiben" } },
    { id: "night-weeks", heard: 10, right: 11, wrong: [5, 7, 3], lesson: "yes-no", listen: { word: "i de Nacht", means: "in der Nacht" } },
  ],
);
