import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "disagree-meeting",
  [
    hear("B1", "Also, mir zeiged s nöi Grät Änd März a de Mäss. Sind alli iiverstande?", "Also, wir zeigen das neue Gerät Ende März an der Messe. Sind alle einverstanden?"),
    say("B1", "Ich gseh s ächli anders. Für mich isch de März z früe.", "Ich sehe es etwas anders. Für mich ist der März zu früh."),
    hear("B1", "D Konkurränz isch aber au dört. Worum söll das z früe si?", "Die Konkurrenz ist aber auch dort. Warum soll das zu früh sein?"),
    say("B1", "Us zwei Gründ: De Akku wird no z heiss, und d Aaleitig git s erscht uf Dütsch.", "Aus zwei Gründen: Der Akku wird noch zu heiss, und die Anleitung gibt es erst auf Deutsch."),
    hear("B1", "Aber i füf Minute merkt das doch niemer!", "Aber in fünf Minuten merkt das doch niemand!"),
    say("B2", "Da bin ich nöd sicher. Geschter han ich s Grät nach zäh Minute nüme chönne hebe.", "Da bin ich nicht sicher. Gestern habe ich das Gerät nach zehn Minuten nicht mehr halten können."),
    hear("B1", "Mir händ de Stand aber scho zalt. Sölled mir deheim blibe?", "Wir haben den Stand aber schon bezahlt. Sollen wir zu Hause bleiben?"),
    say("B2", "Nei. Mir zeiged en Film und schriibed Adrässe uf. S Grät sälber zeiged mir dänn im Mai.", "Nein. Wir zeigen einen Film und schreiben Adressen auf. Das Gerät selbst zeigen wir dann im Mai."),
    hear("B1", "En Film isch halt nöd s Gliiche. Und wer macht dä?", "Ein Film ist halt nicht das Gleiche. Und wer macht den?"),
    say("B1", "Das übernimm ich mit em Timo. Am zwänzgschte Februar isch er parat.", "Das übernehme ich mit Timo. Am zwanzigsten Februar ist er bereit."),
    hear("B1", "Und wänn de Akku bis dänn i Ornig isch?", "Und wenn der Akku bis dann in Ordnung ist?"),
    say("B1", "Dänn nämed mir s Grät mit. Mir entscheided nach em nöchschte Tescht, am erschte März.", "Dann nehmen wir das Gerät mit. Wir entscheiden nach dem nächsten Test, am ersten März."),
    hear("B1", "Mit dem chan ich läbe. Gaht das für alli?", "Damit kann ich leben. Geht das für alle?"),
    say("A2", "Für mich passt s. Ich schriib s is Protokoll.", "Für mich passt es. Ich schreibe es ins Protokoll."),
  ],
  [
    { id: "too-early", heard: 2, right: 3, wrong: [9, 13, 11], lesson: "question-word", listen: { word: "z früe", means: "zu früh" } },
    { id: "stay-home", heard: 6, right: 7, wrong: [9, 3, ["at-work", 7]], lesson: "yes-no", listen: { word: "deheim blibe", means: "zu Hause bleiben" } },
    { id: "who-makes", heard: 8, right: 9, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "wer", means: "wer" } },
    { id: "battery-fixed", heard: 10, right: 11, wrong: [3, ["coffee-break", 3], ["office-phone", 6]], lesson: "question-word", listen: { word: "i Ornig", means: "in Ordnung" } },
  ],
);
