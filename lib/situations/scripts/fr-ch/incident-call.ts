import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "incident-call",
  [
    hear("B1", "Depuis quarante minutes, plus personne ne peut payer dans ma boutique en ligne ! Vous êtes au courant ?", "For forty minutes nobody has been able to pay in my online shop! Do you know about it?"),
    say("B1", "Oui, depuis huit heures vingt-cinq. Trois personnes cherchent la cause en ce moment.", "Yes, since eight twenty-five. Three people are looking for the cause right now."),
    hear("B1", "Et c'est quoi, la cause ?", "And what is the cause?"),
    say("B1", "On ne la connaît pas encore. Ce qu'on sait, c'est que le site marche et que seul le paiement par carte est en panne.", "We don't know it yet. What we do know is that the site works and only card payment is down."),
    hear("B1", "Donnez-moi une heure. À dix heures, c'est réglé ?", "Give me a time. Will it be fixed by ten?"),
    say("B2", "Je préfère ne pas vous donner une heure que je ne peux pas tenir. Mais je vous rappelle à neuf heures et demie, même sans nouvelle.", "I'd rather not give you a time I can't keep. But I'll call you back at half past nine, even if there's no news."),
    hear("B1", "Et mes clients, en attendant, ils font quoi ? Le lundi, c'est mon meilleur jour.", "And what do my customers do in the meantime? Monday is my best day."),
    say("B1", "On peut activer le paiement sur facture et mettre un message sur le site. Vous seriez d'accord ?", "We can switch on payment by invoice and put a message on the site. Would you agree to that?"),
    hear("B1", "Oui, mais seulement jusqu'à deux cents francs. Ça prend longtemps ?", "Yes, but only up to two hundred francs. Does it take long?"),
    say("A2", "Non, dix minutes. Deux cents francs au maximum, c'est noté.", "No, ten minutes. Two hundred francs at most, I've got that."),
    hear("B1", "Et les commandes de ce matin, elles sont perdues ?", "And this morning's orders, are they lost?"),
    say("B1", "Non, elles sont toutes enregistrées. Je vous envoie la liste, comme ça, vous pouvez écrire à ces gens.", "No, they've all been saved. I'll send you the list, then you can write to these people."),
    hear("B1", "C'est déjà la deuxième panne ce mois. Je veux savoir pourquoi.", "This is already the second breakdown this month. I want to know why."),
    say("B2", "C'est normal. Demain, vous recevez une page sans jargon : ce qui s'est passé, et ce qu'on change.", "Of course you do. Tomorrow you'll get one page without jargon: what happened, and what we're changing."),
    hear("A2", "Bon. Alors à neuf heures et demie, et pas à dix heures moins le quart !", "Fine. Half past nine then, and not a quarter to ten!"),
  ],
  [
    { id: "la-cause", heard: 2, right: 3, wrong: [7, 9, 11], lesson: "question-word", listen: { word: "cause", means: "cause" } },
    { id: "a-dix-heures", heard: 4, right: 5, wrong: [7, 11, 13], lesson: "yes-no", listen: { word: "réglé", means: "fixed" } },
    { id: "commandes-perdues", heard: 10, right: 11, wrong: [3, 5, 7], lesson: "yes-no", listen: { word: "perdues", means: "lost (gone)" } },
  ],
);
