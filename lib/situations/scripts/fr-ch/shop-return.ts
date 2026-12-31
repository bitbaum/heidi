import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "shop-return",
  [
    hear("A2", "Cette bouilloire coule ! Et je l'ai achetée ici !", "This kettle is leaking! And I bought it here!"),
    say("A2", "Oh, c'est énervant, je vous comprends. Posez-la ici, je regarde.", "Oh, that's annoying, I understand. Put it down here, I'll have a look."),
    hear("A2", "Là, en dessous. Depuis hier, j'ai de l'eau sur toute la table.", "There, underneath. Since yesterday I've had water all over the table."),
    say("A2", "Oui, je vois la fissure. Vous avez encore le ticket ?", "Yes, I can see the crack. Do you still have the receipt?"),
    hear("B1", "Non, je l'ai jeté. Qui garde un ticket pour une bouilloire ? Et maintenant ?", "No, I threw it away. Who keeps a receipt for a kettle? And now what?"),
    say("B1", "On va chercher autrement. Vous l'avez achetée quand, et vous avez payé comment ?", "We'll find another way. When did you buy it, and how did you pay?"),
    hear("A2", "Il y a trois semaines, un samedi. Par carte, je crois.", "Three weeks ago, on a Saturday. By card, I think."),
    say("B1", "Alors je peux retrouver l'achat dans la caisse. Ça prend une minute.", "Then I can find the purchase in the till. It takes a minute."),
    hear("B1", "Faites vite, il y a quatre personnes derrière moi !", "Be quick, there are four people behind me!"),
    say("A2", "Ma collègue ouvre l'autre caisse. Voilà, je l'ai : le six mars, trente-neuf francs.", "My colleague is opening the other till. There, I've got it: the sixth of March, thirty-nine francs."),
    hear("B1", "Donc vous me rendez mes trente-neuf francs ?", "So you'll give me back my thirty-nine francs?"),
    say("B1", "L'argent, je n'ai pas le droit de vous le rendre sans ticket. Mais je peux vous donner une bouilloire neuve, ou un bon.", "I'm not allowed to give you the money back without a receipt. But I can give you a new kettle, or a voucher."),
    hear("A2", "Une neuve. Mais pas le même modèle ! Vous avez autre chose ?", "A new one. But not the same model! Do you have anything else?"),
    say("A2", "Celle-ci est en métal, au même prix. Et cette fois, j'agrafe le ticket sur la garantie.", "This one is metal, at the same price. And this time I'll staple the receipt to the guarantee."),
    hear("A2", "Merci. Désolée, j'ai crié un peu fort.", "Thank you. Sorry, I shouted a bit."),
  ],
  [
    { id: "faites-vite", heard: 8, right: 9, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "vite", means: "quickly" } },
    { id: "rendre-l-argent", heard: 10, right: 11, wrong: [1, 5, 9], lesson: "yes-no", listen: { word: "rendez", means: "give back" } },
    { id: "autre-chose", heard: 12, right: 13, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "autre chose", means: "something else" } },
  ],
);
