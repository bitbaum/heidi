import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-phone",
  [
    hear("A2", "Guten Tag, hier ist Karin Odermatt von der Bäckerei Hartmann. Spreche ich mit Robin Sousa?", "Hello, this is Karin Odermatt from the Hartmann bakery. Am I speaking to Robin Sousa?"),
    say("A1", "Ja, am Apparat.", "Yes, speaking."),
    hear("A2", "Es geht um Ihre Bewerbung für die Produktion. Passt es gerade?", "It's about your application for the production job. Is this a good moment?"),
    say("A2", "Ich sitze im Zug, und gleich kommt ein Tunnel. Können Sie in zehn Minuten nochmals anrufen?", "I'm on the train and there's a tunnel coming up. Could you call again in ten minutes?"),
    hear("A2", "Da bin ich wieder. Hören Sie mich jetzt besser?", "It's me again. Can you hear me better now?"),
    say("A2", "Ja, viel besser. Ich stehe jetzt auf dem Perron.", "Yes, much better. I'm on the platform now."),
    hear("A2", "Gut. Ab wann könnten Sie bei uns beginnen?", "Good. From when could you start with us?"),
    say("A2", "Ab dem 1. April. Ich muss zwei Monate vorher kündigen.", "From 1 April. I have to give two months' notice."),
    hear("A2", "Und welche Bewilligung haben Sie?", "And which permit do you have?"),
    say("A2", "Ich habe den Ausweis B. Er gilt noch bis Oktober.", "I have a B permit. It's valid until October."),
    hear("B1", "Eine Sache noch: Die Schicht beginnt um drei Uhr in der Nacht. Wie kommen Sie dann zu uns?", "One more thing: the shift starts at three in the morning. How would you get here at that hour?"),
    say("A2", "Mit dem Velo. Ich wohne nur zwei Kilometer entfernt.", "By bike. I live only two kilometres away."),
    hear("A2", "Sehr gut. Können Sie am Donnerstag um 14 Uhr zu einem Gespräch kommen?", "Very good. Can you come for an interview on Thursday at 2 pm?"),
    say("A2", "Da arbeite ich leider noch. Wäre auch 16 Uhr möglich?", "I'm afraid I'm still at work then. Would 4 pm be possible too?"),
    hear("A2", "Ja, das geht. Bringen Sie bitte Ihren Ausweis und die Arbeitszeugnisse mit.", "Yes, that's fine. Please bring your ID and your work references."),
  ],
  [
    { id: "moment", heard: 2, right: 3, wrong: [7, ["interview-office", 3], ["negotiation", 12]], lesson: "yes-no", listen: { word: "Passt es", means: "is it a good moment" } },
    { id: "ab-wann", heard: 6, right: 7, wrong: [5, 9, ["interview-trade", 6]], lesson: "question-word", listen: { word: "Ab wann", means: "from when" } },
    { id: "bewilligung", heard: 8, right: 9, wrong: [11, 5, ["interview-lead", 5]], lesson: "question-word", listen: { word: "Bewilligung", means: "permit" } },
    { id: "wie-kommen", heard: 10, right: 11, wrong: [9, 7, 3], lesson: "question-word", listen: { word: "Wie", means: "how" } },
  ],
);
