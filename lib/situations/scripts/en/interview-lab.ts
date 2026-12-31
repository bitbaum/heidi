import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-lab",
  [
    hear("B1", "You've worked in a dairy until now. What does that have to do with medications?", "Sie haben bisher in einer Molkerei gearbeitet. Was hat das mit Medikamenten zu tun?"),
    say("B1", "More than you'd think. I took samples every hour and cleaned the machines step by step, always by the book.", "Mehr, als man denkt. Ich nahm jede Stunde Proben und reinigte die Maschinen Schritt für Schritt, immer nach Vorschrift."),
    hear("B1", "You read a value off the scale. How do you record it?", "Sie lesen an der Waage einen Wert ab. Wie halten Sie ihn fest?"),
    say("B1", "Right away and in pen, with the date, the time and my initials. Never on a scrap of paper.", "Sofort und mit Kugelschreiber, mit Datum, Uhrzeit und meinem Kürzel. Nie auf einem Zettel."),
    hear("B1", "And if you see that you've written it on the wrong line?", "Und wenn Sie merken, dass es in der falschen Zeile steht?"),
    say("B2", "I cross it out once so that you can still read it, put the right value next to it and sign.", "Ich streiche es einmal durch, sodass man es noch lesen kann, schreibe den richtigen Wert daneben und unterschreibe."),
    hear("B2", "Why not just copy the page out again? Nobody would notice.", "Warum schreiben Sie die Seite nicht einfach neu? Das würde niemand merken."),
    say("B2", "Because then nobody could find out what really happened. A hidden mistake is worse than a visible one.", "Weil dann niemand mehr herausfinden könnte, was wirklich passiert ist. Ein versteckter Fehler ist schlimmer als ein sichtbarer."),
    hear("B1", "What does “clean” mean to you?", "Was heisst «sauber» für Sie?"),
    say("B1", "That I could show you my bench at any time. And if I'm not sure that something is clean, it isn't.", "Dass ich Ihnen meinen Arbeitsplatz jederzeit zeigen könnte. Und wenn ich nicht sicher bin, ob etwas sauber ist, dann ist es das nicht."),
    hear("B1", "We work three shifts, with one week of nights a month. Can you do that?", "Wir arbeiten in drei Schichten, eine Woche im Monat nachts. Geht das für Sie?"),
    say("B1", "Yes, I've worked nights before. I'd just like to know my shifts a month ahead, because of my children.", "Ja, Nachtschicht kenne ich schon. Ich möchte meine Schichten nur einen Monat im Voraus wissen, wegen der Kinder."),
    hear("A2", "You'll have them six weeks ahead. What would you like to know from me?", "Sie bekommen sie sechs Wochen im Voraus. Was möchten Sie von mir wissen?"),
    say("A2", "How does the training work? Would somebody be with me at the start?", "Wie läuft die Einarbeitung? Wäre am Anfang jemand bei mir?"),
    hear("B1", "Always, for the first eight weeks. You'll only work by yourself once you've passed our test.", "In den ersten acht Wochen immer. Allein arbeiten Sie erst, wenn Sie unseren Test bestanden haben."),
  ],
  [
    { id: "record", heard: 2, right: 3, wrong: [7, 11, 13], lesson: "word", listen: { word: "record", means: "festhalten, aufschreiben" } },
    { id: "copy-page", heard: 6, right: 7, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "notice", means: "merken" } },
    { id: "clean", heard: 8, right: 9, wrong: [3, 11, 13], lesson: "question-word", listen: { word: "mean", means: "bedeuten" } },
    { id: "nights", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "word", listen: { word: "nights", means: "Nächte" } },
  ],
);
