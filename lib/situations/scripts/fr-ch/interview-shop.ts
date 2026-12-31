import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-shop",
  [
    hear("A2", "Vous connaissez un peu notre magasin ?", "Do you know our shop a little?"),
    say("A2", "Oui, j'ai acheté toutes mes casseroles ici. La vendeuse connaissait chaque article, ça m'a plu.", "Yes, I bought all my pans here. The shop assistant knew every item, I liked that."),
    hear("A2", "Et vous, vous avez déjà travaillé dans la vente ?", "And have you worked in sales before?"),
    say("A2", "Oui, deux ans dans une boulangerie, à Morges. Je servais et je tenais la caisse.", "Yes, two years in a bakery in Morges. I served customers and ran the till."),
    hear("B1", "Le soir, il manque vingt francs dans la caisse. Qu'est-ce que vous faites ?", "In the evening the till is twenty francs short. What do you do?"),
    say("B1", "Je recompte une fois, puis je vous le dis. Je ne mets jamais mon propre argent pour que ça joue.", "I count again once, then I tell you. I never put in my own money to make it come right."),
    hear("A2", "Très bien. Je cherche quelqu'un pour deux samedis par mois. Ça irait ?", "Very good. I'm looking for somebody for two Saturdays a month. Would that work?"),
    say("A2", "Oui, mais pas le premier samedi du mois. Ce jour-là, j'ai un cours.", "Yes, but not the first Saturday of the month. I have a class that day."),
    hear("A2", "Ça ne fait rien, ma collègue prend toujours le premier.", "That doesn't matter, my colleague always takes the first one."),
    say("A2", "Vous êtes combien dans l'équipe ? Et pour les pauses, vous faites comment ?", "How many of you are there in the team? And how do you manage the breaks?"),
    hear("A2", "On est cinq, et toujours deux au magasin. Vous pourriez venir faire un essai mercredi ?", "There are five of us, and always two in the shop. Could you come for a trial on Wednesday?"),
    say("A2", "Mercredi, volontiers. À quelle heure, et comment je m'habille ?", "Wednesday, gladly. At what time, and what should I wear?"),
    hear("A2", "À neuf heures. Un pantalon noir et des chaussures confortables. Le tablier, on vous le donne.", "At nine. Black trousers and comfortable shoes. We'll give you the apron."),
    say("A2", "C'est parfait. Alors à mercredi, et merci !", "Perfect. See you on Wednesday then, and thank you!"),
  ],
  [
    { id: "deja-dans-la-vente", heard: 2, right: 3, wrong: [5, 7, 11], lesson: "yes-no", listen: { word: "vente", means: "sales" } },
    { id: "vingt-francs", heard: 4, right: 5, wrong: [1, 7, 13], lesson: "question-word", listen: { word: "il manque", means: "is missing" } },
    { id: "deux-samedis", heard: 6, right: 7, wrong: [1, 3, 5], lesson: "yes-no", listen: { word: "samedis", means: "Saturdays" } },
    { id: "un-essai-mercredi", heard: 10, right: 11, wrong: [1, 5, 9], lesson: "yes-no", listen: { word: "essai", means: "trial" } },
  ],
);
