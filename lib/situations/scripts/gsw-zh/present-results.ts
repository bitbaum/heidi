import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "present-results",
  [
    hear("B1", "Mir händ zwänzg Minute. Fangsch grad mit em Wichtigschte aa?", "Wir haben zwanzig Minuten. Fängst du gleich mit dem Wichtigsten an?"),
    say("B1", "Gärn. De Umsatz isch acht Prozänt höcher als vor eme Jahr, de Gwünn aber nöd.", "Gern. Der Umsatz ist acht Prozent höher als vor einem Jahr, der Gewinn aber nicht."),
    hear("B1", "Wie chunt das?", "Wie kommt das?"),
    say("B2", "Mir händ meh verchauft, aber de Transport choschtet eus en Drittel meh als letscht Jahr.", "Wir haben mehr verkauft, aber der Transport kostet uns einen Drittel mehr als letztes Jahr."),
    hear("B1", "I welem Monet isch es am schlimmschte gsi?", "In welchem Monat war es am schlimmsten?"),
    say("B1", "Im Auguscht. Da gsehnd ihr, wie d Linie abegaht. Sit em Septämber gaht s wider ufe.", "Im August. Hier seht ihr, wie die Linie hinuntergeht. Seit September geht es wieder hinauf."),
    hear("B1", "Und was händ ihr degege gmacht?", "Und was habt ihr dagegen gemacht?"),
    say("B2", "Mir lifered nur no zweimal i de Wuche, defür isch jede Lastwage voll. Das spart öppe viertuusig im Monet.", "Wir liefern nur noch zweimal in der Woche, dafür mit vollen Lastwagen. Das spart etwa viertausend im Monat."),
    hear("B2", "Und wie vill Chunde händ mir deswäge verlore?", "Und wie viele Kunden haben wir deswegen verloren?"),
    say("B1", "Die Zahl han ich nöd debii. Ich schick si eu bis morn am Mittag.", "Diese Zahl habe ich nicht dabei. Ich schicke sie euch bis morgen Mittag."),
    hear("B1", "Säg wenigschtens ungefähr. Zäh oder hundert?", "Sag wenigstens ungefähr. Zehn oder hundert?"),
    say("B2", "Ich wett nöd rate. Sicher isch nur: Di zäh gröschte sind alli blibe.", "Ich möchte nicht raten. Sicher ist nur: Die zehn grössten sind alle geblieben."),
    hear("B1", "Das isch ehrlich. Was bruuchsch jetzt vo eus?", "Das ist ehrlich. Was brauchst du jetzt von uns?"),
    say("B1", "Es Ja für de nöi Lieferplan bis Änd Jahr. Dänn lueged mir s wider zäme aa.", "Ein Ja für den neuen Lieferplan bis Ende Jahr. Dann schauen wir es wieder zusammen an."),
    hear("A2", "Das Ja häsch. Merci, das isch klar gsi.", "Das Ja hast du. Danke, das war klar."),
  ],
  [
    { id: "reason", heard: 2, right: 3, wrong: [5, 13, 9], lesson: "question-word", listen: { word: "Wie chunt das", means: "Wie kommt das" } },
    { id: "month", heard: 4, right: 5, wrong: [3, 7, 13], lesson: "question-word", listen: { word: "welem Monet", means: "welchem Monat" } },
    { id: "customers-lost", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "verlore", means: "verloren" } },
    { id: "need-now", heard: 12, right: 13, wrong: [5, 3, 7], lesson: "question-word", listen: { word: "bruuchsch", means: "brauchst" } },
  ],
);
