import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-ask-info",
  [
    say("A1", "Hello, I'd like some information about the cooking class, please.", "Guten Tag, ich hätte gern Auskunft über den Kochkurs."),
    hear("A2", "Of course. We have one for beginners and one for baking. Which one would you like?", "Gern. Wir haben einen für Anfänger und einen fürs Backen. Welchen möchten Sie?"),
    say("A1", "The one for beginners. What day is it on?", "Den für Anfänger. An welchem Tag ist er?"),
    hear("A2", "Mondays, from six thirty to nine, for eight weeks.", "Am Montag, von halb sieben bis neun, acht Wochen lang."),
    say("A1", "That's good for me. How much is it?", "Das passt mir gut. Wie viel kostet er?"),
    hear("A2", "280 francs, with all the food. Oh, I'm sorry, I see that Monday is full.", "280 Franken, mit allen Lebensmitteln. Oh, tut mir leid, ich sehe gerade, der Montag ist voll."),
    say("A2", "Oh, that's a shame. Is there another day?", "Oh, schade. Gibt es noch einen anderen Tag?"),
    hear("A2", "Yes, Wednesday evening or Saturday morning. Which would you prefer?", "Ja, am Mittwochabend oder am Samstagmorgen. Was wäre Ihnen lieber?"),
    say("A2", "Wednesday, please, because I work on Saturdays. Is it at the same time?", "Mittwoch, bitte, denn am Samstag arbeite ich. Ist er zur gleichen Zeit?"),
    hear("A2", "Yes, the same time and the same price. Do you have any other questions?", "Ja, gleiche Zeit und gleicher Preis. Haben Sie sonst noch Fragen?"),
    say("A1", "Yes. What do I need to bring?", "Ja. Was muss ich dabeihaben?"),
    hear("A2", "An apron and a box for the leftovers. Would you like to sign up now?", "Eine Schürze und eine Dose für die Reste. Möchten Sie sich gleich anmelden?"),
    say("A1", "Yes, please. Can I pay here?", "Ja, bitte. Kann ich hier bezahlen?"),
    hear("A2", "You'll get a bill by mail. What's your address, please?", "Sie bekommen eine Rechnung per Post. Wie ist Ihre Adresse, bitte?"),
    say("A2", "It's 12 Garden Street. Thank you for your help, and see you on Wednesday!", "Gartenstrasse 12. Danke für Ihre Hilfe, und bis am Mittwoch!"),
  ],
  [
    { id: "which-class", heard: 1, right: 2, wrong: [6, 12, 14], lesson: "question-word", listen: { word: "beginners", means: "Anfänger" } },
    { id: "prefer", heard: 7, right: 8, wrong: [0, 2, 12], lesson: "question-word", listen: { word: "prefer", means: "lieber haben" } },
    { id: "sign-up", heard: 11, right: 12, wrong: [0, 2, 6], lesson: "yes-no", listen: { word: "sign up", means: "sich anmelden" } },
    { id: "address", heard: 13, right: 14, wrong: [2, 6, 10], lesson: "question-word", listen: { word: "address", means: "Adresse" } },
  ],
);
