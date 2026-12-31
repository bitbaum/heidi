import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "lab-deviation",
  [
    say("B1", "Sandro, ich muss dir etwas melden. Drei Proben von heute Nachmittag sind zu schwer.", "Sandro, I have to report something to you. Three samples from this afternoon are too heavy."),
    hear("B1", "Wie viel zu schwer, und seit wann?", "How much too heavy, and since when?"),
    say("B2", "Zwischen 0,4 und 0,6 Gramm über der Grenze. Die Probe von 14 Uhr war noch in Ordnung, die von halb drei nicht mehr.", "Between 0.4 and 0.6 grams over the limit. The 2 pm sample was still fine; the one from half past two wasn't."),
    hear("B1", "Hast du die Waage geprüft?", "Have you checked the scales?"),
    say("B1", "Ja, mit dem Prüfgewicht. Sie zeigt richtig an. Danach habe ich alle drei Proben noch einmal gewogen.", "Yes, with the test weight. They read correctly. After that I weighed all three samples again."),
    hear("B2", "Und woran könnte es liegen?", "And what could be causing it?"),
    say("B2", "Sicher weiss ich es nicht. Ich vermute, es ist die neue Folie. Die Rolle haben wir um Viertel nach zwei eingesetzt.", "I don't know for certain. I suspect it's the new film. We put the roll in at a quarter past two."),
    hear("B1", "Ist schon etwas davon ins Lager gegangen?", "Has any of it already gone to the warehouse?"),
    say("B2", "Eine Palette, um 14.40 Uhr. Ich habe dort angerufen, sie ist jetzt gesperrt und mit einem roten Zettel markiert.", "One pallet, at 2.40 pm. I called them; it's now blocked and marked with a red label."),
    hear("B1", "Gut. Läuft die Maschine noch?", "Good. Is the machine still running?"),
    say("B1", "Nein, ich habe sie angehalten. Oder hätte ich damit auf dich warten sollen?", "No, I've stopped it. Or should I have waited for you?"),
    hear("B1", "Nein, das war richtig. Wer entscheidet jetzt über die Palette?", "No, that was right. Who decides about the pallet now?"),
    say("B2", "Die Qualitätssicherung, nicht wir zwei. Soll ich dort anrufen, oder machst du das?", "Quality assurance, not the two of us. Shall I call them, or will you?"),
    hear("B1", "Das mache ich. Schreib bitte alles auf, bevor du nach Hause gehst.", "I'll do that. Please write everything down before you go home."),
    say("B1", "Das Formular ist schon halb ausgefüllt. Du hast es in zwanzig Minuten.", "The form is already half filled in. You'll have it in twenty minutes."),
  ],
  [
    { id: "waage", heard: 3, right: 4, wrong: [6, 8, 12], lesson: "yes-no", listen: { word: "Waage", means: "scales" } },
    { id: "ursache", heard: 5, right: 6, wrong: [4, 14, 8], lesson: "question-word", listen: { word: "woran", means: "what … caused by" } },
    { id: "lager", heard: 7, right: 8, wrong: [12, 14, 2], lesson: "yes-no", listen: { word: "Lager", means: "warehouse" } },
    { id: "maschine", heard: 9, right: 10, wrong: [2, 12, 14], lesson: "yes-no", listen: { word: "Läuft", means: "is … running" } },
  ],
);
