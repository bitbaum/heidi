import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "delivery-late",
  [
    hear("B1", "C'est encore moi, la menuiserie Bovet. Mon bois, il est où ?", "It's me again, Bovet carpentry. Where's my wood?"),
    say("B1", "Je viens de parler au chauffeur. Il est dans un bouchon avant Payerne, il n'avance plus.", "I've just spoken to the driver. He's in a traffic jam before Payerne, he isn't moving."),
    hear("B1", "À sept heures, on m'a dit « dans une heure ». Il est dix heures ! Il arrive quand, vraiment ?", "At seven they told me “in an hour”. It's ten! When is he really going to get here?"),
    say("B1", "Comptez sur onze heures et demie. Une heure, c'était trop optimiste, excusez-nous.", "Count on half past eleven. One hour was too optimistic, we're sorry."),
    hear("B1", "J'ai trois personnes qui balaient l'atelier pour s'occuper. Au moins, tout est dans le camion ?", "I've got three people sweeping the workshop to keep busy. Is everything on the truck, at least?"),
    say("B1", "Non, malheureusement. Les planches, oui, mais les panneaux sont encore au dépôt.", "No, unfortunately. The planks are, but the panels are still at the warehouse."),
    hear("B1", "Mais c'est justement les panneaux qu'il me faut !", "But it's the panels I need!"),
    say("A2", "Combien, pour pouvoir travailler aujourd'hui ?", "How many, to be able to work today?"),
    hear("A2", "Six. Les autres peuvent attendre demain.", "Six. The others can wait until tomorrow."),
    say("B1", "Six, ça entre dans la camionnette. Un collègue part maintenant, il est chez vous avant midi.", "Six will fit in the van. A colleague is leaving now, he'll be with you before noon."),
    hear("B1", "Et cette course en plus, elle me coûte quelque chose ?", "And this extra trip, does it cost me anything?"),
    say("A2", "Non, c'est pour nous. Les autres panneaux arrivent demain, entre sept et huit heures.", "No, that's on us. The other panels will come tomorrow, between seven and eight."),
    hear("B1", "Et si je n'ai toujours rien à midi ?", "And if I still have nothing at noon?"),
    say("A2", "Je vous appelle à onze heures, pour vous dire où ils sont tous les deux.", "I'll call you at eleven to tell you where they both are."),
    hear("A2", "Voilà, ça, c'est une réponse. Merci.", "There, that's what I call an answer. Thank you."),
  ],
  [
    { id: "mon-bois-ou", heard: 0, right: 1, wrong: [7, ["shop-advice", 4], ["interview-warehouse", 3]], lesson: "question-word", listen: { word: "où", means: "where" } },
    { id: "arrive-quand", heard: 2, right: 3, wrong: [5, 7, ["shop-advice", 4]], lesson: "question-word", listen: { word: "quand", means: "when" } },
    { id: "tout-est-dans-le-camion", heard: 4, right: 5, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "tout", means: "all of it" } },
    { id: "ca-coute", heard: 10, right: 11, wrong: [1, 3, 7], lesson: "yes-no", listen: { word: "coûte", means: "costs" } },
  ],
);
