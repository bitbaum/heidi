import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "parents-talk",
  [
    say("B1", "Schön, dass Sie beide Zeit haben. Ich beginne mit dem, was Elia gut macht: Rechnen.", "Good that you both have time. I'll start with what Elia does well: maths."),
    hear("B1", "Ja, das macht er auch zu Hause gern. Und wo hat er Mühe?", "Yes, he likes doing that at home too. And what does he find hard?"),
    say("B1", "Beim Lesen. Für eine Seite braucht er fünfzehn Minuten, die meisten anderen brauchen etwa fünf.", "Reading. He needs fifteen minutes for a page; most of the others need about five."),
    hear("B1", "Das überrascht mich. Davon hat er nie etwas erzählt.", "That surprises me. He never told us anything about it."),
    say("B1", "Er versteckt es gut und fragt lieber das Kind neben ihm. Wie erleben Sie es zu Hause?", "He hides it well and prefers to ask the child next to him. How is it at home?"),
    hear("B1", "Mir ist es schon aufgefallen. Er will immer, dass ich vorlese. Ist er einfach faul?", "I had noticed it. He always wants me to read aloud. Is he just lazy?"),
    say("B2", "Nein, im Gegenteil. Er strengt sich so an, dass er nach der Lesestunde ganz müde ist.", "No, quite the opposite. He tries so hard that he's exhausted after the reading lesson."),
    hear("B1", "Was können wir tun? Jeden Tag eine Stunde üben?", "What can we do? Practise for an hour every day?"),
    say("B1", "Lieber nur zehn Minuten. Sie lesen einen Satz, er liest den nächsten. Und das Buch wählt er selbst.", "Better just ten minutes. You read one sentence, he reads the next. And he chooses the book himself."),
    hear("B1", "Das schaffen wir. Und was machen Sie in der Schule?", "We can manage that. And what will you do at school?"),
    say("B1", "Er liest zweimal pro Woche in einer kleinen Gruppe mit unserer Heilpädagogin. Und bei Prüfungen lese ich ihm die Fragen vor.", "Twice a week he reads in a small group with our special needs teacher. And in tests I read the questions to him."),
    hear("B1", "Sollte man das nicht abklären lassen?", "Shouldn't we have it looked into?"),
    say("B2", "Vielleicht. Schauen wir zuerst, was sich in sechs Wochen verändert. Dann entscheiden wir das zusammen.", "Perhaps. Let's see first what changes in six weeks. Then we'll decide that together."),
    hear("A2", "Einverstanden. Wann sehen wir uns wieder?", "Agreed. When will we meet again?"),
    say("A2", "Am 23. April um 17 Uhr. Bringen Sie Elia mit, dann erzählt er selbst, wie es läuft.", "On 23 April at 5 pm. Bring Elia along, and he can tell us himself how it's going."),
  ],
  [
    { id: "was-tun", heard: 7, right: 8, wrong: [14, 12, 2], lesson: "question-word", listen: { word: "Was können wir tun", means: "what can we do" } },
    { id: "in-der-schule", heard: 9, right: 10, wrong: [14, 6, 2], lesson: "question-word", listen: { word: "in der Schule", means: "at school" } },
    { id: "abklaeren", heard: 11, right: 12, wrong: [8, 2, 0], lesson: "yes-no", listen: { word: "abklären", means: "look into" } },
    { id: "wiedersehen", heard: 13, right: 14, wrong: [10, 8, 6], lesson: "question-word", listen: { word: "Wann", means: "when" } },
  ],
);
