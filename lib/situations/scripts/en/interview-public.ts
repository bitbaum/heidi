import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-public",
  [
    hear("B1", "You're with a travel agency now. Why do you want to work for a town?", "Sie arbeiten jetzt in einem Reisebüro. Warum möchten Sie zu einer Gemeinde?"),
    say("B1", "There I help people who can afford a trip. Here I'd help everybody who walks in.", "Dort helfe ich Leuten, die sich eine Reise leisten können. Hier würde ich allen helfen, die hereinkommen."),
    hear("B2", "Hardly anybody comes to us for fun. Does that put you off?", "Zum Vergnügen kommt kaum jemand zu uns. Schreckt Sie das ab?"),
    say("B1", "No. If somebody leaves less worried than they came in, that's a good day for me.", "Nein. Wenn jemand mit weniger Sorgen geht, als er gekommen ist, ist das für mich ein guter Tag."),
    hear("B1", "A friend of yours comes to the counter and asks where her ex-boyfriend lives now. What do you say?", "Eine Freundin von Ihnen kommt an den Schalter und fragt, wo ihr Ex-Freund jetzt wohnt. Was sagen Sie?"),
    say("B2", "That I can't tell her, friend or not. And I don't mention to anybody that she asked.", "Dass ich ihr das nicht sagen darf, Freundin hin oder her. Und ich erzähle niemandem, dass sie gefragt hat."),
    hear("B2", "She's hurt. She says one quick look wouldn't do any harm.", "Sie ist gekränkt. Sie sagt, ein kurzer Blick würde niemandem schaden."),
    say("B2", "It would. If I look once, nobody in town can trust me anymore.", "Doch. Wenn ich einmal nachschaue, kann mir in der Gemeinde niemand mehr vertrauen."),
    hear("B1", "And what if a man at the counter starts shouting at you?", "Und wenn ein Mann am Schalter Sie anschreit?"),
    say("B1", "I let him finish, and then I answer more quietly than he spoke. Most people just want to be heard.", "Ich lasse ihn ausreden und antworte dann leiser, als er geredet hat. Die meisten wollen nur, dass man ihnen zuhört."),
    hear("B1", "And if he still won't calm down?", "Und wenn er sich trotzdem nicht beruhigt?"),
    say("B1", "Then I tell him where my limit is, and I get a colleague. I wouldn't try to handle that by myself.", "Dann sage ich ihm, wo meine Grenze ist, und hole jemanden dazu. Das würde ich nicht im Alleingang lösen wollen."),
    hear("A2", "That's how we do it too. What would you like to ask us?", "So machen wir es auch. Was möchten Sie uns fragen?"),
    say("B1", "Who would train me? And are you open late one evening a week?", "Wer würde mich einarbeiten? Und haben Sie an einem Abend länger offen?"),
    hear("B1", "Ms. Frei, for the first three months. And yes, we're open until seven on Wednesdays. We take turns.", "Frau Frei, in den ersten drei Monaten. Und ja, am Mittwoch haben wir bis sieben offen. Wir wechseln uns ab."),
  ],
  [
    { id: "why-town", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "town", means: "Gemeinde" } },
    { id: "ex", heard: 4, right: 5, wrong: [1, 3, 9], lesson: "word", listen: { word: "ex-boyfriend", means: "Ex-Freund" } },
    { id: "shouting", heard: 8, right: 9, wrong: [1, 5, 13], lesson: "word", listen: { word: "shouting", means: "schreien" } },
    { id: "calm-down", heard: 10, right: 11, wrong: [1, 5, 13], lesson: "word", listen: { word: "calm down", means: "sich beruhigen" } },
  ],
);
