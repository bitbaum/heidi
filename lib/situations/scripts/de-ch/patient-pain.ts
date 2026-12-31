import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-pain",
  [
    say("A2", "Frau Hofer, Sie halten sich den Bauch. Haben Sie Schmerzen?", "Ms Hofer, you're holding your stomach. Are you in pain?"),
    hear("A2", "Ach, es geht schon. Sie haben doch so viel zu tun.", "Oh, I'm fine. You have so much to do."),
    say("A2", "Für Sie habe ich Zeit. Zeigen Sie mir bitte, wo es wehtut.", "I have time for you. Please show me where it hurts."),
    hear("A2", "Hier unten, auf der rechten Seite.", "Down here, on the right-hand side."),
    say("A2", "Seit wann tut es Ihnen dort weh?", "How long has it been hurting there?"),
    hear("A2", "Seit gestern Abend. Ich bin in der Nacht dreimal aufgewacht.", "Since yesterday evening. I woke up three times in the night."),
    say("B1", "Null ist kein Schmerz, zehn ist der schlimmste. Welche Zahl ist es jetzt?", "Zero is no pain, ten is the worst. Which number is it now?"),
    hear("A2", "Vielleicht sechs. Ist das schlimm?", "Perhaps six. Is that bad?"),
    say("B1", "Das muss die Ärztin beurteilen. Wird es stärker, wenn Sie sich bewegen?", "That's for the doctor to judge. Does it get worse when you move?"),
    hear("B1", "Ja, beim Aufstehen. Mit angezogenen Beinen ist es besser. Kann ich einen Tee haben?", "Yes, when I get up. It's better with my knees drawn up. Can I have some tea?"),
    say("A2", "Warten Sie damit bitte noch. Ich frage zuerst die Ärztin.", "Please wait with that. I'll ask the doctor first."),
    hear("A2", "Eine Ärztin? Muss das wirklich sein?", "A doctor? Is that really necessary?"),
    say("B1", "Ja. Wenn Sie davon in der Nacht aufwachen, nehmen wir das ernst. Ich hole sie jetzt.", "Yes. If it wakes you up at night, we take it seriously. I'll get her now."),
    hear("A2", "Und wann sind Sie wieder da?", "And when will you be back?"),
    say("A2", "In fünf Minuten. Hier ist die Glocke. Drücken Sie, wenn es schlimmer wird.", "In five minutes. Here's the bell. Press it if it gets worse."),
  ],
  [
    { id: "schlimm", heard: 7, right: 8, wrong: [14, 10, 2], lesson: "yes-no", listen: { word: "schlimm", means: "bad" } },
    { id: "tee", heard: 9, right: 10, wrong: [14, 6, ["patient-arrival", 4]], lesson: "request", listen: { word: "Tee", means: "tea" } },
    { id: "wirklich", heard: 11, right: 12, wrong: [14, 6, 4], lesson: "yes-no", listen: { word: "wirklich", means: "really" } },
    { id: "wann-zurueck", heard: 13, right: 14, wrong: [10, 8, 6], lesson: "question-word", listen: { word: "wann", means: "when" } },
  ],
);
