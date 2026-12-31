import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-discussion",
  [
    hear("B2", "Sollen alle zu Hause arbeiten dürfen, wenn ihre Arbeit es erlaubt? Ich finde: nein. Und du?", "Should everybody be allowed to work from home if their job permits it? I say no. What about you?"),
    say("B2", "Ich bin dafür, aus zwei Gründen: Man spart den Arbeitsweg, und man kann sich zu Hause besser konzentrieren.", "I'm in favour, for two reasons: you save yourself the journey to work, and you can concentrate better at home."),
    hear("B2", "Besser konzentrieren? Bei mir klingelt ständig jemand an der Tür. Hast du ein Beispiel?", "Concentrate better? At my place somebody is always ringing the doorbell. Do you have an example?"),
    say("B2", "Ja, eine Kollegin von mir sass jeden Tag zwei Stunden im Zug. Seit sie zu Hause arbeitet, macht sie weniger Fehler und isst mit ihren Kindern.", "Yes, a colleague of mine used to spend two hours a day on the train. Since she's been working from home, she makes fewer mistakes and eats with her children."),
    hear("B2", "Gut, aber im Büro hilft man sich schnell. Geht das nicht verloren?", "Fine, but in the office people help each other quickly. Doesn't that get lost?"),
    say("B2", "In diesem Punkt gebe ich dir recht. Vor allem wer neu ist, lernt am meisten von den Leuten nebenan.", "I agree with you on that point. New people especially learn most from those sitting next to them."),
    hear("B2", "Und was ist mit den Leuten, die gar nicht wählen können, zum Beispiel in der Pflege?", "And what about the people who have no choice at all, for example in care work?"),
    say("B2", "Das ist ungerecht, ja. Aber es wird nicht gerechter, wenn alle anderen auch noch im Stau stehen.", "It's unfair, yes. But it doesn't get any fairer if everybody else is stuck in traffic as well."),
    hear("B2", "Das ist ein Argument. Aber woher weiss eine Chefin, ob zu Hause wirklich jemand arbeitet?", "That's a point. But how does a boss know whether somebody is really working at home?"),
    say("B2", "Sie sieht es am Ergebnis. Im Büro kann man auch acht Stunden sitzen und nichts tun.", "She can tell from the results. You can sit in the office for eight hours and do nothing too."),
    hear("B1", "Da hast du recht! Worauf können wir uns also einigen?", "You're right there! So what can we agree on?"),
    say("B2", "Auf eine Mischung: An zwei festen Tagen sind alle im Büro, den Rest wählt jede Person selbst.", "On a mixture: on two fixed days everybody is in the office, and people choose the rest themselves."),
    hear("B2", "Damit kann ich leben. Fasst du unsere Diskussion noch zusammen?", "I can live with that. Will you sum up our discussion?"),
    say("B2", "Wir finden beide, dass man sich regelmässig sehen muss. Ich würde aber mehr Freiheit geben als du.", "We both think that people have to see each other regularly. But I would give more freedom than you."),
  ],
  [
    { id: "beispiel", heard: 2, right: 3, wrong: [11, 13, 7], lesson: "yes-no", listen: { word: "Beispiel", means: "example" } },
    { id: "keine-wahl", heard: 6, right: 7, wrong: [3, 9, 13], lesson: "question-word", listen: { word: "nicht wählen", means: "not choose" } },
    { id: "chefin-weiss", heard: 8, right: 9, wrong: [11, 3, 13], lesson: "question-word", listen: { word: "woher weiss", means: "how does … know" } },
    { id: "einigen", heard: 10, right: 11, wrong: [7, 9, 3], lesson: "question-word", listen: { word: "einigen", means: "agree" } },
  ],
);
