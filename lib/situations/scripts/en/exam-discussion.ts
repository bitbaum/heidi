import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-discussion",
  [
    hear("B2", "Should everybody who can work from home be allowed to? I'd say no. What about you?", "Sollen alle zu Hause arbeiten dürfen, bei denen es möglich ist? Ich sage Nein. Und du?"),
    say("B2", "I'd say yes, for two reasons. People save the time on the train, and they can think without being interrupted.", "Ich sage Ja, aus zwei Gründen. Man spart die Zeit im Zug, und man kann ungestört nachdenken."),
    hear("B2", "But how is somebody new supposed to learn anything if the office is empty?", "Aber wie soll jemand Neues etwas lernen, wenn das Büro leer ist?"),
    say("B2", "You're right about that. In the first few months, new people and their team should be there together.", "Da hast du recht. In den ersten Monaten sollten neue Leute und ihr Team zusammen vor Ort sein."),
    hear("B2", "And after that? Some people would just do their laundry. How would the boss notice?", "Und danach? Manche würden doch nur die Wäsche machen. Wie würde der Chef das merken?"),
    say("B2", "By the results. In my last job we were at home two days a week, and we didn't miss a single deadline.", "An den Ergebnissen. An meiner letzten Stelle waren wir zwei Tage pro Woche zu Hause und haben keinen einzigen Termin verpasst."),
    hear("B2", "What about a bus driver, though? She can't stay at home. Isn't that unfair?", "Aber was ist mit einer Busfahrerin? Sie kann nicht zu Hause bleiben. Ist das nicht ungerecht?"),
    say("B2", "It is, a little. But she'd be better off with more days off than with a rule that keeps everybody else in the office.", "Ein wenig schon. Aber mehr freie Tage würden ihr mehr helfen als eine Regel, die alle anderen im Büro festhält."),
    hear("B2", "Hm, I hadn't looked at it that way. But what about people who feel lonely at home?", "Hm, so habe ich das noch nicht gesehen. Aber was ist mit Leuten, die sich zu Hause einsam fühlen?"),
    say("B2", "That's why I said “allowed to,” not “forced to.” Anybody who wants a desk at the office should keep it.", "Darum rede ich von «dürfen» und nicht von «müssen». Wer im Büro einen Platz will, soll ihn behalten."),
    hear("B2", "I can agree with that. How would you sum up what we both think?", "Dem kann ich zustimmen. Wie würdest du zusammenfassen, was wir beide denken?"),
    say("B2", "Working from home should be a choice, but not in the first months and not all week.", "Zu Hause zu arbeiten sollte eine Wahl sein, aber nicht in den ersten Monaten und nicht die ganze Woche."),
    hear("B2", "Yes. And we still disagree on how many days. I'd say one, you'd say two.", "Ja. Uneinig sind wir uns noch bei der Zahl der Tage. Ich sage einer, du sagst zwei."),
  ],
  [
    { id: "learn", heard: 2, right: 3, wrong: [5, 7, 11], lesson: "question-word", listen: { word: "learn", means: "lernen" } },
    { id: "notice-it", heard: 4, right: 5, wrong: [1, 3, 11], lesson: "question-word", listen: { word: "notice", means: "merken" } },
    { id: "unfair", heard: 6, right: 7, wrong: [3, 5, 11], lesson: "yes-no", listen: { word: "unfair", means: "ungerecht" } },
    { id: "sum-up", heard: 10, right: 11, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "sum up", means: "zusammenfassen" } },
  ],
);
