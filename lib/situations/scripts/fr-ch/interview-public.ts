import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "interview-public",
  [
    hear("B1", "Vous travaillez à la réception d'un hôtel. Pourquoi venir au guichet d'une commune ?", "You work at a hotel reception. Why come to the counter of a town office?"),
    say("B1", "À l'hôtel, j'aide des gens qui repartent le lendemain. Ici, j'aiderais ceux qui restent.", "At the hotel I help people who leave the next day. Here I'd be helping the ones who stay."),
    hear("B1", "Au guichet, on voit beaucoup de choses privées. Une amie vous demande où habite son ex-mari. Vous répondez quoi ?", "At the counter you see a lot of private things. A friend asks you where her ex-husband lives. What do you answer?"),
    say("B1", "Que je ne donne aucune adresse, même à elle. Et que je ne donnerais pas la sienne non plus.", "That I don't give out any addresses, not even to her. And that I wouldn't give out hers either."),
    hear("B1", "Elle insiste : « Allez, entre nous ! » Vous l'avez déjà vécu ?", "She insists: “Come on, just between us!” Have you ever had that happen?"),
    say("B1", "Oui, à l'hôtel, on me demande souvent qui dort dans quelle chambre. Je souris, et je ne dis rien.", "Yes, at the hotel people often ask me who's sleeping in which room. I smile and say nothing."),
    hear("B1", "Un monsieur attend depuis une demi-heure et vous crie dessus. Comment réagissez-vous ?", "A man has been waiting for half an hour and shouts at you. How do you react?"),
    say("B1", "Je parle plus bas que lui. Je m'excuse pour l'attente, puis je lui demande ce qu'il lui faut.", "I speak more quietly than he does. I apologise for the wait, then I ask him what he needs."),
    hear("B1", "Et s'il devient menaçant ?", "And if he becomes threatening?"),
    say("B1", "Là, j'arrête la discussion et j'appelle quelqu'un. Personne ne devrait régler ça sans aide.", "Then I end the conversation and call somebody. Nobody should have to deal with that without help."),
    hear("B1", "C'est aussi notre règle. Et de votre côté, vous avez des questions ?", "That's our rule too. And do you have any questions yourself?"),
    say("B1", "Oui. Qui me mettrait au courant, et pendant combien de temps ? Et le guichet est ouvert le soir ?", "Yes. Who would train me, and for how long? And is the counter open in the evening?"),
    hear("B1", "Ma collègue, pendant deux mois. Le soir, seulement le jeudi, jusqu'à dix-neuf heures. Ça vous irait ?", "My colleague, for two months. In the evening only on Thursdays, until seven. Would that suit you?"),
    say("A2", "Très bien, même. Le vendredi, je préfère finir tôt.", "Very well, in fact. On Fridays I prefer to finish early."),
  ],
  [
    { id: "pourquoi-la-commune", heard: 0, right: 1, wrong: [7, 9, 13], lesson: "question-word", listen: { word: "Pourquoi", means: "why" } },
    { id: "l-adresse-de-l-ex", heard: 2, right: 3, wrong: [1, 11, 13], lesson: "question-word", listen: { word: "où habite", means: "where … lives" } },
    { id: "il-crie", heard: 6, right: 7, wrong: [1, 3, 13], lesson: "question-word", listen: { word: "crie", means: "shouts" } },
    { id: "des-questions", heard: 10, right: 11, wrong: [3, 7, 9], lesson: "yes-no", listen: { word: "questions", means: "questions" } },
  ],
);
