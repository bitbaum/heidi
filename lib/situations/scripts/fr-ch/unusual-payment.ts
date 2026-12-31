import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "unusual-payment",
  [
    hear("B1", "J'attends mes nonante mille francs depuis lundi. Qu'est-ce qui bloque ?", "I've been waiting for my ninety thousand francs since Monday. What's holding it up?"),
    say("B1", "Le paiement est bien arrivé chez nous. Avant de le mettre sur votre compte, il nous manque une information.", "The payment has reached us. We need one more piece of information before we put it in your account."),
    hear("B1", "Vous me prenez pour un voleur ?", "Do you take me for a thief?"),
    say("B1", "Pas du tout. On pose cette question à tout le monde, quand une somme sort de l'ordinaire.", "Not at all. We ask everybody this question when an amount is out of the ordinary."),
    hear("B1", "Alors posez-la, votre question. Je suis pressé.", "Then ask your question. I'm in a hurry."),
    say("B1", "D'où vient cet argent, et pourquoi arrive-t-il maintenant ?", "Where does this money come from, and why is it arriving now?"),
    hear("B1", "Mon frère et moi, on a vendu l'appartement de nos parents, à Split. C'est ma part.", "My brother and I sold our parents' flat in Split. This is my share."),
    say("B1", "Merci, là, je comprends mieux. Vous avez le contrat de vente ?", "Thank you, now I understand better. Do you have the contract of sale?"),
    hear("B1", "Oui, mais il est en croate et il fait trente pages. Il vous faut tout ?", "Yes, but it's in Croatian and it's thirty pages long. Do you need all of it?"),
    say("B1", "Non, la page avec le prix et celle avec les signatures suffisent. Pour la langue, un collègue peut nous aider.", "No, the page with the price and the one with the signatures are enough. A colleague can help us with the language."),
    hear("B1", "C'est mon frère qui a fait le virement, pas l'acheteur. Ça pose un problème ?", "It was my brother who made the transfer, not the buyer. Is that a problem?"),
    say("B1", "Pas si le contrat montre que vous étiez deux à vendre. Écrivez-moi aussi une phrase là-dessus.", "Not if the contract shows that there were two of you selling. Write me a sentence about that as well."),
    hear("B1", "Vous aurez tout à midi. Et moi, j'ai l'argent quand ? Je dois payer une grosse facture vendredi.", "You'll have everything by noon. And when do I get the money? I have a big bill to pay on Friday."),
    say("B1", "Je transmets vos documents dès que je les reçois. Et je vous appelle demain avant dix heures, dans tous les cas.", "I'll pass on your documents as soon as I get them. And I'll call you tomorrow before ten, whatever happens."),
    hear("A2", "Bon, ça me va. Excusez-moi, j'ai mal dormi.", "All right, that's fine with me. Sorry, I slept badly."),
  ],
  [
    { id: "un-voleur", heard: 2, right: 3, wrong: [5, 9, 13], lesson: "yes-no", listen: { word: "voleur", means: "thief" } },
    { id: "il-vous-faut-tout", heard: 8, right: 9, wrong: [3, 5, 13], lesson: "yes-no", listen: { word: "tout", means: "all of it" } },
    { id: "ca-pose-un-probleme", heard: 10, right: 11, wrong: [3, 5, 9], lesson: "yes-no", listen: { word: "problème", means: "problem" } },
    { id: "l-argent-quand", heard: 12, right: 13, wrong: [5, 7, 9], lesson: "question-word", listen: { word: "quand", means: "when" } },
  ],
);
