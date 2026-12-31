import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-ask-info",
  [
    say("A2", "Guten Tag. Ich interessiere mich für den Kochkurs. Gibt es noch freie Plätze?", "Hello. I'm interested in the cookery course. Are there any places left?"),
    hear("A2", "Am Montag leider nicht mehr. Geht bei Ihnen auch ein anderer Tag?", "Not on Mondays any more, I'm afraid. Would another day work for you too?"),
    say("A2", "Ja, am Donnerstag habe ich Zeit. Wann beginnt der Kurs?", "Yes, I'm free on Thursdays. When does the course start?"),
    hear("A2", "Um 18.30 Uhr, und um halb zehn sind wir fertig.", "At 6.30 pm, and we finish at half past nine."),
    say("A1", "Das passt mir. Was kostet der Kurs?", "That suits me. How much is the course?"),
    hear("A2", "240 Franken für vier Abende. Das Essen ist inbegriffen.", "240 francs for four evenings. The food is included."),
    say("A2", "Gut. Kann ich mit Karte bezahlen?", "Good. Can I pay by card?"),
    hear("A2", "Ja, oder Sie bekommen eine Rechnung. Haben Sie noch eine Frage?", "Yes, or you can have an invoice. Do you have another question?"),
    say("A2", "Ja, muss ich etwas mitbringen?", "Yes, do I have to bring anything?"),
    hear("A2", "Eine Schürze und eine Dose für die Reste. Essen Sie alles?", "An apron and a box for the leftovers. Do you eat everything?"),
    say("A2", "Fast alles, nur kein Schweinefleisch. Ist das ein Problem?", "Almost everything, just no pork. Is that a problem?"),
    hear("A2", "Nein, gar nicht. Möchten Sie sich gleich anmelden?", "No, not at all. Would you like to sign up now?"),
    say("A2", "Ja, gern. Was brauchen Sie von mir?", "Yes, please. What do you need from me?"),
    hear("A1", "Nur den Namen und die Telefonnummer, bitte.", "Just your name and phone number, please."),
    say("A1", "Dominique Favre, 079 555 01 23. Vielen Dank und bis Donnerstag!", "Dominique Favre, 079 555 01 23. Thank you very much, and see you on Thursday!"),
  ],
  [
    { id: "anderer-tag", heard: 1, right: 2, wrong: [10, 14, 6], lesson: "yes-no", listen: { word: "ein anderer Tag", means: "another day" } },
    { id: "essen-alles", heard: 9, right: 10, wrong: [14, 6, 4], lesson: "yes-no", listen: { word: "alles", means: "everything" } },
    { id: "anmelden", heard: 11, right: 12, wrong: [10, ["exam-introduce", 5], ["exam-introduce", 9]], lesson: "offer", listen: { word: "anmelden", means: "to sign up" } },
    { id: "name-nummer", heard: 13, right: 14, wrong: [10, 6, 2], lesson: "request", listen: { word: "Telefonnummer", means: "phone number" } },
  ],
);
