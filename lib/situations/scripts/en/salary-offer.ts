import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "salary-offer",
  [
    hear("B1", "We'd love to have you on board. We can offer 6,100 francs a month, times thirteen.", "Wir möchten Sie sehr gern bei uns haben. Wir bieten 6100 Franken im Monat, mal dreizehn."),
    say("B1", "Thank you, that's wonderful news. Is that for a full-time position?", "Danke, das freut mich sehr. Gilt das für ein volles Pensum?"),
    hear("B1", "Yes, a hundred percent, with five weeks of vacation. How does that sound?", "Ja, für hundert Prozent, mit fünf Wochen Ferien. Wie klingt das für Sie?"),
    say("B2", "I was hoping for something closer to 6,700. I'd be running two product lines from day one.", "Ich hatte eher mit 6700 gerechnet. Ich würde ja vom ersten Tag an zwei Produktlinien betreuen."),
    hear("B2", "That's above our range for this role. The most I can do is 6,350. Would you accept that?", "Das liegt über unserem Rahmen für diese Stelle. Höchstens 6350 sind möglich. Wären Sie damit einverstanden?"),
    say("B2", "If we can look at it again after six months. Say, 6,700 if I've met my targets.", "Wenn wir es nach sechs Monaten noch einmal anschauen. Sagen wir 6700, falls ich die Ziele erreicht habe."),
    hear("B2", "I can put a salary review in the contract, but not the figure.", "Ein Lohngespräch kann ich in den Vertrag schreiben, die Zahl aber nicht."),
    say("B1", "That's fair. How long is the probation period, by the way?", "Das ist in Ordnung. Wie lange dauert übrigens die Probezeit?"),
    hear("B1", "Three months. Is there anything else you'd need from us?", "Drei Monate. Brauchen Sie sonst noch etwas von uns?"),
    say("B1", "Yes, I'd like to work ninety percent. I take care of my father one afternoon a week.", "Ja, ich möchte neunzig Prozent arbeiten. An einem Nachmittag pro Woche betreue ich meinen Vater."),
    hear("B1", "That's doable, with the salary adjusted. Which afternoon would it be?", "Das lässt sich machen, der Lohn wird dann angepasst. Welcher Nachmittag wäre es?"),
    say("B1", "Fridays. Could you send me the whole offer in writing?", "Am Freitag. Könnten Sie mir das ganze Angebot schriftlich schicken?"),
    hear("B1", "You'll have it tomorrow. When can we expect your answer?", "Sie haben es morgen. Wann dürfen wir mit Ihrer Antwort rechnen?"),
    say("B1", "Give me the weekend. I'll call you first thing Monday morning.", "Geben Sie mir das Wochenende. Ich rufe Sie am Montag gleich am Morgen an."),
    hear("A2", "Perfect. We're keeping our fingers crossed!", "Perfekt. Wir drücken die Daumen!"),
  ],
  [
    { id: "sound", heard: 2, right: 3, wrong: [11, ["interview-lead", 7], ["interview-tech", 3]], lesson: "question-word", listen: { word: "How does that sound", means: "Wie klingt das" } },
    { id: "accept", heard: 4, right: 5, wrong: [11, ["interview-care", 7], ["interview-trade", 3]], lesson: "yes-no", listen: { word: "accept", means: "annehmen, einverstanden sein" } },
    { id: "which-afternoon", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "Which afternoon", means: "welcher Nachmittag" } },
    { id: "expect-answer", heard: 12, right: 13, wrong: [9, 3, 1], lesson: "question-word", listen: { word: "expect your answer", means: "mit Ihrer Antwort rechnen" } },
  ],
);
