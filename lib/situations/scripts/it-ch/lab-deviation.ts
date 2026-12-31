import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-deviation",
  [
    say("B1", "Ti chiamo dalla sala pesatura. Dalle due e mezza la bilancia segna troppo, per tre campioni di fila.", "I'm calling from the weighing room. Since half past two the scale has been showing too much, for three samples in a row."),
    hear("B1", "Troppo quanto?", "Too much by how much?"),
    say("B1", "Il limite è 505 milligrammi. Noi abbiamo 509, 511 e 510.", "The limit is 505 milligrams. We have 509, 511 and 510."),
    hear("B1", "La bilancia l'hai controllata?", "Have you checked the scale?"),
    say("B2", "Sì, con il peso di controllo, ed è giusta. Ho pesato gli stessi campioni anche sull'altra bilancia: il risultato è uguale.", "Yes, with the test weight, and it's right. I also weighed the same samples on the other scale: the result is the same."),
    hear("B2", "Allora il problema è la macchina, non la bilancia.", "Then the problem is the machine, not the scale."),
    say("B2", "Può darsi, ma non lo so ancora. So che alle due era tutto nei limiti, e che poi abbiamo aperto un sacco nuovo di polvere.", "Maybe, but I don't know yet. I know that at two everything was within the limits, and that then we opened a new bag of powder."),
    hear("B1", "La merce dopo le due è già in magazzino?", "Are the goods from after two already in the warehouse?"),
    say("B1", "Due cartoni sì. Li ho fatti bloccare, hanno già l'etichetta rossa. Gli altri quattro sono qui da me.", "Two boxes are. I've had them blocked, they already have the red label. The other four are here with me."),
    hear("A2", "E la linea, gira ancora?", "And the line, is it still running?"),
    say("A2", "No, l'ho fermata alle due e trentacinque.", "No, I stopped it at two thirty-five."),
    hear("B2", "Così perdiamo tutto il pomeriggio! Non potevi aspettare me?", "That costs us the whole afternoon! Couldn't you have waited for me?"),
    say("B2", "Ho preferito fermarla: ogni minuto sono altri duecento pezzi da controllare. Quando riparte lo decidi tu.", "I thought it better to stop it: every minute is another two hundred pieces to check. When it starts again is up to you."),
    hear("B1", "Hai fatto bene. Non tocchiamo niente, chiamo la qualità. E il rapporto?", "You did the right thing. We won't touch anything, I'll call quality. And the report?"),
    say("B1", "L'ho già cominciato: gli orari e i tre valori ci sono. Il motivo lo lascio in bianco finché non lo sappiamo.", "I've already started it: the times and the three values are in. I'll leave the reason blank until we know it."),
  ],
  [
    { id: "by-how-much", heard: 1, right: 2, wrong: [8, 10, 14], lesson: "question-word", listen: { word: "quanto", means: "how much" } },
    { id: "checked-scale", heard: 3, right: 4, wrong: [2, 12, 14], lesson: "yes-no", listen: { word: "controllata", means: "checked" } },
    { id: "in-warehouse", heard: 7, right: 8, wrong: [4, 12, 14], lesson: "yes-no", listen: { word: "magazzino", means: "warehouse" } },
    { id: "wait-for-me", heard: 11, right: 12, wrong: [2, 4, 8], lesson: "yes-no", listen: { word: "aspettare", means: "to wait" } },
  ],
);
