import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "cancel-contract",
  [
    hear("A2", "Service clientèle, bonjour. C'est à quel sujet ?", "Customer service, hello. What is it about?"),
    say("A2", "Bonjour. J'aimerais résilier mon abonnement de natel.", "Hello. I'd like to cancel my mobile phone contract."),
    hear("B1", "C'est dommage. Je peux vous demander pourquoi ?", "That's a pity. May I ask you why?"),
    say("B1", "Je paie soixante-cinq francs par mois et je n'utilise même pas la moitié des données.", "I pay sixty-five francs a month and I don't even use half of the data."),
    hear("B1", "Et si je vous offre trois mois gratuits, vous restez chez nous ?", "And if I give you three months free, will you stay with us?"),
    say("B1", "C'est gentil, mais non merci. J'ai déjà pris ma décision.", "That's kind, but no thank you. I've already made my decision."),
    hear("B1", "Je pourrais aussi baisser le prix à trente-neuf francs. Vous seriez d'accord ?", "I could also bring the price down to thirty-nine francs. Would you agree to that?"),
    say("B1", "Non, vraiment, je résilie. Quel est le délai ?", "No, really, I'm cancelling. What's the notice period?"),
    hear("B1", "Le délai est de deux mois. Votre contrat s'arrête donc à la fin mai.", "The notice period is two months. So your contract ends at the end of May."),
    say("B1", "Sur mon contrat, je lis trente jours. Vous pouvez vérifier, s'il vous plaît ?", "My contract says thirty days. Could you check, please?"),
    hear("B1", "Un instant… Vous avez raison, c'est un ancien contrat. Ce sera le trente avril.", "One moment… You're right, it's an old contract. It'll be the thirtieth of April."),
    say("B1", "Merci. Et vous pouvez me confirmer cette date par écrit ?", "Thank you. And can you confirm that date in writing?"),
    hear("A2", "Oui, par e-mail. Votre adresse est toujours la même ?", "Yes, by email. Is your address still the same?"),
    say("A2", "Oui, elle n'a pas changé. Je reste en ligne en attendant l'e-mail.", "Yes, it hasn't changed. I'll stay on the line until the email comes."),
    hear("A2", "Voilà, c'est parti. Vous voyez le message ?", "There, it's on its way. Can you see the message?"),
    say("A2", "Oui, il est là, avec la bonne date. Merci et bonne journée.", "Yes, it's here, with the right date. Thank you, and have a nice day."),
  ],
  [
    { id: "quel-sujet", heard: 0, right: 1, wrong: [5, 9, 13], lesson: "question-word", listen: { word: "sujet", means: "about" } },
    { id: "demander-pourquoi", heard: 2, right: 3, wrong: [11, 13, 15], lesson: "question-word", listen: { word: "pourquoi", means: "why" } },
    { id: "trois-mois-gratuits", heard: 4, right: 5, wrong: [9, 13, 11], lesson: "yes-no", listen: { word: "vous restez", means: "will you stay" } },
    { id: "meme-adresse", heard: 12, right: 13, wrong: [5, 3, 11], lesson: "yes-no", listen: { word: "toujours la même", means: "still the same" } },
  ],
);
