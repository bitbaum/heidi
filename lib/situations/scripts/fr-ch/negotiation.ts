import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "negotiation",
  [
    hear("B1", "Vous avez eu le temps de regarder notre offre ?", "Have you had time to look at our quote?"),
    say("B1", "Oui. La qualité nous plaît, mais vous êtes douze pour cent au-dessus de notre budget.", "Yes. We like the quality, but you're twelve per cent over our budget."),
    hear("B2", "Huitante-quatre francs la veste, c'est déjà calculé au plus juste, vous savez.", "Eighty-four francs a jacket is already cut to the bone, you know."),
    say("B2", "Je vous crois. Et si on passait de deux cents à trois cents vestes, vous descendriez à combien ?", "I believe you. And if we went from two hundred jackets to three hundred, how low would you go?"),
    hear("B1", "À trois cents, je peux faire septante-neuf. Ça vous irait ?", "At three hundred I can do seventy-nine. Would that work for you?"),
    say("B2", "Pas tout à fait. À septante-cinq, je signe cette semaine, et vous livrez tout en une fois.", "Not quite. At seventy-five I'll sign this week, and you deliver everything in one go."),
    hear("B2", "À ce prix-là, je perds de l'argent sur la broderie du logo.", "At that price I lose money on embroidering the logo."),
    say("B2", "Alors on laisse tomber la broderie et on imprime le logo. Ça vous fait gagner combien ?", "Then let's drop the embroidery and print the logo. How much does that save you?"),
    hear("B2", "Trois francs. Là, je peux vous suivre à septante-six, mais payable à dix jours.", "Three francs. In that case I can go along with seventy-six, but payable within ten days."),
    say("B2", "Septante-six, d'accord. Mais dix jours, notre comptabilité n'y arrive pas. Disons trente.", "Seventy-six, agreed. But our accounts department can't manage ten days. Let's say thirty."),
    hear("B1", "Trente jours, si vous payez un tiers à la commande. C'est faisable ?", "Thirty days, if you pay a third when you order. Is that doable?"),
    say("B1", "Oui, ça, c'est possible. Et si la livraison a du retard ?", "Yes, that's possible. And if the delivery is late?"),
    hear("B1", "Deux pour cent de moins par semaine de retard. Vous êtes d'accord ?", "Two per cent off for every week it's late. Do you agree?"),
    say("B1", "Oui. Je récapitule : trois cents vestes à septante-six francs, un tiers à la commande, le reste à trente jours.", "Yes. Let me go over it: three hundred jackets at seventy-six francs, a third when we order, the rest within thirty days."),
    hear("B1", "C'est exact. Vous recevez la confirmation demain matin.", "That's correct. You'll get the confirmation tomorrow morning."),
  ],
  [
    { id: "regarder-l-offre", heard: 0, right: 1, wrong: [9, ["client-needs", 15], 7], lesson: "yes-no", listen: { word: "offre", means: "quote" } },
    { id: "septante-neuf", heard: 4, right: 5, wrong: [["client-needs", 3], ["unhappy-client", 7], ["status-update", 5]], lesson: "yes-no", listen: { word: "irait", means: "would work" } },
    { id: "un-tiers", heard: 10, right: 11, wrong: [["client-needs", 3], ["unhappy-client", 9], ["status-update", 1]], lesson: "yes-no", listen: { word: "faisable", means: "doable" } },
    { id: "en-retard", heard: 12, right: 13, wrong: [7, ["client-needs", 15], ["interview-trade", 3]], lesson: "yes-no", listen: { word: "d'accord", means: "agreed" } },
  ],
);
