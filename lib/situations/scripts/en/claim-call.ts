import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "claim-call",
  [
    hear("B1", "There's water everywhere! A pipe has burst in my kitchen!", "Überall ist Wasser! In meiner Küche ist eine Leitung geplatzt!"),
    say("B1", "That sounds awful. Is the water still running, or has somebody turned it off?", "Das klingt schlimm. Läuft das Wasser noch, oder hat es jemand abgestellt?"),
    hear("B1", "My neighbor turned it off ten minutes ago. But the wooden floor is completely ruined. What do I do now?", "Mein Nachbar hat es vor zehn Minuten abgestellt. Aber der Holzboden ist völlig kaputt. Was mache ich jetzt?"),
    say("A2", "Let's take it one step at a time. What's your name, and what's your policy number?", "Eins nach dem anderen. Wie heissen Sie, und wie lautet Ihre Policennummer?"),
    hear("A2", "Sandra Pinto, seven seven four one eight.", "Sandra Pinto, sieben, sieben, vier, eins, acht."),
    say("A2", "Thank you, Ms. Pinto. When did you notice the water?", "Danke, Frau Pinto. Wann haben Sie das Wasser bemerkt?"),
    hear("B1", "Around six, when I got home from work. It must have been running for hours.", "Gegen sechs, als ich von der Arbeit kam. Es muss stundenlang gelaufen sein."),
    say("B1", "Has anything else been damaged, apart from the floor?", "Ist ausser dem Boden noch etwas beschädigt?"),
    hear("B1", "The lower cabinets and a rug. And it's dripping into the apartment below. Do I have to pay for that too?", "Die unteren Schränke und ein Teppich. Und es tropft in die Wohnung unter mir. Muss ich das auch bezahlen?"),
    say("B2", "I can't tell you that yet. Give them my number, please, and I'll open a second file.", "Das kann ich Ihnen noch nicht sagen. Geben Sie den Leuten bitte meine Nummer, dann eröffne ich einen zweiten Fall."),
    hear("B1", "All right. Can I throw the rug away? It smells already.", "In Ordnung. Kann ich den Teppich wegwerfen? Er riecht schon."),
    say("B1", "Please keep it for now. First take photos of everything: the pipe, the floor, the cabinets and the rug.", "Behalten Sie ihn bitte vorläufig. Machen Sie zuerst Fotos von allem: Leitung, Boden, Schränke und Teppich."),
    hear("B1", "OK. And when is somebody coming to look at it?", "Gut. Und wann kommt jemand, um es anzuschauen?"),
    say("B1", "Tomorrow between ten and noon. And a drying company will call you tonight, before nine.", "Morgen zwischen zehn und zwölf. Und eine Trocknungsfirma ruft Sie heute noch vor neun an."),
    hear("A2", "Tomorrow at ten. Thank you, I can breathe again.", "Morgen um zehn. Danke, jetzt kann ich wieder atmen."),
  ],
  [
    { id: "pay-too", heard: 8, right: 9, wrong: [1, 3, 13], lesson: "yes-no", listen: { word: "pay", means: "bezahlen müssen" } },
    { id: "rug", heard: 10, right: 11, wrong: [1, 3, 13], lesson: "word", listen: { word: "throw the rug away", means: "den Teppich wegwerfen" } },
    { id: "somebody-coming", heard: 12, right: 13, wrong: [1, 3, 5], lesson: "question-word", listen: { word: "when", means: "wann" } },
  ],
);
