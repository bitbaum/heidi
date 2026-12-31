import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "parents-talk",
  [
    say("B1", "Thank you both for coming. Let me start with what Leo does really well: math.", "Danke, dass Sie beide gekommen sind. Ich beginne mit dem, was Leo sehr gut kann: Rechnen."),
    hear("B1", "Yes, he adds up license plates in the car for fun. So what's the problem?", "Ja, im Auto zählt er zum Spass Autonummern zusammen. Was ist also das Problem?"),
    say("B1", "Reading. When the others have finished a page, he's still on the first few lines.", "Das Lesen. Wenn die anderen mit einer Seite fertig sind, ist er noch bei den ersten Zeilen."),
    hear("B2", "That's news to me. Couldn't he just be tired?", "Das ist mir neu. Könnte er nicht einfach müde sein?"),
    say("B2", "I wondered about that too. But it's the same on Monday mornings, and I've watched him for four weeks.", "Das habe ich mich auch gefragt. Aber am Montagmorgen ist es genauso, und ich beobachte ihn seit vier Wochen."),
    hear("B1", "I had a feeling. At home he always wants me to read to him. Is he lazy?", "Ich habe es geahnt. Zu Hause will er immer, dass ich ihm vorlese. Ist er faul?"),
    say("B2", "No, he's working harder than most. I can't tell you the reason yet. How does he do his homework?", "Nein, er strengt sich mehr an als die meisten. Den Grund kann ich noch nicht nennen. Wie macht er seine Hausaufgaben?"),
    hear("B1", "At the kitchen table, with his little sister climbing all over him.", "Am Küchentisch, und die kleine Schwester klettert auf ihm herum."),
    say("B1", "Could he have ten quiet minutes a day with one of you? You read a sentence, then he reads one.", "Könnte er zehn ruhige Minuten am Tag mit jemandem von Ihnen haben? Sie lesen einen Satz, dann liest er einen."),
    hear("B1", "After dinner, yes, I can do that. And what will you do here at school?", "Nach dem Nachtessen, ja, das kann ich machen. Und was machen Sie hier in der Schule?"),
    say("B1", "I'll read with him twice a week, just the two of us, and find him short texts about soccer.", "Ich lese zweimal pro Woche mit ihm, nur wir zwei, und suche ihm kurze Texte über Fussball."),
    hear("B2", "And if that doesn't help?", "Und wenn das nicht hilft?"),
    say("B2", "Then I'd like our specialist to take a look, but only if you both agree.", "Dann möchte ich unsere Fachperson beiziehen, aber nur wenn Sie beide einverstanden sind."),
    hear("B1", "That sounds fair. When do we meet again?", "Das klingt fair. Wann treffen wir uns wieder?"),
    say("A2", "In six weeks, on June 18 at five. And please tell Leo what I said about his math!", "In sechs Wochen, am 18. Juni um fünf. Und sagen Sie Leo bitte, was ich über sein Rechnen gesagt habe!"),
  ],
  [
    { id: "problem", heard: 1, right: 2, wrong: [8, 10, 14], lesson: "question-word", listen: { word: "problem", means: "Problem, Schwierigkeit" } },
    { id: "at-school", heard: 9, right: 10, wrong: [2, 4, 14], lesson: "question-word", listen: { word: "at school", means: "in der Schule" } },
    { id: "doesnt-help", heard: 11, right: 12, wrong: [2, 4, 14], lesson: "word", listen: { word: "doesn't help", means: "nicht hilft" } },
    { id: "meet-again", heard: 13, right: 14, wrong: [4, 6, 10], lesson: "question-word", listen: { word: "When", means: "wann" } },
  ],
);
