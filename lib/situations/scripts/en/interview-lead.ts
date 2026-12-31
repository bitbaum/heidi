import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lead",
  [
    hear("B1", "You lead five people today. How would they describe you?", "Sie führen heute fünf Leute. Wie würden die Sie beschreiben?"),
    say("B2", "Fair and direct. They'd probably add that I ask too many questions.", "Fair und direkt. Wahrscheinlich käme noch dazu, dass ich zu viele Fragen stelle."),
    hear("B2", "Two people on this team haven't spoken to each other since spring. What would you do?", "Zwei Leute in diesem Team reden seit dem Frühling nicht mehr miteinander. Was würden Sie tun?"),
    say("B2", "I'd hear them out one at a time, then sit them down together and agree on some ground rules.", "Ich würde zuerst beide einzeln anhören und mich dann mit ihnen zusammensetzen, um Regeln abzumachen."),
    hear("B2", "And if that gets you nowhere?", "Und wenn das nichts bringt?"),
    say("B2", "They don't have to be friends. But if the work suffers, I'll spell out the consequences.", "Sie müssen keine Freunde sein. Aber wenn die Arbeit leidet, sage ich klar, was das für Folgen hat."),
    hear("B2", "Have you ever had to go that far?", "Mussten Sie schon einmal so weit gehen?"),
    say("B2", "Once. I moved somebody to another team, and two months later he thanked me for it.", "Einmal. Ich habe jemanden in ein anderes Team versetzt, und zwei Monate später hat er mir dafür gedankt."),
    hear("B1", "What would your first three months here look like?", "Wie sähen Ihre ersten drei Monate hier aus?"),
    say("B2", "I'd spend the first one listening. Then I'd fix two things that annoy everyone, before I touch the structure.", "Im ersten höre ich zu. Dann löse ich zwei Dinge, die alle stören, bevor ich an die Struktur gehe."),
    hear("B2", "The board wants costs down by ten percent this year. Can you commit to that?", "Die Geschäftsleitung will die Kosten dieses Jahr um zehn Prozent senken. Können Sie das zusagen?"),
    say("B2", "Not before I've seen the figures. What I can promise is an honest answer by the end of March.", "Nicht, bevor ich die Zahlen gesehen habe. Versprechen kann ich eine ehrliche Antwort bis Ende März."),
    hear("B2", "Most people simply say yes to that one.", "Die meisten sagen da einfach Ja."),
    say("B2", "I'd rather disappoint you now than in December. May I ask why the last team lead left?", "Ich enttäusche Sie lieber jetzt als im Dezember. Darf ich fragen, warum die letzte Teamleiterin gegangen ist?"),
    hear("B2", "She felt caught between the team and the board. Let's get into that in round two.", "Sie fühlte sich zwischen Team und Geschäftsleitung eingeklemmt. Darüber reden wir in der zweiten Runde ausführlich."),
  ],
  [
    { id: "describe", heard: 0, right: 1, wrong: [3, 7, 11], lesson: "question-word", listen: { word: "describe", means: "beschreiben" } },
    { id: "not-speaking", heard: 2, right: 3, wrong: [1, 11, ["interview-tech", 9]], lesson: "question-word", listen: { word: "haven't spoken", means: "nicht mehr miteinander reden" } },
    { id: "first-months", heard: 8, right: 9, wrong: [5, 7, 1], lesson: "word", listen: { word: "first three months", means: "die ersten drei Monate" } },
    { id: "commit", heard: 10, right: 11, wrong: [1, 7, 3], lesson: "yes-no", listen: { word: "commit to", means: "fest zusagen" } },
  ],
);
