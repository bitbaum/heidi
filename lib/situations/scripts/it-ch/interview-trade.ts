import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-trade",
  [
    hear("A2", "Che lavori ha già fatto in cantiere?", "What work have you done on building sites?"),
    say("A2", "Quattro anni di cartongesso e un anno di demolizioni.", "Four years of drywalling and one year of demolition work."),
    hear("A2", "Ha la patente per il muletto?", "Do you have a forklift licence?"),
    say("A2", "Sì, da tre anni. E ho la licenza di condurre, categoria B.", "Yes, for three years. And I have a driving licence, category B."),
    hear("A2", "Quella per il muletto me la può mostrare? Senza, non può guidarlo.", "Can you show me the forklift one? You can't drive it without that."),
    say("A2", "L'ho lasciata a casa, mi dispiace. Stasera Le mando una foto.", "I left it at home, I'm sorry. I'll send you a photo tonight."),
    hear("B1", "Va bene. Al quarto piano manca un parapetto e il lavoro è urgente. Che cosa fa?", "All right. On the fourth floor a guard rail is missing and the job is urgent. What do you do?"),
    say("B1", "Non salgo. Avviso Lei e lavoro da un'altra parte, finché il parapetto non è montato.", "I don't go up. I tell you and work somewhere else until the guard rail is in place."),
    hear("A2", "Giusto. Si comincia alle sette a Biasca. Come ci arriva?", "Right. We start at seven in Biasca. How will you get there?"),
    say("A2", "In macchina. Il primo treno arriva troppo tardi.", "By car. The first train gets in too late."),
    hear("A2", "Facciamo una giornata di prova giovedì?", "Shall we do a trial day on Thursday?"),
    say("A2", "Giovedì va bene. Il casco lo devo portare io?", "Thursday is fine. Do I have to bring my own helmet?"),
    hear("A2", "No, il casco glielo diamo noi. Porti le scarpe di sicurezza e il pranzo, lì vicino non c'è niente.", "No, we'll give you the helmet. Bring safety boots and your lunch, there's nothing nearby."),
    say("A2", "Va bene. E quanto è la paga, se poi resto?", "All right. And how much is the pay if I stay on?"),
    hear("A2", "Trentadue franchi lordi all'ora, più la tredicesima. Se giovedì va bene, comincia il primo del mese.", "Thirty-two francs an hour gross, plus the thirteenth salary. If Thursday goes well, you start on the first of the month."),
  ],
  [
    { id: "which-work", heard: 0, right: 1, wrong: [["salary-offer", 13], ["interview-lead", 11], ["interview-tech", 5]], lesson: "question-word", listen: { word: "Che lavori", means: "what work" } },
    { id: "forklift", heard: 2, right: 3, wrong: [["salary-offer", 7], ["interview-phone", 1], ["interview-tech", 13]], lesson: "yes-no", listen: { word: "muletto", means: "forklift" } },
    { id: "show-licence", heard: 4, right: 5, wrong: [11, ["interview-tech", 11], ["interview-tech", 9]], lesson: "yes-no", listen: { word: "mostrare", means: "to show" } },
    { id: "getting-there", heard: 8, right: 9, wrong: [["interview-care", 7], ["interview-phone", 3], 1], lesson: "question-word", listen: { word: "Come ci arriva", means: "how will you get there" } },
    { id: "thursday", heard: 10, right: 11, wrong: [["interview-hospitality", 3], ["salary-offer", 13], ["interview-hospitality", 1]], lesson: "yes-no", listen: { word: "giovedì", means: "Thursday" } },
  ],
);
