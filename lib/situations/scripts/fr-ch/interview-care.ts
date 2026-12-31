import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-care",
  [
    hear("B1", "Vous avez travaillé quatre ans dans une maison de retraite à Porto. C'était quel genre d'unité ?", "You worked in a retirement home in Porto for four years. What kind of unit was it?"),
    say("B1", "Une unité de vingt-deux personnes, la plupart avec une démence.", "A unit of twenty-two people, most of them with dementia."),
    hear("B1", "Imaginez : une résidente refuse de manger depuis deux jours. Qu'est-ce que vous faites ?", "Imagine a resident has been refusing to eat for two days. What do you do?"),
    say("B1", "Je cherche d'abord la raison : une douleur, les dents, la tristesse. Et j'en parle le jour même à l'infirmière.", "First I look for the reason: pain, her teeth, sadness. And I tell the nurse the same day."),
    hear("B1", "Votre diplôme est déjà reconnu en Suisse ?", "Is your diploma already recognised in Switzerland?"),
    say("B1", "Pas encore. J'ai envoyé le dossier en janvier et j'attends la décision.", "Not yet. I sent the papers in January and I'm waiting for the decision."),
    hear("B1", "En attendant, on pourrait vous engager comme auxiliaire. Mais le salaire serait plus bas.", "In the meantime we could take you on as a care assistant. But the pay would be lower."),
    say("B1", "Je comprends. Et vous l'adapteriez dès que le diplôme est reconnu ?", "I see. And you'd adjust it as soon as the diploma is recognised?"),
    hear("B1", "Oui, on l'écrira dans le contrat. Vous feriez aussi des nuits ?", "Yes, we'll put it in the contract. Would you work nights too?"),
    say("B1", "Quatre par mois, sans problème. Davantage, ce serait difficile avec mon fils.", "Four a month, no problem. More than that would be difficult with my son."),
    hear("B1", "Merci de le dire maintenant. Et qu'est-ce qui vous pèse le plus dans ce métier ?", "Thank you for saying so now. And what do you find hardest in this job?"),
    say("B2", "Quand quelqu'un meurt et qu'il faut tout de suite passer à la chambre suivante. J'ai besoin d'en parler avec l'équipe.", "When somebody dies and you have to go straight on to the next room. I need to talk about it with the team."),
    hear("B1", "Dans notre EMS, on prend ce temps, tous les jeudis.", "In our care home we make time for that, every Thursday."),
    say("A2", "Ça me rassure. Est-ce que je pourrais faire une journée d'essai ?", "That's reassuring. Could I come for a trial day?"),
    hear("A2", "Bien sûr. Mardi, de sept heures à seize heures. On vous prête une tenue.", "Of course. Tuesday, from seven to four. We'll lend you a uniform."),
    say("A2", "Alors à mardi, sept heures. J'apporterai des chaussures fermées.", "See you on Tuesday at seven, then. I'll bring closed shoes."),
  ],
  [
    { id: "refuse-de-manger", heard: 2, right: 3, wrong: [5, 9, 15], lesson: "question-word", listen: { word: "refuse de manger", means: "refuses to eat" } },
    { id: "diplome-reconnu", heard: 4, right: 5, wrong: [1, 9, 3], lesson: "yes-no", listen: { word: "reconnu", means: "recognised" } },
    { id: "des-nuits", heard: 8, right: 9, wrong: [1, 5, 11], lesson: "yes-no", listen: { word: "nuits", means: "nights" } },
    { id: "pese-le-plus", heard: 10, right: 11, wrong: [5, 15, 1], lesson: "question-word", listen: { word: "pèse", means: "weighs on" } },
  ],
);
