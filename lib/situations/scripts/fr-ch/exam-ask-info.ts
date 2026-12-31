import { ourLines, script } from "../script.ts";

const { hear, say } = ourLines;

export default script(
  "exam-ask-info",
  [
    say("A2", "Bonjour. J'aimerais avoir des renseignements sur vos cours de cuisine.", "Hello. I'd like some information about your cooking classes."),
    hear("A2", "Volontiers. Vous avez déjà choisi un cours ?", "Certainly. Have you chosen a class yet?"),
    say("A2", "Oui, la cuisine suisse. C'est quel jour, et à quelle heure ?", "Yes, Swiss cooking. What day is it, and at what time?"),
    hear("A2", "Le lundi, de dix-huit heures trente à vingt et une heures.", "On Mondays, from half past six to nine in the evening."),
    say("A2", "Et combien coûte le cours ?", "And how much does the class cost?"),
    hear("A2", "Deux cent dix francs pour six soirs, avec les produits. Ça vous va ?", "Two hundred and ten francs for six evenings, ingredients included. Is that all right for you?"),
    say("A2", "Oui, ça va. Qu'est-ce que je dois apporter ?", "Yes, that's fine. What do I need to bring?"),
    hear("A2", "Un tablier, et une boîte pour les restes. Je vous inscris pour lundi ?", "An apron, and a box for the leftovers. Shall I sign you up for Monday?"),
    say("A2", "Oui, s'il vous plaît, s'il y a encore de la place.", "Yes please, if there's still room."),
    hear("A2", "Ah, désolée, le lundi est complet. Vous seriez libre un autre soir ?", "Oh, sorry, Monday is full. Would you be free on another evening?"),
    say("A2", "Le mercredi, ça marche. Le jeudi, je travaille tard.", "Wednesday works. On Thursdays I work late."),
    hear("A2", "Le mercredi, il reste deux places. C'est à quel nom ?", "There are two places left on Wednesday. What name is it?"),
    say("A1", "Moreno. M, O, R, E, N, O.", "Moreno. M, O, R, E, N, O."),
    hear("A2", "Merci. Vous recevez la facture par e-mail. Alors, à mercredi prochain !", "Thank you. You'll get the invoice by email. See you next Wednesday, then!"),
    say("A2", "Parfait, merci pour votre aide. À mercredi !", "Perfect, thank you for your help. See you on Wednesday!"),
  ],
  [
    { id: "choisi-un-cours", heard: 1, right: 2, wrong: [4, 12, 14], lesson: "yes-no", listen: { word: "choisi", means: "chosen" } },
    { id: "un-autre-soir", heard: 9, right: 10, wrong: [2, 6, 12], lesson: "yes-no", listen: { word: "un autre soir", means: "another evening" } },
    { id: "a-quel-nom", heard: 11, right: 12, wrong: [6, 8, 10], lesson: "question-word", listen: { word: "nom", means: "name" } },
  ],
);
