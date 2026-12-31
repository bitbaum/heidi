import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "status-update",
  [
    hear("B1", "Got a minute? Where do we stand with the new packaging?", "Hast du kurz Zeit? Wo stehen wir mit der neuen Verpackung?"),
    say("B1", "The design is signed off and the texts are in. The boxes are the problem.", "Die Gestaltung ist abgesegnet, die Texte sind da. Das Problem sind die Schachteln."),
    hear("B1", "Don't tell me we're going to miss Friday.", "Sag jetzt nicht, dass wir den Freitag nicht schaffen."),
    say("B1", "I'm afraid we are. The printer is running eight days behind.", "Leider doch. Die Druckerei ist acht Tage im Rückstand."),
    hear("B1", "How long have you known about this?", "Seit wann weisst du das?"),
    say("B1", "Since last night. I wanted to come to you with a plan, not just a problem.", "Seit gestern Abend. Ich wollte mit einem Plan zu dir kommen und nicht nur mit einem Problem."),
    hear("B1", "OK, go ahead. What do you have in mind?", "Dann erzähl. Was hast du dir überlegt?"),
    say("B2", "We ship the first five hundred in the old boxes with a new label. The rest follows later.", "Wir verschicken die ersten fünfhundert in den alten Schachteln mit neuer Etikette. Der Rest folgt später."),
    hear("B1", "And what's that going to cost us?", "Und was kostet uns das?"),
    say("B2", "About 900 francs for the labels. I've asked the printer to cover half.", "Etwa 900 Franken für die Etiketten. Ich habe die Druckerei gebeten, die Hälfte zu übernehmen."),
    hear("B2", "Sales is breathing down my neck. What's a realistic date for the rest?", "Der Verkauf sitzt mir im Nacken. Welches Datum ist für den Rest realistisch?"),
    say("B1", "Tuesday the 21st. They say Monday, but I'd like a one-day buffer.", "Dienstag, der 21. Die Druckerei sagt Montag, aber ich möchte einen Tag Reserve."),
    hear("B1", "Good thinking. Next time, flag it the minute you hear, plan or no plan.", "Gut überlegt. Sag es nächstes Mal sofort, ob mit oder ohne Plan."),
    say("B1", "Point taken. I'll drop you a line as soon as the boxes are in.", "Ist notiert. Ich schreibe dir, sobald die Schachteln da sind."),
  ],
  [
    { id: "how-long", heard: 4, right: 5, wrong: [1, 9, 11], lesson: "question-word", listen: { word: "How long", means: "seit wann" } },
    { id: "in-mind", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "in mind", means: "sich überlegt haben" } },
    { id: "cost-us", heard: 8, right: 9, wrong: [5, 7, 11], lesson: "question-word", listen: { word: "cost", means: "kosten" } },
    { id: "realistic-date", heard: 10, right: 11, wrong: [1, 5, 9], lesson: "word", listen: { word: "realistic date", means: "realistisches Datum" } },
  ],
);
