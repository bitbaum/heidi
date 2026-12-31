import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-tech",
  [
    hear("B1", "Verzelled Sie vo eme Projekt, aber bitte eso, dass s au mini Mueter verstaht.", "Erzählen Sie von einem Projekt, aber bitte so, dass es auch meine Mutter versteht."),
    say("B1", "Mir händ für e Spitex e App gmacht. D Pflegerin gseht am Morge uf em Handy, zu wem si mues.", "Wir haben für eine Spitex eine App gemacht. Die Pflegerin sieht am Morgen auf dem Handy, zu wem sie muss."),
    hear("B1", "Und was isch Ihre Teil gsi?", "Und was war Ihr Teil?"),
    say("B2", "D App mues au im Chäller lauffe, ohni Netz. Das han ich baut: Si speicheret alles und schickt s spööter.", "Die App muss auch im Keller laufen, ohne Netz. Das habe ich gebaut: Sie speichert alles und schickt es später."),
    hear("B2", "Worum händ Sie das sälber baut und nöd öppis Fertigs gno?", "Warum haben Sie das selbst gebaut und nicht etwas Fertiges genommen?"),
    say("B2", "Mir händ zwei fertigi Lösige uusprobiert. Beidi händ Date verlore, wänn zwei Lüüt zur gliiche Ziit gschribe händ.", "Wir haben zwei fertige Lösungen getestet. Beide haben Daten verloren, wenn zwei Leute gleichzeitig geschrieben haben."),
    hear("B1", "Und was isch schief gange?", "Und was ist schiefgegangen?"),
    say("B2", "De Akku isch am Mittag leer gsi. Mir hetted vorher sölle uf eme alte Handy teschte.", "Der Akku war am Mittag leer. Wir hätten vorher auf einem alten Handy testen sollen."),
    hear("B2", "E Kollegin findet Ihre Code z kompliziert. Wie reagiered Sie?", "Eine Kollegin findet Ihren Code zu kompliziert. Wie reagieren Sie?"),
    say("B2", "Ich frag si, was si nöd verstaht. Meischtens hät si rächt, und ich mach s eifacher.", "Ich frage sie, wo sie aussteigt. Meistens hat sie recht, und ich mache es einfacher."),
    hear("B1", "Was wänd Sie vo eus wüsse?", "Was möchten Sie von uns wissen?"),
    say("B1", "Wie entscheided Sie im Team, was zerscht chunt?", "Wie entscheiden Sie im Team, was zuerst kommt?"),
    hear("B2", "Jede zweite Mäntig hocked mir zäme. De Chund redt mit, aber s letschte Wort hät s Team.", "Jeden zweiten Montag setzen wir uns zusammen. Der Kunde redet mit, aber das letzte Wort hat das Team."),
    say("B1", "Und wer mues as Telefon, wänn am Sunntig öppis nöd laufft?", "Und wer muss ans Telefon, wenn am Sonntag etwas nicht läuft?"),
    hear("B1", "Da wächsled mir ab, öppe jedi füfti Wuche isch mer dra. Das wird extra zalt.", "Da wechseln wir ab, etwa jede fünfte Woche ist man dran. Das wird extra bezahlt."),
  ],
  [
    { id: "your-part", heard: 2, right: 3, wrong: [9, 11, 13], lesson: "question-word", listen: { word: "Ihre Teil", means: "Ihr Teil" } },
    { id: "ready-made", heard: 4, right: 5, wrong: [9, 13, 1], lesson: "question-word", listen: { word: "öppis Fertigs", means: "etwas Fertiges" } },
    { id: "went-wrong", heard: 6, right: 7, wrong: [11, 1, 9], lesson: "question-word", listen: { word: "schief gange", means: "schiefgegangen" } },
    { id: "too-complicated", heard: 8, right: 9, wrong: [5, 1, 13], lesson: "question-word", listen: { word: "reagiered", means: "reagieren" } },
  ],
);
