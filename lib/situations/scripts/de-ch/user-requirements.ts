import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "user-requirements",
  [
    hear("B1", "Hier ist meine Liste: zwölf neue Knöpfe für die App. Schaffen Sie das in zwei Wochen?", "Here's my list: twelve new buttons for the app. Can you do that in two weeks?"),
    say("B1", "Zeigen Sie mir lieber zuerst, wie Sie arbeiten. Was haben Sie heute Morgen als Erstes gemacht?", "I'd rather you showed me how you work first. What was the first thing you did this morning?"),
    hear("B1", "Ich habe die Lieferscheine von gestern abgetippt. Das mache ich jeden Tag bis halb neun.", "I typed in yesterday's delivery notes. I do that every day until half past eight."),
    say("B1", "Von Papier in die App? Wer füllt diese Zettel denn aus?", "From paper into the app? Who fills in these slips, then?"),
    hear("B1", "Unsere Chauffeure, von Hand. Die Hälfte kann ich kaum lesen.", "Our drivers, by hand. I can hardly read half of them."),
    say("B2", "Und wenn sie alles gleich auf dem Handy eingeben würden: Was müssten Sie dann noch abtippen?", "And if they entered everything on their phones straight away, what would you still have to type in?"),
    hear("B1", "Eigentlich nichts mehr. Dann hätte ich jeden Tag eine Stunde mehr.", "Nothing, actually. Then I'd have an extra hour every day."),
    say("B2", "Dann bringt Ihnen ein einziges Formular mehr als zwölf Knöpfe. Damit fangen wir an.", "Then a single form does more for you than twelve buttons. That's what we'll start with."),
    hear("B1", "Und mein Knopf für die Statistik? Den hat man mir versprochen.", "And my button for the statistics? I was promised that one."),
    say("B2", "Der kommt nicht in diese Version. Wir haben noch zehn Arbeitstage, und drei davon brauchen wir zum Testen.", "That won't be in this version. We have ten working days left, and we need three of them for testing."),
    hear("B1", "Das wird meinem Chef nicht gefallen. Was soll ich ihm sagen?", "My boss won't like that. What should I tell him?"),
    say("B2", "Dass Sie bald fünf Stunden pro Woche sparen. Über die Statistik reden wir, sobald das Formular läuft.", "That you'll soon be saving five hours a week. We'll talk about the statistics as soon as the form is up and running."),
    hear("B1", "Einverstanden. Brauchen Sie noch etwas von mir?", "Agreed. Do you need anything else from me?"),
    say("B1", "Ja, zwei Chauffeure, die das Formular am Donnerstag eine Viertelstunde lang ausprobieren.", "Yes, two drivers who'll try out the form for a quarter of an hour on Thursday."),
  ],
  [
    { id: "statistik", heard: 8, right: 9, wrong: [13, 3, ["incident-call", 13]], lesson: "question-word", listen: { word: "Statistik", means: "statistics" } },
    { id: "chef-sagen", heard: 10, right: 11, wrong: [13, 3, ["incident-call", 1]], lesson: "question-word", listen: { word: "sagen", means: "tell" } },
    { id: "brauchen-noch", heard: 12, right: 13, wrong: [9, 11, 3], lesson: "yes-no", listen: { word: "Brauchen", means: "need" } },
  ],
);
