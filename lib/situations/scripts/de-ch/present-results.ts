import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "present-results",
  [
    say("B1", "Das Wichtigste zuerst: Der Umsatz ist im dritten Quartal um acht Prozent gestiegen.", "The most important thing first: sales rose by eight per cent in the third quarter."),
    hear("B1", "Schön. Aber warum ist der Gewinn dann nicht gestiegen?", "Nice. But then why hasn't the profit gone up?"),
    say("B2", "Weil der Versand teurer geworden ist. Pro Paket zahlen wir jetzt 9 statt 7 Franken.", "Because shipping has become more expensive. We now pay 9 francs per parcel instead of 7."),
    hear("B1", "Und was zeigt die rote Linie auf der Grafik?", "And what does the red line on the chart show?"),
    say("B1", "Die Rücksendungen. Im August waren es doppelt so viele wie im Juni.", "The returns. In August there were twice as many as in June."),
    hear("B2", "Doppelt so viele? Wie erklären Sie sich das?", "Twice as many? How do you explain that?"),
    say("B2", "Eine Regenjacke fällt zu klein aus. Seit das auf der Website steht, geht die Zahl zurück.", "One of the rain jackets runs small. Since we put that on the website, the number has been going down."),
    hear("B2", "Und wie hoch ist unsere Marge in der Westschweiz?", "And how high is our margin in French-speaking Switzerland?"),
    say("B1", "Diese Zahl habe ich nicht hier. Ich schicke sie Ihnen lieber heute Abend, als etwas Falsches zu sagen.", "I don't have that figure here. I'd rather send it to you this evening than say something wrong."),
    hear("B1", "Einverstanden. Was heisst das alles für das nächste Quartal?", "Fine. What does all this mean for the next quarter?"),
    say("B2", "Wenn der Versand so teuer bleibt, verkaufen wir zwar mehr, verdienen aber nicht mehr.", "If shipping stays this expensive, we'll sell more but not earn more."),
    hear("B1", "Und was brauchen Sie von uns?", "And what do you need from us?"),
    say("B2", "Einen Entscheid bis Ende Monat: Dürfen wir mit einem zweiten Transporteur verhandeln?", "A decision by the end of the month: may we negotiate with a second carrier?"),
    hear("B1", "Das setzen wir am Montag auf die Traktandenliste. Danke, das war sehr klar.", "We'll put that on the agenda on Monday. Thank you, that was very clear."),
  ],
  [
    { id: "gewinn", heard: 1, right: 2, wrong: [12, ["client-needs", 10], ["interview-phone", 3]], lesson: "question-word", listen: { word: "warum", means: "why" } },
    { id: "rote-linie", heard: 3, right: 4, wrong: [10, 12, ["negotiation", 8]], lesson: "question-word", listen: { word: "rote Linie", means: "red line" } },
    { id: "marge", heard: 7, right: 8, wrong: [6, 2, ["unhappy-client", 11]], lesson: "question-word", listen: { word: "Marge", means: "margin" } },
    { id: "von-uns", heard: 11, right: 12, wrong: [4, 8, ["client-needs", 2]], lesson: "question-word", listen: { word: "brauchen", means: "need" } },
  ],
);
