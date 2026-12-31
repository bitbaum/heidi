import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-hospitality",
  [
    say("A2", "Guten Tag, ich habe um zehn Uhr einen Termin mit Herrn Bieri.", "Hello, I have an appointment with Mr Bieri at ten."),
    hear("A2", "Das bin ich. Setzen wir uns. In welchen Sprachen können Sie unsere Gäste empfangen?", "That's me. Let's sit down. In which languages can you welcome our guests?"),
    say("A2", "Auf Englisch und Spanisch ohne Probleme. Auf Deutsch geht es auch, wenn niemand zu schnell spricht.", "In English and Spanish, no problem. German works too, if nobody speaks too fast."),
    hear("A2", "Wo haben Sie schon an der Réception gearbeitet?", "Where have you worked at a front desk before?"),
    say("A2", "Zwei Sommer in einem Hotel mit 60 Zimmern. Am Morgen habe ich beim Frühstück geholfen.", "Two summers in a hotel with 60 rooms. In the mornings I helped with breakfast."),
    hear("B1", "Es ist 23 Uhr, ein Gast kommt an, und sein Zimmer ist nicht bereit. Was tun Sie?", "It's 11 pm, a guest arrives and his room isn't ready. What do you do?"),
    say("B1", "Ich entschuldige mich, offeriere ihm etwas an der Bar und suche sofort ein anderes Zimmer.", "I apologise, offer him something at the bar and look for another room straight away."),
    hear("A2", "Gut. Wir brauchen vor allem am Wochenende Leute. Geht das bei Ihnen?", "Good. We mostly need people at weekends. Does that work for you?"),
    say("A2", "Am Samstag immer, am Sonntag nur jede zweite Woche. Ich habe ein kleines Kind.", "Saturdays always, Sundays only every other week. I have a small child."),
    hear("A2", "Danke, dass Sie das gleich sagen. Damit kann ich planen.", "Thank you for telling me straight away. I can plan with that."),
    say("A2", "Wie sind die Arbeitszeiten unter der Woche?", "What are the working hours during the week?"),
    hear("A2", "Die Frühschicht geht von 6.30 bis 15 Uhr, die Spätschicht von 14.30 bis 23 Uhr.", "The early shift runs from 6.30 am to 3 pm, the late shift from 2.30 to 11 pm."),
    say("A2", "Und was passiert mit dem Trinkgeld?", "And what happens with the tips?"),
    hear("A2", "Das teilen wir Ende Monat im ganzen Team. Können Sie am Freitag zur Probe arbeiten?", "We share them among the whole team at the end of the month. Can you do a trial shift on Friday?"),
    say("A2", "Ja, gern. Ist der Probetag bezahlt?", "Yes, I'd like that. Is the trial day paid?"),
    hear("A2", "Natürlich. Sie bekommen 150 Franken und das Mittagessen.", "Of course. You get 150 francs and lunch."),
  ],
  [
    { id: "sprachen", heard: 1, right: 2, wrong: [6, 8, ["client-needs", 12]], lesson: "question-word", listen: { word: "Sprachen", means: "languages" } },
    { id: "wo-reception", heard: 3, right: 4, wrong: [2, 8, ["client-needs", 6]], lesson: "question-word", listen: { word: "Wo", means: "where" } },
    { id: "zimmer-nicht-bereit", heard: 5, right: 6, wrong: [4, 2, ["negotiation", 10]], lesson: "question-word", listen: { word: "nicht bereit", means: "not ready" } },
    { id: "wochenende", heard: 7, right: 8, wrong: [6, 4, ["interview-phone", 9]], lesson: "yes-no", listen: { word: "am Wochenende", means: "at the weekend" } },
  ],
);
