import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "noise-neighbour",
  [
    say("B1", "Bonsoir, excusez-moi de sonner si tard. J'habite juste en dessous.", "Good evening, I'm sorry to ring so late. I live just below you."),
    hear("A2", "Ah, bonsoir ! C'est à cause de la musique ?", "Oh, good evening! Is it because of the music?"),
    say("B1", "Oui. Chez moi, on entend toutes les paroles, et je me lève à cinq heures.", "Yes. I can hear every word of the songs at my place, and I get up at five."),
    hear("B1", "Oh, pardon ! Je fête mes quarante ans. On ne se rend pas compte.", "Oh, I'm sorry! I'm celebrating my fortieth birthday. You don't notice how loud it is."),
    say("A2", "Alors bon anniversaire ! Je ne veux pas gâcher la fête.", "Happy birthday, then! I don't want to spoil the party."),
    hear("B1", "C'est gentil. Qu'est-ce qui vous dérange le plus ?", "That's kind. What bothers you most?"),
    say("B1", "Les basses. Et les chaises qu'on tire sur le parquet.", "The bass. And the chairs being dragged across the floor."),
    hear("B1", "Je baisse tout de suite. Mais les gens restent encore jusqu'à minuit.", "I'll turn it down right away. But people are staying until midnight."),
    say("B1", "Et si vous passiez au salon ? Ma chambre est juste sous votre cuisine.", "What if you moved to the living room? My bedroom is right under your kitchen."),
    hear("B1", "Bonne idée, on y va. Et si c'est encore trop fort ?", "Good idea, we'll go there. And if it's still too loud?"),
    say("B1", "Je vous écris un petit message. Comme ça, je ne remonte pas en pyjama.", "I'll send you a quick message. That way I don't have to come up again in my pyjamas."),
    hear("A2", "Ça marche, je vous donne mon numéro. Vous voulez un morceau de gâteau ?", "That works, I'll give you my number. Would you like a piece of cake?"),
    say("A2", "Avec plaisir. Je le garde pour mon déjeuner, à cinq heures !", "I'd love one. I'll keep it for my breakfast, at five!"),
    hear("B1", "La prochaine fois, je mets un mot dans l'ascenseur une semaine avant.", "Next time I'll put a note in the lift a week before."),
    say("B1", "Un vendredi ou un samedi, ça ne me dérange pas du tout. Bonne fin de soirée !", "On a Friday or a Saturday I don't mind at all. Enjoy the rest of the evening!"),
  ],
  [
    { id: "a-cause-de-la-musique", heard: 1, right: 2, wrong: [10, 12, 8], lesson: "yes-no", listen: { word: "à cause de", means: "because of" } },
    { id: "derange-le-plus", heard: 5, right: 6, wrong: [4, 10, 12], lesson: "question-word", listen: { word: "dérange", means: "bothers" } },
    { id: "encore-trop-fort", heard: 9, right: 10, wrong: [["cancel-contract", 15], 12, 0], lesson: "question-word", listen: { word: "trop fort", means: "too loud" } },
    { id: "morceau-de-gateau", heard: 11, right: 12, wrong: [6, 8, 10], lesson: "yes-no", listen: { word: "morceau", means: "piece" } },
  ],
);
