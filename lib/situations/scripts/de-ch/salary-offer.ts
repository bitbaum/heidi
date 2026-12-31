import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "salary-offer",
  [
    hear("B1", "Wir möchten Ihnen die Stelle gern geben. Was halten Sie von 5200 Franken im Monat, mal dreizehn?", "We'd like to give you the job. How do 5,200 francs a month sound, times thirteen?"),
    say("B1", "Das freut mich sehr. Gilt dieser Betrag für 100 oder für 80 Prozent?", "I'm very pleased. Is that amount for 100 or for 80 per cent?"),
    hear("B1", "Für ein Pensum von 80 Prozent. Dazu kommen fünf Wochen Ferien.", "For a workload of 80 per cent. On top of that there are five weeks' holiday."),
    say("B1", "Danke für das Angebot. Ehrlich gesagt habe ich mit etwa 5600 Franken gerechnet.", "Thank you for the offer. To be honest, I had expected about 5,600 francs."),
    hear("B1", "Das liegt über unserem Budget. Wie begründen Sie das?", "That's above our budget. What are your reasons?"),
    say("B1", "Ich bringe sechs Jahre Erfahrung mit und kann vom ersten Tag an auch Ihre Lernenden betreuen.", "I bring six years' experience and can look after your apprentices from day one."),
    hear("B1", "Das ist ein Argument. 5400 wären möglich, mehr geht im ersten Jahr nicht.", "That's a point. 5,400 would be possible; we can't do more in the first year."),
    say("B1", "Können wir festhalten, dass wir nach der Probezeit nochmals über den Lohn reden?", "Can we put on record that we'll talk about the salary again after the trial period?"),
    hear("B1", "Ja, das schreibe ich in den Vertrag. Die Probezeit dauert drei Monate.", "Yes, I'll put that in the contract. The trial period is three months."),
    say("B1", "Und beteiligen Sie sich an einer Weiterbildung? Ich möchte im Herbst einen Kurs anfangen.", "And do you contribute to further training? I'd like to start a course in the autumn."),
    hear("B1", "Ja, wir zahlen die Hälfte. Sind wir uns also einig?", "Yes, we pay half. So are we agreed?"),
    say("B1", "Fast. Ich möchte den Vertrag zuerst in Ruhe lesen. Reicht Ihnen meine Antwort am Donnerstag?", "Almost. I'd like to read the contract in peace first. Is it all right if I answer on Thursday?"),
    hear("A2", "Natürlich. Sie haben den Vertrag heute noch im Postfach.", "Of course. You'll have the contract in your inbox today."),
  ],
  [
    { id: "begruenden", heard: 4, right: 5, wrong: [9, 11, ["client-needs", 8]], lesson: "question-word", listen: { word: "begründen", means: "give reasons" } },
    { id: "einig", heard: 10, right: 11, wrong: [5, ["interview-phone", 13], ["present-results", 8]], lesson: "yes-no", listen: { word: "einig", means: "agreed" } },
    { id: "angebot", heard: 0, right: 1, wrong: [["present-results", 0], ["join-club", 4], ["interview-tech", 7]], lesson: "question-word", listen: { word: "halten Sie von", means: "do you think of" } },
  ],
);
