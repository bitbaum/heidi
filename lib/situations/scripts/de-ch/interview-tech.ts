import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-tech",
  [
    hear("B1", "Stellen Sie sich vor, ich verstehe nichts von Informatik. Was macht Ihr letztes Projekt?", "Imagine I know nothing about IT. What does your last project do?"),
    say("B1", "Es plant die Touren einer Spitex. Früher sass jemand zwei Stunden an der Liste, heute dauert es zehn Minuten.", "It plans the rounds of a home-care service. Somebody used to spend two hours on the list; now it takes ten minutes."),
    hear("B2", "Warum haben Sie das selbst programmiert und nicht einfach ein Programm gekauft?", "Why did you program that yourself instead of just buying software?"),
    say("B2", "Die fertigen Lösungen rechnen mit festen Zeiten. In der Pflege sagt aber fast jeden Morgen jemand ab.", "The ready-made solutions work with fixed times. But in home care somebody cancels almost every morning."),
    hear("B1", "Was ist dabei schiefgegangen?", "What went wrong along the way?"),
    say("B2", "Nach zwei Wochen fehlten plötzlich 14 Besuche im Plan. An die Zeitumstellung hatte ich nicht gedacht.", "After two weeks 14 visits were suddenly missing from the plan. I hadn't thought of the clock change."),
    hear("B1", "Oh. Und wie haben Sie reagiert?", "Oh. And how did you react?"),
    say("B1", "Wir haben sofort alle Patienten angerufen. Danach habe ich den Test geschrieben, der gefehlt hatte.", "We phoned all the patients at once. After that I wrote the test that had been missing."),
    hear("B2", "Eine Kollegin findet Ihren Code zu kompliziert. Wie gehen Sie damit um?", "A colleague finds your code too complicated. How do you deal with that?"),
    say("B2", "Ich lasse mir die Stelle zeigen. Wenn sie schon heute nicht weiterkommt, versteht es in einem Jahr niemand mehr.", "I have her show me the passage. If she gets stuck today, nobody will understand it a year from now."),
    hear("B1", "Und was machen Sie nicht so gern?", "And what do you not enjoy so much?"),
    say("B1", "Design. Ich setze Vorgaben gern um, aber die Farben sollte besser jemand anders wählen.", "Design. I'm happy to build what's specified, but somebody else had better choose the colours."),
    hear("B1", "Dafür haben wir Leute. Was möchten Sie über das Team wissen?", "We have people for that. What would you like to know about the team?"),
    say("B1", "Wer entscheidet, was als Nächstes gebaut wird? Und wie oft hat man Pikett?", "Who decides what gets built next? And how often is one on call?"),
    hear("B1", "Das entscheiden wir alle zwei Wochen gemeinsam. Pikett haben Sie etwa eine Woche in zwei Monaten.", "We decide that together every two weeks. You're on call for about one week in two months."),
  ],
  [
    { id: "projekt", heard: 0, right: 1, wrong: [9, 11, ["client-needs", 12]], lesson: "question-word", listen: { word: "Projekt", means: "project" } },
    { id: "selbst-programmiert", heard: 2, right: 3, wrong: [7, 5, 11], lesson: "question-word", listen: { word: "gekauft", means: "bought" } },
    { id: "schiefgegangen", heard: 4, right: 5, wrong: [1, 9, 11], lesson: "question-word", listen: { word: "schiefgegangen", means: "gone wrong" } },
    { id: "zu-kompliziert", heard: 8, right: 9, wrong: [7, ["interview-office", 7], ["interview-care", 5]], lesson: "question-word", listen: { word: "zu kompliziert", means: "too complicated" } },
  ],
);
