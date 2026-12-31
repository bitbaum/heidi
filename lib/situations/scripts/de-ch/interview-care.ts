import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-care",
  [
    hear("B1", "Sie haben in Porto in einem Spital gearbeitet. Was ist für Sie in einem Heim anders?", "You worked in a hospital in Porto. What is different for you in a care home?"),
    say("B1", "Im Spital bleiben die Leute fünf Tage. Hier kenne ich nach einem Monat ihre Gewohnheiten und ihre Familie.", "In hospital people stay five days. Here, after a month, I know their habits and their family."),
    hear("B1", "Eine Bewohnerin will nicht essen. Was tun Sie?", "A resident won't eat. What do you do?"),
    say("B1", "Ich frage sie zuerst, warum. Vielleicht hat sie Zahnschmerzen, oder sie mag einfach keinen Fisch.", "First I ask her why. Perhaps she has toothache, or she simply doesn't like fish."),
    hear("B1", "Und wenn sie trotzdem nichts nimmt?", "And if she still doesn't take anything?"),
    say("B1", "Dann zwinge ich sie nicht. Ich bringe ihr später ein Joghurt und schreibe es in den Pflegebericht.", "Then I don't force her. I bring her a yoghurt later and write it in the care report."),
    hear("B1", "Ist Ihr Diplom in der Schweiz schon anerkannt?", "Is your diploma already recognised in Switzerland?"),
    say("B1", "Noch nicht. Ich habe das Gesuch im Oktober eingereicht und warte auf den Entscheid.", "Not yet. I sent in the application in October and I'm waiting for the decision."),
    hear("B1", "Bis dahin könnten wir Sie nur als Pflegehilfe anstellen, mit einem tieferen Lohn. Was meinen Sie dazu?", "Until then we could only employ you as a care assistant, on a lower salary. What do you think of that?"),
    say("B1", "Für den Anfang geht das. Steigt der Lohn, sobald das Diplom anerkannt ist?", "That's fine to begin with. Does the salary go up as soon as the diploma is recognised?"),
    hear("B1", "Ja, das schreiben wir so in den Vertrag. Wie steht es mit Nachtdiensten?", "Yes, we'll put that in the contract. What about night shifts?"),
    say("B1", "Drei Nächte im Monat sind kein Problem. Nur am Mittwochabend habe ich Deutschkurs.", "Three nights a month are no problem. It's just that I have my German course on Wednesday evenings."),
    hear("A2", "Das lässt sich einrichten. Möchten Sie bei uns einen Tag schnuppern?", "That can be arranged. Would you like to come for a trial day with us?"),
    say("A2", "Sehr gern, dann lerne ich auch das Team kennen. Passt Ihnen nächster Dienstag?", "I'd love to, then I'll get to know the team as well. Does next Tuesday suit you?"),
    hear("A2", "Ja. Kommen Sie um Viertel vor sieben, und nehmen Sie bequeme Schuhe mit.", "Yes. Come at a quarter to seven, and bring comfortable shoes."),
  ],
  [
    { id: "nicht-essen", heard: 2, right: 3, wrong: [7, 1, ["unhappy-client", 9]], lesson: "question-word", listen: { word: "nicht essen", means: "not eat" } },
    { id: "diplom", heard: 6, right: 7, wrong: [5, 11, 3], lesson: "yes-no", listen: { word: "anerkannt", means: "recognised" } },
    { id: "nachtdienst", heard: 10, right: 11, wrong: [3, 7, 5], lesson: "question-word", listen: { word: "Nachtdiensten", means: "night shifts" } },
    { id: "schnuppern", heard: 12, right: 13, wrong: [11, ["client-needs", 2], ["unhappy-client", 5]], lesson: "offer", listen: { word: "schnuppern", means: "do a trial day" } },
  ],
);
