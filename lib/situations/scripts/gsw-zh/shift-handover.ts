import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shift-handover",
  [
    hear("A2", "Hoi! Geschter han ich frei gha. Was mues ich wüsse?", "Hallo! Gestern hatte ich frei. Was muss ich wissen?"),
    say("B1", "S Wichtigschte zerscht: De Herr Graf isch bim Ufstah unsicher gsi. Zweimal han ich en müesse hebe.", "Das Wichtigste zuerst: Herr Graf war beim Aufstehen unsicher. Zweimal musste ich ihn halten."),
    hear("B1", "Oje. Dörf er no elei ufstah?", "Oje. Darf er noch allein aufstehen?"),
    say("B1", "Hüt nöd, bitte gang immer mit. D Ärztin chunt morn am Morge go luege.", "Heute nicht, bitte geh immer mit. Die Ärztin kommt morgen Vormittag nachsehen."),
    hear("A2", "Guet. Wie vill hät er trunke?", "Gut. Wie viel hat er getrunken?"),
    say("A2", "Nur zwei Gläser sit em Morge. Tee gaht besser als Wasser.", "Nur zwei Gläser seit dem Morgen. Tee geht besser als Wasser."),
    hear("A2", "Dänn bring ich em spööter en Tee. Und wie gaht s de Frau Sutter?", "Dann bringe ich ihm später einen Tee. Und wie geht es Frau Sutter?"),
    say("B1", "Si hät am Mittag nüt gesse und fascht nüt gredt. So kenn ich si nöd.", "Sie hat am Mittag nichts gegessen und fast nichts geredet. So kenne ich sie nicht."),
    hear("B1", "Tuet ere öppis weh?", "Tut ihr etwas weh?"),
    say("B1", "Si seit nei. Aber si wartet sit em Morge uf de Aaruef vo ihrem Sohn.", "Sie sagt Nein. Aber sie wartet seit dem Morgen auf den Anruf ihres Sohnes."),
    hear("B1", "Ah so. Söll ich em Sohn emal aalüte?", "Ach so. Soll ich den Sohn einmal anrufen?"),
    say("B1", "Ja, gärn, wänn er sich bis am füfi nöd mäldet. D Nummere staht im Dossier.", "Ja, gern, wenn er sich bis fünf nicht meldet. Die Nummer steht im Dossier."),
    hear("A2", "Mach ich. Isch susch no öppis offe?", "Mach ich. Ist sonst noch etwas offen?"),
    say("A2", "Nur d Wösch vom Zimmer nüün, si isch no im Tumbler. Alles anderi han ich ufgschriebe.", "Nur die Wäsche von Zimmer neun, sie ist noch im Tumbler. Alles andere habe ich aufgeschrieben."),
    hear("A2", "Merci, jetzt weiss ich Bscheid. Gang hei und leg d Füess ufe!", "Danke, jetzt weiss ich Bescheid. Geh nach Hause und leg die Füsse hoch!"),
  ],
  [
    { id: "get-up", heard: 2, right: 3, wrong: [5, 11, 13], lesson: "yes-no", listen: { word: "elei ufstah", means: "allein aufstehen" } },
    { id: "drunk", heard: 4, right: 5, wrong: [7, 11, 3], lesson: "question-word", listen: { word: "trunke", means: "getrunken" } },
    { id: "hurting", heard: 8, right: 9, wrong: [1, 5, 13], lesson: "yes-no", listen: { word: "weh", means: "weh" } },
    { id: "still-open", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "offe", means: "offen" } },
  ],
);
