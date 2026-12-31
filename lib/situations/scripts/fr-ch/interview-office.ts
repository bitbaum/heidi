import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-office",
  [
    hear("A2", "Installez-vous. Vous voulez un verre d'eau avant de commencer ?", "Make yourself comfortable. Would you like a glass of water before we start?"),
    say("A2", "Volontiers, merci. J'ai couru depuis le métro.", "Yes please, thank you. I ran here from the metro."),
    hear("B1", "Pour commencer, présentez-vous en deux minutes.", "To begin with, tell me about yourself in two minutes."),
    say("B1", "J'ai un CFC de commerce. Ensuite, j'ai passé quatre ans à l'accueil d'une clinique et deux ans dans une agence de voyages.", "I have a commercial diploma. After that I spent four years at the front desk of a clinic and two years in a travel agency."),
    hear("B1", "Pourquoi passer des voyages aux assurances ?", "Why move from travel to insurance?"),
    say("B1", "Ce que j'aime, c'est aider les gens quand quelque chose va de travers. Chez vous, c'est tous les jours.", "What I like is helping people when something goes wrong. Here, that's every day."),
    hear("B1", "Donnez-moi un exemple : un cas difficile que vous avez réglé.", "Give me an example: a difficult case you sorted out."),
    say("B1", "Un couple était bloqué à Lisbonne avec un bébé. J'ai trouvé un hôtel en vingt minutes, puis un vol pour le lendemain.", "A couple was stuck in Lisbon with a baby. I found a hotel in twenty minutes and then a flight for the next day."),
    hear("B1", "Et si quelqu'un vous crie dessus au téléphone, vous réagissez comment ?", "And if somebody shouts at you on the phone, how do you react?"),
    say("B1", "Je laisse la personne finir, je résume son problème et je lui dis quand je la rappelle.", "I let the person finish, sum up their problem and tell them when I'll call back."),
    hear("B1", "Dans votre parcours, je vois un trou de huit mois.", "I see a gap of eight months in your CV."),
    say("B1", "C'est vrai. Mon père était malade et j'ai pris soin de lui. Aujourd'hui, il va bien.", "That's right. My father was ill and I looked after him. He's well now."),
    hear("A2", "Merci de le dire aussi clairement. Et vous, qu'est-ce que vous aimeriez savoir ?", "Thank you for saying it so clearly. And what would you like to know?"),
    say("B1", "Deux choses. Qui me formerait au début ? Et combien d'appels est-ce que je prendrais par jour ?", "Two things. Who would train me at the start? And how many calls would I take a day?"),
    hear("B1", "Une collègue vous accompagne pendant six semaines. Ensuite, c'est une quarantaine d'appels. Vous aurez notre réponse mercredi.", "A colleague works alongside you for six weeks. After that it's about forty calls. You'll have our answer on Wednesday."),
    say("A2", "Merci pour l'entretien. J'attends votre appel mercredi.", "Thank you for the interview. I'll wait for your call on Wednesday."),
  ],
  [
    { id: "pourquoi-assurances", heard: 4, right: 5, wrong: [9, 13, ["interview-trade", 5]], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "cas-difficile", heard: 6, right: 7, wrong: [3, 1, ["salary-offer", 13]], lesson: "question-word", listen: { word: "exemple", means: "example" } },
    { id: "crier-dessus", heard: 8, right: 9, wrong: [3, 11, ["interview-care", 9]], lesson: "question-word", listen: { word: "crie dessus", means: "shouts at" } },
  ],
);
