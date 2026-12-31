import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-tech",
  [
    hear("B1", "Racontez-moi votre dernier projet comme si je n'y connaissais rien.", "Tell me about your last project as if I knew nothing about it."),
    say("B1", "Imaginez une boulangerie qui jette trente pains chaque soir. Notre outil lui dit le matin combien en cuire.", "Imagine a bakery that throws away thirty loaves every evening. Our tool tells it in the morning how many to bake."),
    hear("B1", "Et comment est-ce qu'il le sait ?", "And how does it know?"),
    say("B2", "Il compare les ventes des deux dernières années avec la météo, les vacances et les jours de marché.", "It compares the sales of the last two years with the weather, the holidays and market days."),
    hear("B2", "Pourquoi avoir choisi une méthode aussi simple ?", "Why did you choose such a simple method?"),
    say("B2", "Parce qu'on peut l'expliquer. Si la patronne ne comprend pas le chiffre, elle ne le suit pas.", "Because you can explain it. If the owner doesn't understand the figure, she won't follow it."),
    hear("B1", "Qu'est-ce qui a mal tourné ?", "What went wrong?"),
    say("B2", "On avait oublié un jour férié. Résultat : quarante pains de trop dans douze magasins.", "We'd forgotten a public holiday. The result: forty loaves too many in twelve shops."),
    hear("B1", "Ouille. Et vous avez réagi comment ?", "Ouch. And how did you react?"),
    say("B2", "J'ai appelé les magasins le matin même. Puis on a ajouté un test avec tous les jours fériés du canton.", "I called the shops that same morning. Then we added a test with all the public holidays in the canton."),
    hear("B2", "Quelqu'un critique votre code devant toute l'équipe. Vous le prenez comment ?", "Somebody criticises your code in front of the whole team. How do you take it?"),
    say("B2", "Sur le moment, ça pique. Si la remarque est bonne, je corrige. Sinon, j'explique mon choix.", "It stings at first. If the point is a good one, I fix it. If not, I explain my choice."),
    hear("B1", "Chez nous, on relit tout à deux. À vous : qu'est-ce que vous voulez savoir ?", "Here we review everything in pairs. Over to you: what do you want to know?"),
    say("B2", "Qui décide de ce qu'on construit ? Et que se passe-t-il si tout tombe en panne la nuit ?", "Who decides what gets built? And what happens if everything breaks down at night?"),
    hear("B2", "L'équipe décide avec les clients. Et chacun est de garde une semaine sur six, contre un jour de congé.", "The team decides with the clients. And everybody is on call one week in six, in return for a day off."),
    say("B1", "Ça me va. J'aimerais rencontrer l'équipe avant de vous donner ma réponse.", "That's fine with me. I'd like to meet the team before I give you my answer."),
  ],
  [
    { id: "comment-il-le-sait", heard: 2, right: 3, wrong: [7, 11, 15], lesson: "question-word", listen: { word: "comment est-ce qu'il le sait", means: "how does it know" } },
    { id: "methode-simple", heard: 4, right: 5, wrong: [9, 13, 15], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "mal-tourne", heard: 6, right: 7, wrong: [3, 5, 13], lesson: "question-word", listen: { word: "mal tourné", means: "went wrong" } },
    { id: "critique-du-code", heard: 10, right: 11, wrong: [3, 7, 5], lesson: "question-word", listen: { word: "critique", means: "criticises" } },
  ],
);
