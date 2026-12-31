import { linesFrom, script } from "../script.ts";

const { hear, say } = linesFrom("wiktionary-en");

export default script(
  "interview-office",
  [
    hear("A2", "Thanks for coming in. Did you find us easily?", "Danke, dass Sie gekommen sind. Haben Sie uns gut gefunden?"),
    say("A2", "Yes, thank you. It's a lovely office.", "Ja, danke. Ein schönes Büro."),
    hear("B1", "So, walk me through your CV.", "Also, führen Sie mich durch Ihren Lebenslauf."),
    say("B1", "I trained in a bank and then moved into customer service.", "Ich habe die Lehre auf einer Bank gemacht und bin dann in den Kundendienst gewechselt."),
    hear("B1", "What drew you to us?", "Was hat Sie zu uns geführt?"),
    say("B1", "You handle claims within a week. I'd like to be part of that.", "Sie erledigen Schadenfälle innerhalb einer Woche. Da möchte ich mitarbeiten."),
    hear("B1", "Tell me about a time a customer was really upset.", "Erzählen Sie mir von einem Fall, in dem eine Kundin sehr verärgert war."),
    say("B1", "She had been passed from one desk to another. I took the case over and called her back every day.", "Sie wurde von einer Stelle zur nächsten geschickt. Ich habe den Fall übernommen und sie jeden Tag zurückgerufen."),
    hear("B2", "And looking back, what would you do differently?", "Und im Rückblick, was würden Sie anders machen?"),
    say("B2", "I'd bring in my manager sooner instead of trying to fix it all myself.", "Ich würde meine Vorgesetzte früher beiziehen, statt alles selbst lösen zu wollen."),
    hear("B1", "What are you less good at?", "Was können Sie weniger gut?"),
    say("B1", "I find it hard to say no, so I now check my diary before I agree to anything.", "Nein zu sagen fällt mir schwer. Darum schaue ich jetzt in die Agenda, bevor ich zusage."),
    hear("B1", "Is there anything you'd like to ask us?", "Möchten Sie uns etwas fragen?"),
    say("B1", "What would you want me to have done after three months?", "Was sollte ich nach drei Monaten erreicht haben?"),
    hear("A2", "Good question. We'll be in touch by Friday.", "Gute Frage. Wir melden uns bis Freitag."),
  ],
  [
    { id: "cv", heard: 2, right: 3, wrong: [1, 13, ["restaurant", 1]], lesson: "question-word", listen: { word: "CV", means: "Lebenslauf" } },
    { id: "drew-you", heard: 4, right: 5, wrong: [11, ["small-talk", 5], ["asking-the-way", 5]], lesson: "question-word", listen: { word: "drew you", means: "Sie zu uns geführt" } },
    { id: "less-good", heard: 10, right: 11, wrong: [3, 5, ["at-work", 3]], lesson: "question-word", listen: { word: "less good at", means: "weniger gut" } },
  ],
);
