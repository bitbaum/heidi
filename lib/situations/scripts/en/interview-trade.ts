import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-trade",
  [
    hear("A2", "So you're here about the job. What have you done on site so far?", "Sie kommen also wegen der Stelle. Was haben Sie auf dem Bau schon gemacht?"),
    say("A2", "Three years of scaffolding and some concrete work, mostly around Winterthur.", "Drei Jahre Gerüstbau und etwas Betonarbeit, meistens in der Region Winterthur."),
    hear("A2", "Do you have a forklift license?", "Haben Sie den Staplerausweis?"),
    say("A2", "Yes, here's the card. I don't have one for the crane yet.", "Ja, hier ist die Karte. Für den Kran habe ich noch keinen."),
    hear("A2", "That's fine. You look up, and there's a load hanging right above you. What do you do?", "Das reicht. Sie schauen hoch, und direkt über Ihnen hängt eine Last. Was machen Sie?"),
    say("A2", "I get out from under it and shout to the others. Then I talk to the crane driver.", "Ich gehe sofort weg und warne die anderen. Dann rede ich mit dem Kranführer."),
    hear("B1", "Good. And if a coworker says he doesn't need a helmet, it's only five minutes?", "Gut. Und wenn ein Kollege sagt, er brauche keinen Helm, es seien nur fünf Minuten?"),
    say("B1", "No helmet, no work. I'd tell him so, even if he's been here longer than me.", "Ohne Helm keine Arbeit. Das sage ich ihm, auch wenn er schon länger hier ist als ich."),
    hear("A2", "Right answer. We start at seven sharp, and at six in July.", "Richtig. Wir fangen Punkt sieben an, im Juli um sechs."),
    say("A2", "Sorry, that drill is loud. Six o'clock in July?", "Entschuldigung, die Bohrmaschine ist laut. Im Juli um sechs?", { skill: "clarify" }),
    hear("A2", "Yes, because of the heat. But then you're done by three. Is that OK with you?", "Ja, wegen der Hitze. Dafür ist um drei Feierabend. Passt Ihnen das?"),
    say("A2", "Yes, I like early starts. What do I need to bring?", "Ja, ich fange gern früh an. Was muss ich mitbringen?"),
    hear("A2", "Safety boots and your lunch. You get the helmet and gloves from us.", "Sicherheitsschuhe und das Mittagessen. Helm und Handschuhe bekommen Sie von uns."),
    say("A1", "OK. And is the trial day paid?", "Gut. Und ist der Probetag bezahlt?"),
    hear("A2", "Yes, by the hour. Come on Monday and ask for Goran at the gate.", "Ja, pro Stunde. Kommen Sie am Montag und fragen Sie beim Eingang nach Goran."),
  ],
  [
    { id: "done-on-site", heard: 0, right: 1, wrong: [3, 5, 7], lesson: "question-word", listen: { word: "on site", means: "auf dem Bau" } },
    { id: "license", heard: 2, right: 3, wrong: [1, 5, 7], lesson: "yes-no", listen: { word: "license", means: "Ausweis, Berechtigung" } },
    { id: "load", heard: 4, right: 5, wrong: [1, 3, 11], lesson: "word", listen: { word: "load", means: "Last" } },
    { id: "helmet", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "word", listen: { word: "helmet", means: "Helm" } },
  ],
);
