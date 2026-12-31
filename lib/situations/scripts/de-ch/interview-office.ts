import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-office",
  [
    hear("B1", "Ihr Dossier kenne ich. Sagen Sie mir trotzdem in drei Sätzen, was Sie bisher gemacht haben.", "I've read your file. Tell me in three sentences all the same what you have done so far."),
    say("B1", "Ich habe acht Jahre in einem Reisebüro gearbeitet. Seit Januar 2025 berate ich Kunden bei einem Telefonanbieter.", "I worked in a travel agency for eight years. Since January 2025 I've been advising customers at a phone company."),
    hear("B1", "Dazwischen sehe ich eine Lücke von einem Jahr. Was war da?", "In between I see a gap of a year. What happened there?"),
    say("B1", "Da habe ich meinen Vater gepflegt. Jetzt ist er im Heim, und ich kann wieder 80 Prozent arbeiten.", "I was caring for my father. He's in a home now, and I can work 80 per cent again."),
    hear("B1", "Das verstehe ich gut. Und warum möchten Sie zu einer Versicherung?", "I quite understand. And why do you want to move to an insurance company?"),
    say("B1", "Heute gebe ich jeden Fall nach fünf Minuten weiter. Bei Ihnen könnte ich ihn bis zum Schluss betreuen.", "At the moment I pass every case on after five minutes. With you I could look after it right to the end."),
    hear("B1", "Haben Sie ein Beispiel für einen schwierigen Fall?", "Do you have an example of a difficult case?"),
    say("B1", "Eine Kundin bekam dreimal die gleiche Mahnung. Ich habe den Fehler gefunden und ihr die 40 Franken Gebühr erlassen.", "A customer got the same reminder three times. I found the mistake and waived her 40-franc fee."),
    hear("B1", "Was tun Sie, wenn jemand am Telefon laut wird?", "What do you do when somebody starts shouting on the phone?"),
    say("B1", "Ich lasse die Person ausreden und wiederhole kurz, was ich verstanden habe. Meistens wird es dann ruhiger.", "I let the person finish and briefly repeat what I've understood. Usually things calm down after that."),
    hear("B1", "Jetzt sind Sie dran. Was möchten Sie von uns wissen?", "Now it's your turn. What would you like to know from us?"),
    say("B1", "Wer zeigt mir am Anfang die Arbeit? Und kann man auch von zu Hause aus arbeiten?", "Who will show me the work at the beginning? And is it possible to work from home too?"),
    hear("B1", "Im ersten Monat sitzt immer jemand neben Ihnen. Nach der Probezeit können Sie zwei Tage pro Woche zu Hause arbeiten.", "In the first month somebody always sits next to you. After the trial period you can work two days a week at home."),
    say("A2", "Das klingt gut. Bis wann entscheiden Sie?", "That sounds good. When will you decide by?"),
    hear("A2", "Ich rufe Sie spätestens nächsten Mittwoch an.", "I'll call you next Wednesday at the latest."),
  ],
  [
    { id: "luecke", heard: 2, right: 3, wrong: [9, 5, ["interview-care", 9]], lesson: "question-word", listen: { word: "Lücke", means: "gap" } },
    { id: "warum", heard: 4, right: 5, wrong: [7, 9, ["interview-trade", 12]], lesson: "question-word", listen: { word: "warum", means: "why" } },
    { id: "beispiel", heard: 6, right: 7, wrong: [5, ["interview-tech", 9], ["status-update", 7]], lesson: "request", listen: { word: "Beispiel", means: "example" } },
    { id: "laut", heard: 8, right: 9, wrong: [3, 1, ["interview-tech", 13]], lesson: "question-word", listen: { word: "laut wird", means: "starts shouting" } },
  ],
);
