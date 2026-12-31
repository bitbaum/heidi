import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "patient-arrival",
  [
    say("A2", "Good morning! May I have your name and your date of birth?", "Guten Morgen! Darf ich Ihren Namen und Ihr Geburtsdatum haben?"),
    hear("A2", "What did you say? My ears aren't what they used to be.", "Was haben Sie gesagt? Meine Ohren sind nicht mehr, was sie einmal waren."),
    say("A1", "Your name, please. And when were you born?", "Ihren Namen, bitte. Und wann sind Sie geboren?"),
    hear("A2", "Ah! Ernst Wyss. March 9, 1944.", "Ah! Ernst Wyss. Am 9. März 1944."),
    say("A2", "March 9, 1944, thank you. How long have you been sick, Mr. Wyss?", "9. März 1944, danke. Seit wann sind Sie krank, Herr Wyss?"),
    hear("A2", "Since Sunday. I have a fever, and I can't get warm.", "Seit Sonntag. Ich habe Fieber und bekomme einfach nicht warm."),
    say("A2", "Since Sunday. And which medications do you take?", "Seit Sonntag. Und welche Medikamente nehmen Sie?"),
    hear("B1", "A white pill in the morning and half a yellow one at night. Don't ask me what they're called!", "Am Morgen eine weisse Tablette und am Abend eine halbe gelbe. Fragen Sie mich nicht, wie die heissen!"),
    say("B1", "That's all right, we'll find out together. Is there somebody at home who could read us the box?", "Kein Problem, das finden wir zusammen heraus. Ist jemand zu Hause, der uns die Packung vorlesen könnte?"),
    hear("A2", "My wife. But why do you need to know that?", "Meine Frau. Aber warum müssen Sie das wissen?"),
    say("B1", "So that the doctor doesn't give you anything that doesn't go with them. Are you allergic to anything?", "Damit die Ärztin Ihnen nichts gibt, was sich nicht damit verträgt. Sind Sie auf etwas allergisch?"),
    hear("A2", "Cats make me sneeze. Does that count?", "Bei Katzen muss ich niesen. Zählt das?"),
    say("A2", "It does, I'll write it down. Now I'll call your wife, and you sit here where it's warm.", "Ja, das schreibe ich auf. Jetzt rufe ich Ihre Frau an, und Sie setzen sich hierhin, wo es warm ist."),
    hear("A2", "Thank you. How long will it be?", "Danke. Wie lange dauert es?"),
    say("A2", "About twenty minutes. If you feel worse, tell me right away.", "Etwa zwanzig Minuten. Wenn es Ihnen schlechter geht, sagen Sie es mir sofort."),
  ],
  [
    { id: "why-know", heard: 9, right: 10, wrong: [2, 4, 14], lesson: "question-word", listen: { word: "why", means: "warum" } },
    { id: "count", heard: 11, right: 12, wrong: [4, 6, 14], lesson: "word", listen: { word: "count", means: "zählen, gelten" } },
    { id: "how-long", heard: 13, right: 14, wrong: [2, 8, 10], lesson: "question-word", listen: { word: "How long", means: "wie lange" } },
  ],
);
