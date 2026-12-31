import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "customs-papers",
  [
    hear("B1", "Hi, it's Marek. I'm at the border, and they won't let me through.", "Hallo, hier ist Marek. Ich bin an der Grenze, und sie lassen mich nicht durch."),
    say("B1", "Oh no. What exactly is the problem?", "Oh nein. Was ist genau das Problem?"),
    hear("B1", "The weight on the invoice is wrong. It says 800 kilos, and their scale says 1,080.", "Das Gewicht auf der Rechnung stimmt nicht. Dort stehen 800 Kilo, und ihre Waage zeigt 1080."),
    say("B1", "So they need a new invoice with the right weight. Are the other papers OK?", "Sie brauchen also eine neue Rechnung mit dem richtigen Gewicht. Sind die anderen Papiere in Ordnung?"),
    hear("B1", "Yes, the rest is fine. But it has to come from the sender, with a signature.", "Ja, der Rest stimmt. Aber sie muss vom Absender kommen, mit Unterschrift."),
    say("B1", "From the sender, not from us. Let me write that down.", "Vom Absender, nicht von uns. Das schreibe ich mir auf.", { skill: "clarify" }),
    hear("A2", "Can you call them now?", "Kannst du dort jetzt anrufen?"),
    say("B1", "Their office is closed already, but I have the export manager's cell phone number.", "Das Büro ist schon zu, aber ich habe die Handynummer der Exportleiterin."),
    hear("A2", "Good. And if she doesn't pick up?", "Gut. Und wenn sie nicht abnimmt?"),
    say("B1", "Then you'll have to stay the night, and I'll book you a room. When do they open in the morning?", "Dann musst du dort übernachten, und ich buche dir ein Zimmer. Wann machen sie am Morgen auf?"),
    hear("A2", "At seven. And the cheese? Can it wait that long?", "Um sieben. Und der Käse? Hält der so lange?"),
    say("A2", "Yes, if the cooling stays on. How much diesel do you have?", "Ja, wenn die Kühlung läuft. Wie viel Diesel hast du noch?"),
    hear("A2", "Half a tank, that's plenty. When will I hear from you?", "Einen halben Tank, das reicht gut. Wann höre ich von dir?"),
    say("A2", "In twenty minutes, even if I haven't reached her. Keep your phone on.", "In zwanzig Minuten, auch wenn ich sie nicht erreicht habe. Lass das Handy an."),
    hear("A1", "OK. I'm not going anywhere!", "Gut. Ich gehe nirgendwohin!"),
  ],
  [
    { id: "call-them", heard: 6, right: 7, wrong: [1, 3, 11], lesson: "yes-no", listen: { word: "call them", means: "dort anrufen" } },
    { id: "pick-up", heard: 8, right: 9, wrong: [1, 3, 5], lesson: "word", listen: { word: "pick up", means: "(das Telefon) abnehmen" } },
    { id: "cheese", heard: 10, right: 11, wrong: [1, 5, 13], lesson: "yes-no", listen: { word: "wait that long", means: "so lange warten" } },
    { id: "hear", heard: 12, right: 13, wrong: [5, 9, 11], lesson: "question-word", listen: { word: "hear from you", means: "von dir hören" } },
  ],
);
